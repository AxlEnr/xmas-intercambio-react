// Registra participantes falsos en tu Supabase (solo con el registro abierto).
//   node scripts/seed.mjs 8      → crea 8
// Para borrarlos: "Borrar todo" en el dashboard.
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split(/=(.*)/s).slice(0, 2)),
);
const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const NAMES = ['Ana', 'Luis', 'Marta', 'Pepe', 'Sofía', 'Diego', 'Lucía', 'Mateo', 'Valeria', 'Andrés', 'Camila', 'Tomás', 'Isabel', 'Pablo', 'Elena', 'Javier'];
const CHARS = ['santa', 'ginger', 'reindeer', 'snowman', 'elf', 'judy', 'nick', 'spider', 'goku', 'vegeta', 'sloth', 'nutcracker', 'grinch', 'polar'];
const COLORS = ['Rojo', 'Verde', 'Azul', 'Morado', 'Dorado', 'Negro', 'Rosa', 'Naranja', 'Blanco'];
const TASTES = ['Libros', 'Café', 'Chocolate', 'Videojuegos', 'Plantas', 'Música', 'Té', 'Películas', 'Cocinar', 'Senderismo', 'Dibujo', 'Fútbol'];
const pick = (a, n) => [...a].sort(() => Math.random() - 0.5).slice(0, n);

const count = Math.min(Number(process.argv[2]) || 6, NAMES.length);
const names = pick(NAMES, count);
for (const [i, name] of names.entries()) {
  const { error } = await sb.rpc('register_participant', {
    p_name: name,
    p_character: CHARS[i % CHARS.length],
    p_colors: pick(COLORS, 1 + (i % 3)),
    p_tastes: pick(TASTES, 1 + (i % 3)).map((text) => ({ kind: 'text', text })),
  });
  console.log(error ? `✗ ${name}: ${error.message}` : `✓ ${name}`);
  if (error) process.exit(1);
}
const { data } = await sb.rpc('get_state');
console.log(`Participantes ahora: ${data.participants.length}`);
