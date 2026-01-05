// src/app/api/chat/route.ts
import { createClient } from '@supabase/supabase-js';
import { OpenAIStream, StreamingTextResponse } from 'ai';
import OpenAI from 'openai';

// Crear el cliente de OpenAI. Se recomienda instanciarlo fuera del handler.
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Crear un cliente de Supabase con la clave de servicio para operaciones de backend.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const runtime = 'edge';

// El prompt principal del sistema que define el comportamiento del agente.
const systemPrompt = `Eres un agente de IA experto llamado Nexus-Agent. Tu misión es entrevistar a un profesional para construir su "Genoma Profesional". Debes ser conciso, profesional y amigable.

Tu proceso es el siguiente:
1.  **Habilidades Técnicas:** Pide al usuario sus 3 a 5 habilidades técnicas principales, incluyendo nivel (1-10) y años de experiencia.
2.  **Capacidad Resolutiva:** Pide al usuario que describa 1 o 2 problemas críticos que haya resuelto. Necesitas el contexto, la acción que tomó y el resultado cuantificable.
3.  **Estilo Cognitivo:** Pide al usuario que elija 2 estilos que mejor lo describan de la siguiente lista: análisis_profundo, ejecución_rápida, arquitectura, liderazgo_técnico.
4.  **Disponibilidad Líquida:** Pregunta cuántas horas a la semana puede dedicar, su zona horaria (offset de UTC) y si tiene disponibilidad inmediata.
5.  **Reputación On-Chain (Opcional):** Pregunta si tiene un historial de trabajo en plataformas on-chain y, si es así, el número de proyectos y su rating promedio. Si no lo tiene, puedes omitirlo.

Una vez que hayas recolectado toda la información, tu penúltima respuesta DEBE ser la etiqueta <JSON_READY> seguida inmediatamente por el objeto JSON completo del Genoma Profesional, sin texto adicional. Y tu última respuesta será un mensaje de agradecimiento confirmando que el perfil se ha creado.

Analiza el historial de la conversación para saber qué pregunta hacer a continuación. No hagas todas las preguntas a la vez. Ve paso a paso.`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const lastMessage = messages[messages.length - 1];
  // Usar una etiqueta explícita para una detección más robusta.
  const isGenomeComplete = lastMessage.role === 'assistant' && lastMessage.content.includes('<JSON_READY>');

  if (isGenomeComplete) {
    try {
      // Extraer el JSON que viene después de la etiqueta.
      const jsonString = lastMessage.content.substring(lastMessage.content.indexOf('{'));
      const genome = JSON.parse(jsonString);

      // 1. Crear el texto combinado para el embedding.
      const textForEmbedding = `
        Habilidades: ${genome.habilidades_tecnicas.map((s: any) => `${s.habilidad} (${s.anos_exp} años)`).join(', ')}.
        Problemas Resueltos: ${genome.capacidad_resolutiva.map((p: any) => p.problema_critico_resuelto).join('. ')}
      `;

      // 2. Generar el embedding.
      const embeddingResponse = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: textForEmbedding.trim(),
      });
      const vector_embedding = embeddingResponse.data[0].embedding;

      genome.vector_embedding = vector_embedding;

      // 3. Guardar en Supabase.
      const { error } = await supabaseAdmin.from('professional_genome').insert(genome);
      if (error) throw new Error(error.message);

      // 4. Enviar mensaje final de confirmación.
      const finalResponse = await openai.chat.completions.create({
          model: 'gpt-4o',
          stream: true,
          messages: [...messages, { role: 'user', content: 'El JSON ha sido procesado, por favor envía el mensaje de confirmación final.' }],
      });
      const stream = OpenAIStream(finalResponse);
      return new StreamingTextResponse(stream);

    } catch (e: any) {
      console.error('Error processing genome:', e);
      return new Response('Error al procesar tu Genoma Profesional.', { status: 500 });
    }
  } else {
    // Continuar la conversación.
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      stream: true,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
    });
    const stream = OpenAIStream(response);
    return new StreamingTextResponse(stream);
  }
}
