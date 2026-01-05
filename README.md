# Nexus-Agent: El Futuro del Trabajo es Autónomo

## Visión: La Muerte del CV y el Amanecer de los Consorcios de IA

El currículum vitae es un artefacto obsoleto. Es un documento estático, lleno de palabras clave para reclutadores, que falla en capturar la esencia de un profesional: su capacidad para resolver problemas complejos. Nexus-Agent destruye este paradigma.

**Nuestra tesis es simple:** el valor de un profesional no reside en su historial, sino en su *potencial de resolución de problemas futuros*.

Nexus-Agent reemplaza el CV con el **"Genoma Profesional"**: una estructura de datos viva, multi-dimensional y optimizada para que una IA pueda entender, a un nivel profundo, las capacidades reales de un individuo. Esto nos permite hacer algo radicalmente nuevo: formar **Consorcios de Trabajo Autónomos**, equipos de élite ensamblados por una IA para ejecutar misiones corporativas complejas con una eficiencia y precisión sin precedentes.

Mientras el mercado actual se ahoga en la ineficiencia de la búsqueda de talento basada en palabras clave, Nexus-Agent operará en un nuevo plano, dominando el nicho de los "equipos como servicio" de alto rendimiento.

## Guía de Inicio Rápido (para Desarrolladores)

Sigue estos pasos para levantar tu propia instancia de Nexus-Agent.

### 1. Configuración de Supabase

1.  **Crea un nuevo proyecto en [Supabase](https://supabase.com/).**
2.  **Guarda tus claves de API.** Necesitarás la `URL del proyecto` y la clave `anon` para el frontend, y la `service_role` para el backend.
3.  **Habilita `pgvector` y crea el esquema.** Ve a `SQL Editor` > `New query` y ejecuta el script que se encuentra en `supabase/migrations/0001_initial_schema.sql`. Este script hará lo siguiente:
    *   Habilitará la extensión `vector` para el manejo de embeddings.
    *   Creará la tabla `professional_genome` con todos los campos del Genoma Profesional.
    *   Creará la función RPC `buscar_talento` para el matchmaking.
    *   Añadirá un índice IVFFlat para búsquedas vectoriales ultra-rápidas.

### 2. Configuración del Entorno Local

1.  **Clona este repositorio.**
2.  **Crea un archivo `.env.local`** en la raíz del proyecto y añade las siguientes variables:

    ```bash
    # Supabase
    NEXT_PUBLIC_SUPABASE_URL=TU_URL_DE_PROYECTO_SUPABASE
    NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_ANON_DE_SUPABASE
    SUPABASE_SERVICE_ROLE_KEY=TU_CLAVE_DE_SERVICIO_DE_SUPABASE

    # OpenAI
    OPENAI_API_KEY=TU_API_KEY_DE_OPENAI
    ```

3.  **Instala las dependencias:**

    ```bash
    npm install
    ```

4.  **Inicia el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

¡Listo! La aplicación debería estar corriendo en `http://localhost:3000`.

## Documentación de API (Agente Orquestador)

El núcleo de la plataforma es el Agente Orquestador, expuesto a través de endpoints de API.

### `POST /api/orchestrator/generate-consortium`

Este endpoint es el responsable de ensamblar un equipo.

**Request Body:**

```json
{
  "requirement": "Necesito un equipo de 3 personas para auditar un smart contract de un protocolo DeFi en Solana."
}
```

**Proceso Interno:**

1.  El `requirement` del usuario es convertido en un vector de embedding usando `text-embedding-3-small` de OpenAI.
2.  Se invoca la función `buscar_talento` en Supabase con el embedding generado para encontrar los perfiles más relevantes.
3.  La IA (GPT-4o) recibe los perfiles candidatos.
4.  Verifica la `disponibilidad_liquida` de cada candidato.
5.  Selecciona el trío óptimo y genera un "Acuerdo de Consorcio" virtual.

**Response Body:**

```json
{
  "consortium_id": "cons-a3f8-4b9e-9d1c-2f8e1c6a0b4d",
  "mission_brief": "Auditoría de Smart Contract para protocolo DeFi en Solana.",
  "members": [
    { "profile_id": "...", "role": "Líder de Auditoría / Arquitecto de Seguridad" },
    { "profile_id": "...", "role": "Ingeniero de Seguridad / Especialista en Fuzzing" },
    { "profile_id": "...", "role": "Analista de Tokenomics y Lógica de Negocio" }
  ],
  "estimated_cost": "Calculado_por_IA",
  "timeline": "3 semanas"
}
```

## Estrategia de Ejecución: Plan de 4 Semanas (Bootstrapped)

**Semana 1: Núcleo y Onboarding**

*   **Objetivo:** Lanzar la funcionalidad de "Registro de Genoma".
*   **Acciones:**
    *   Desplegar la infraestructura de Supabase.
    *   Implementar el flujo de entrevista conversacional con Vercel AI SDK para que el usuario complete su Genoma.
    *   Generar y almacenar el primer `vector_embedding`.
    *   **Meta:** Adquirir los primeros 10 Genomas (amigos, colegas).

**Semana 2: El Motor de Matchmaking**

*   **Objetivo:** Validar la eficacia de la búsqueda por similitud.
*   **Acciones:**
    *   Crear una interfaz interna (protegida) para probar la función `buscar_talento`.
    *   Realizar pruebas con prompts de requerimientos reales.
    *   Ajustar el `match_threshold` y, si es necesario, la estrategia de promediado de embeddings.
    *   **Meta:** Lograr una precisión de recomendación >80% en pruebas internas.

**Semana 3: El Generador de Consorcios**

*   **Objetivo:** Automatizar la creación de equipos.
*   **Acciones:**
    *   Implementar el endpoint `/api/orchestrator/generate-consortium`.
    *   Diseñar los prompts para que GPT-4o seleccione y asigne roles a los perfiles.
    *   Crear una UI simple para disparar la generación y ver los resultados.
    *   **Meta:** Generar los primeros 3 Consorcios virtuales exitosamente.

**Semana 4: Lanzamiento y Adquisición Inicial**

*   **Objetivo:** Conseguir el primer cliente/proyecto real.
*   **Acciones:**
    *   Pulir la UI/UX del producto. Desplegar en Vercel.
    *   Escribir un artículo de lanzamiento potente en plataformas como LinkedIn y Medium, declarando la "muerte del CV".
    *   Contactar directamente a 10 startups o VCs que necesiten equipos técnicos de élite para proyectos cortos.
    *   **Meta:** Cerrar 1 acuerdo de consorcio pagado.
