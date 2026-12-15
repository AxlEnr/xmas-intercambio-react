import { useState } from 'react';
import { nameFor } from '../data/characters';
import type { PublicParticipant } from '../data/contract';
import { allowAnotherRegistration, switchTo } from '../data/me';
import { navigate } from '../hooks/useRoute';
import { useSnowLoader } from './SnowLoaderProvider';

/**
 * "Eres X · Cambiar": lista las personas de este dispositivo para pasar de una a otra
 * y, con el intercambio abierto, registrar a alguien más.
 */
export function PersonSwitcher({
  me,
  others,
  canAdd,
}: {
  me: PublicParticipant;
  others: PublicParticipant[];
  canAdd: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { runWithSnow } = useSnowLoader();
  // Solo hace falta el menú si hay a quién cambiar o se puede agregar a alguien.
  const hasMenu = others.length > 0 || canAdd;

  return (
    <div className="relative">
      <button
        type="button"
        disabled={!hasMenu}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="min-h-11 cursor-pointer bg-ink px-3 py-2 text-sm uppercase text-snow disabled:cursor-default"
      >
        Eres {me.name}
        {hasMenu && <span className="ml-2 text-gold">⇄ Cambiar</span>}
      </button>

      {open && (
        <ul className="absolute right-0 top-full z-30 m-0 flex min-w-60 list-none flex-col bg-ink p-2 text-snow">
          {others.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  switchTo(p.id);
                  setOpen(false);
                }}
                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-3 py-2 text-left text-sm uppercase hover:bg-snow/10"
              >
                <span className="font-display text-xl normal-case leading-none">{p.name}</span>
                <span className="text-xs text-snow/60">{nameFor(p.characterId)}</span>
              </button>
            </li>
          ))}
          {canAdd && (
            <li>
              <button
                type="button"
                onClick={() => {
                  allowAnotherRegistration();
                  runWithSnow(() => navigate('/registro'));
                }}
                className="min-h-11 w-full cursor-pointer bg-gold px-3 py-2 text-left font-display text-lg uppercase leading-none text-ink"
              >
                + Registrar a otra persona
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
