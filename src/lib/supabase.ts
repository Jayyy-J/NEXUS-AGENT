// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Asegurarse de que las variables de entorno están definidas
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase URL and anonymous key are required.');
}

// Crear y exportar el cliente de Supabase para ser usado en toda la aplicación
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
