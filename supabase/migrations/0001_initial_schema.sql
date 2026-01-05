-- Habilitar la extensión pgvector para manejar embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Tabla para almacenar el Genoma Profesional de cada usuario
CREATE TABLE IF NOT EXISTS professional_genome (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES auth.users(id), -- Opcional, si se integra con Supabase Auth
    created_at TIMESTAMPTZ DEFAULT now(),

    -- Campos JSON para cada sección del genoma
    habilidades_tecnicas JSONB,
    capacidad_resolutiva JSONB,
    estilo_cognitivo JSONB,
    disponibilidad_liquida JSONB,
    reputacion_on_chain JSONB,

    -- El embedding vectorial que representa el perfil completo
    vector_embedding VECTOR(1536)
);

-- Función RPC para buscar talento por similitud de coseno
CREATE OR REPLACE FUNCTION buscar_talento(
    query_embedding VECTOR(1536),
    match_threshold FLOAT
)
RETURNS TABLE (
    id UUID,
    user_id UUID,
    habilidades_tecnicas JSONB,
    capacidad_resolutiva JSONB,
    estilo_cognitivo JSONB,
    disponibilidad_liquida JSONB,
    reputacion_on_chain JSONB,
    similarity FLOAT
)
AS $$
BEGIN
    RETURN QUERY
    SELECT
        pg.id,
        pg.user_id,
        pg.habilidades_tecnicas,
        pg.capacidad_resolutiva,
        pg.estilo_cognitivo,
        pg.disponibilidad_liquida,
        pg.reputacion_on_chain,
        1 - (pg.vector_embedding <=> query_embedding) AS similarity
    FROM
        professional_genome pg
    WHERE
        1 - (pg.vector_embedding <=> query_embedding) > match_threshold
    ORDER BY
        similarity DESC;
END;
$$ LANGUAGE plpgsql;

-- Índices para optimizar las búsquedas de similitud
-- Usar IVFFlat para un buen balance entre velocidad y precisión en el MVP
-- El número de listas (lists) se ajusta según el volumen de datos esperado. 100 es un buen punto de partida.
CREATE INDEX ON professional_genome USING ivfflat (vector_embedding vector_cosine_ops)
WITH (lists = 100);
