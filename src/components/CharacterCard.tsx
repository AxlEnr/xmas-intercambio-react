import type { CharacterInfo } from '../data/characters';

interface Props extends CharacterInfo {
  speaking?: boolean;
  /** Fondo oscuro: el nombre va en blanco y la esfera verde pasa a dorada para que se vea. */
  onDark?: boolean;
  selected?: boolean;
  /** Si existe, la tarjeta es seleccionable (botón accesible que cubre la tarjeta). */
  onSelect?: () => void;
}

export function CharacterCard({
  id,
  name,
  bauble,
  speaking = false,
  onDark = false,
  selected = false,
  onSelect,
}: Props) {
  const color = onDark && bauble === 'bg-pine' ? 'bg-gold' : bauble;
  const ring = selected ? (onDark ? 'outline outline-8 outline-snow' : 'outline outline-8 outline-berry') : '';

  return (
    <article data-character={id} className="group relative isolate flex flex-col items-center pt-9">
      {/* Globo de diálogo del recorrido de bienvenida */}
      {speaking && (
        <div
          role="status"
          className="absolute top-0 z-[4] animate-pop-in bg-snow px-3 py-1 font-display text-lg leading-tight text-berry after:absolute after:left-1/2 after:top-full after:size-3 after:-translate-x-1/2 after:-translate-y-1.5 after:rotate-45 after:bg-snow after:content-['']"
        >
          ¡Bienvenidos!
        </div>
      )}

      {/* El renderer dibuja el personaje dentro de este rectángulo. */}
      <div data-stage className="relative z-[1] aspect-[5/6] w-full">
        <div
          aria-hidden="true"
          className={`absolute left-1/2 top-[54%] aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-[1440px] transition-transform duration-300 group-hover:scale-105 ${color} ${ring} ${
            speaking ? 'scale-110' : ''
          }`}
        />
      </div>

      <h2
        className={`m-0 mb-2 mt-2 px-2 text-center font-display text-xl font-normal leading-none ${
          onDark ? 'text-snow' : 'text-ink'
        }`}
      >
        {selected && <span className="text-gold">✓ </span>}
        {name}
      </h2>

      {onSelect && (
        <button
          type="button"
          aria-pressed={selected}
          aria-label={`Elegir ${name}`}
          onClick={onSelect}
          className="absolute inset-0 z-[5] cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-snow"
        />
      )}
    </article>
  );
}
