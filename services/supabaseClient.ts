// FIX: Add a triple-slash directive to include Vite's client types, which resolves the TypeScript error for 'import.meta.env'.
/// <reference types="vite/client" />

import { createClient } from '@supabase/supabase-js';

// Vite exposes env variables prefixed with VITE_ on the import.meta.env object.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or Anon Key is missing. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your environment variables (.env file for local development).");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);