# Christmas Puppets — React + TypeScript + Tailwind + Three.js

Galería React con 14 personajes navideños construidos proceduralmente con geometrías de Three.js. Cada personaje tiene cabeza, torso, brazos, manos, accesorios y una animación al pasar el cursor o tocar su tarjeta.

## Requisitos
- Node.js 20.19+ o 22.12+
- npm
- Navegador con WebGL habilitado

## Ejecutar

**No abras `index.html` directamente con doble clic.** Es un proyecto React/Vite y debe ejecutarse mediante el servidor de desarrollo:

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite, normalmente `http://localhost:5173`.

## Producción

```bash
npm run build
npm run preview
```

## Personajes
`santa`, `ginger`, `reindeer`, `snowman`, `elf`, `judy`, `nick`, `spider`, `goku`, `vegeta`, `sloth`, `nutcracker`, `grinch`, `polar`.

## Archivos principales
- `src/App.tsx`: página React (Tailwind) y montaje de la escena.
- `src/components/CharacterCard.tsx`: tarjeta de cada personaje.
- `src/data/characters.ts`: lista de personajes (id, nombre, gesto).
- `src/three/initPuppetScene.ts`: renderer, luces, cámaras y bucle de animación.
- `src/three/characters/*.ts`: un archivo por personaje.
- `src/three/gestures.ts`: gesto de cada personaje al pasar el cursor.
- `src/three/{helpers,makeBase,materials,types}.ts`: piezas compartidas.
- `src/index.css`: Tailwind v4 y tema (colores y fuentes).

Para agregar un personaje: crea `src/three/characters/<id>.ts`, regístralo en `characters/index.ts`, agrega su `id` en `CHARACTER_IDS` (`types.ts`), su gesto en `gestures.ts` y su tarjeta en `data/characters.ts`. TypeScript avisa si falta alguno.

Comprobar tipos: `npm run typecheck`.

Los personajes son modelos procedurales hechos con geometría básica de Three.js, no imágenes ni modelos GLB descargados.

## Registro, intercambio y ceremonia
- Rutas: `#/registro`, `#/intercambio`, `#/resultado`.
- Backend: Supabase. Esquema y funciones en `supabase/schema.sql`; cliente en `src/data/api.ts`. Variables en `.env`: `VITE_SUPABASE_URL` (solo la raíz) y `VITE_SUPABASE_ANON_KEY`.
- Cuando el admin (proyecto `../christmas-puppets-dashboard`) comienza el intercambio, cada celular pasa solo a `#/resultado`: rueda de personajes → nieve → personaje de la pareja con una carta.
