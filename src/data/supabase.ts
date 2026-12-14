import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !key) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el archivo .env (reinicia `npm run dev` tras crearlo).',
  );
}

/** Cliente de Supabase (usa solo la clave pública; la seguridad la dan las funciones de supabase/schema.sql). */
export const supabase = createClient(url, key, { auth: { persistSession: false } });

export const PHOTOS_BUCKET = 'tastes';
