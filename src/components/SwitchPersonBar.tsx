import { useState } from 'react';
import { nameFor } from '../data/characters';
import type { PublicParticipant } from '../data/contract';
import { setSeenRound, switchTo } from '../data/me';
import { useSnowLoader } from './SnowLoaderProvider';

interface Props {
  me: PublicParticipant;
  others: PublicParticipant[];
  roundId: number;
}

/**
 * Barra fija arriba para pasar el celular a otra persona de este dispositivo.
 * Al elegirla, la nieve tapa la pantalla (nadie ve la carta anterior) y empieza la ronda de esa persona desde cero,
 * lo que da tiempo de entregarle el celular.
 */
export function SwitchPersonBar({ me, others, roundId }: Props) {
  const [open, setOpen] = useState(false);
  const { runWithSnow } = useSnowLoader();

  const pass = (p: PublicParticipant) => {
    setOpen(false);
    runWithSnow(
      () => {
        setSeenRound(p.id, 0); // que vea la animación completa, aunque ya la haya visto
        switchTo(p.id);
      },
      { duration: 1800 },
    );
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[85] flex flex-col justify-end bg-black/60" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pasar el celular a otra persona"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[80svh] flex-col gap-3 overflow-y-auto bg-snow p-4 pb-6 text-ink"
          >
            <h2 className="m-0 font-display text-3xl font-normal uppercase leading-none">
              ¿A quién le pasas el celular?
            </h2>
            <p className="m-0 text-sm">
              La pantalla se tapa con nieve y empieza su animación. Entrégale el celular a esa persona para que solo
              ella vea su carta.
            </p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {others.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => pass(p)}
                    className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 bg-berry px-4 py-3 text-left text-snow active:bg-pine"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-2xl leading-none">{p.name}</span>
                      <span className="mt-1 block text-xs uppercase text-snow/80">{nameFor(p.characterId)}</span>
                    </span>
                    <span aria-hidden="true" className="font-display text-3xl leading-none">
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-12 cursor-pointer text-sm uppercase underline underline-offset-4"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div
        className="fixed inset-x-0 top-0 z-[60] flex items-center justify-between gap-3 bg-gold px-4 pb-3 text-ink"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        data-round={roundId}
      >
        <p className="m-0 min-w-0 text-sm uppercase leading-tight">
          Carta de
          <strong className="block truncate font-display text-2xl font-normal normal-case leading-none">
            {me.name}
          </strong>
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-12 shrink-0 cursor-pointer bg-berry px-5 py-3 font-display text-lg uppercase leading-none text-snow active:bg-pine"
        >
          ⇄ Cambiar de persona
        </button>
      </div>
    </>
  );
}
