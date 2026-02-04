
import { createClient } from '@supabase/supabase-js';

// As variáveis de ambiente agora são injetadas no momento do build pelo Vite.
// Isso funciona tanto localmente (com .env) quanto no Cloud Build (com Secret Manager).
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase URL or Anon Key is missing. Please check your environment variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
