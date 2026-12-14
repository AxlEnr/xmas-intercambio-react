import { useState } from 'react';
import { CharacterShowcase } from '../components/CharacterShowcase';
import { Envelope } from '../components/Envelope';
import { Letter } from '../components/Letter';
import type { ResultResponse } from '../data/contract';

interface Props {
  result: ResultResponse | null;
  error: string;
  onReplay: () => void;
}

/** Sale el personaje de tu pareja, te entrega una carta y al abrirla ves a quién le tocó regalarte. */
export function Reveal({ result, error, onReplay }: Props) {
  const [open, setOpen] = useState(false);

  if (error) {
    return (
      <p role="alert" className="relative z-10 m-auto max-w-sm px-4 text-center font-display text-3xl leading-tight">
        {error}
      </p>
    );
  }
  if (!result) {
    return <p className="relative z-10 m-auto text-center font-display text-3xl">Preparando tu carta…</p>;
  }

  return (
    <section className="relative z-10 m-auto flex w-full max-w-md flex-col items-center gap-5 px-4 pb-10 pt-20 text-center">
      <h1 className="m-0 -rotate-2 font-display text-[clamp(34px,9vw,60px)] font-normal uppercase leading-[.85]">
        ¡Tu pareja
        <br />
        <span className="text-gold">llegó!</span>
      </h1>

      {/* key: al volver a ver la ceremonia el personaje saluda de nuevo */}
      <CharacterShowcase key={result.target.id} id={result.target.characterId} />

      <p className="m-0 text-sm uppercase text-snow/80">Te trae una carta…</p>
      <Envelope onOpen={() => setOpen(true)} delayMs={1300} />
      <p className="m-0 animate-bob text-sm uppercase text-gold">Toca la carta para abrirla</p>

      <button
        type="button"
        onClick={onReplay}
        className="mt-4 cursor-pointer py-2 text-xs uppercase text-snow/70 underline underline-offset-4 hover:text-snow"
      >
        Ver la ronda otra vez
      </button>

      {open && <Letter target={result.target} onClose={() => setOpen(false)} />}
    </section>
  );
}
