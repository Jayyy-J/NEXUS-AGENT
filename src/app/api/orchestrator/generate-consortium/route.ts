// src/app/api/orchestrator/generate-consortium/route.ts
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Inicializar clientes de OpenAI y Supabase
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { requirement } = await req.json();

    if (!requirement) {
      return NextResponse.json({ error: 'El requerimiento es obligatorio.' }, { status: 400 });
    }

    // 1. Generar embedding para el requerimiento del cliente
    const embeddingResponse = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: requirement,
    });
    const query_embedding = embeddingResponse.data[0].embedding;

    // 2. Buscar talento en Supabase usando la función RPC
    const { data: candidates, error: rpcError } = await supabaseAdmin.rpc('buscar_talento', {
      query_embedding: query_embedding,
      match_threshold: 0.5, // Umbral de similitud, ajustable
    });

    if (rpcError) {
      console.error('Error en RPC de Supabase:', rpcError);
      return NextResponse.json({ error: 'Error al buscar talento.' }, { status: 500 });
    }

    if (!candidates || candidates.length < 3) {
      return NextResponse.json({ error: 'No se encontraron suficientes perfiles compatibles para formar un consorcio.' }, { status: 404 });
    }

    // 3. Usar GPT-4o para seleccionar el equipo y definir el acuerdo
    const selectionPrompt = `
      Eres un director de proyectos de IA. Tu misión es analizar un requerimiento de proyecto y una lista de perfiles candidatos para ensamblar un equipo de élite de 3 personas.

      **Requerimiento del Proyecto:** "${requirement}"

      **Perfiles Candidatos (Top 5):**
      ${JSON.stringify(candidates.slice(0, 5), null, 2)}

      **Tu Tarea:**
      1.  **Analiza la Disponibilidad:** Revisa el campo "disponibilidad_liquida" de cada perfil. Prioriza a aquellos con "inicio_inmediato: true" y suficientes horas.
      2.  **Selecciona el Trío Óptimo:** Elige los 3 mejores perfiles que, en conjunto, cubran todas las facetas del requerimiento.
      3.  **Asigna Roles Específicos:** Para cada perfil seleccionado, asigna un rol claro y conciso para esta misión. Ej: "Líder de Auditoría", "Especialista en Fuzzing", etc.
      4.  **Genera el Acuerdo:** Crea un "Acuerdo de Consorcio" virtual en formato JSON.

      **Formato de Salida (solo JSON):**
      {
        "consortium_id": "cons-uuid-generado-por-ti",
        "mission_brief": "Un resumen claro de la misión.",
        "members": [
          { "profile_id": "ID_DEL_PERFIL_1", "role": "ROL_ASIGNADO_1" },
          { "profile_id": "ID_DEL_PERFIL_2", "role": "ROL_ASIGNADO_2" },
          { "profile_id": "ID_DEL_PERFIL_3", "role": "ROL_ASIGNADO_3" }
        ],
        "estimated_cost": "Calculado_por_IA_basado_en_perfiles",
        "timeline": "Estimación_de_duración"
      }
    `;

    const gptResponse = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: selectionPrompt }],
      response_format: { type: 'json_object' },
    });

    const consortiumData = JSON.parse(gptResponse.choices[0].message.content || '{}');

    return NextResponse.json(consortiumData);

  } catch (error: any) {
    console.error('Error en el generador de consorcios:', error);
    return NextResponse.json({ error: 'Ocurrió un error inesperado.' }, { status: 500 });
  }
}
