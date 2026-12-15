import { useCallback, useEffect, useState } from 'react';
import { RingScene } from '../components/RingScene';
import { useSnowLoader } from '../components/SnowLoaderProvider';
import { api } from '../data/api';
import type { PublicParticipant, ResultResponse } from '../data/contract';
import { getSeenRound, getToken, setSeenRound } from '../data/me';
import { Reveal } from './Reveal';

const RING_MS = 7500;
const SNOW = { duration: 3000 };

interface Props {
  me: PublicParticipant;
  participants: PublicParticipant[];
  roundId: number;
  /** Hay una barra fija arriba (cambiar de persona): se baja lo que va en la esquina. */
  withBar?: boolean;
}

/**
 * 1) todos los personajes en rueda, agarrados de la mano  2) la nieve lo cubre todo
 * 3) al salir aparece el personaje de tu pareja con una carta.
 * La ceremonia completa se ve una vez por ronda en cada dispositivo; después se entra directo a la carta.
 */
export function Ceremony({ me, participants, roundId, withBar = false }: Props) {
  const { runWithSnow } = useSnowLoader();
  const [stage, setStage] = useState<'ring' | 'reveal'>(() => (getSeenRound(me.id) === roundId ? 'reveal' : 'ring'));
  const [result, setResult] = useState<ResultResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let off = false;
    api
      .result(me.id, getToken(me.id))
      .then((r) => !off && setResult(r))
      .catch((e) => !off && setError(e instanceof Error ? e.message : 'No se pudo cargar tu carta.'));
    return () => {
      off = true;
    };
  }, [me.id, roundId]);

  const toReveal = useCallback(
    () =>
      runWithSnow(() => {
        setStage('reveal');
        setSeenRound(me.id, roundId);
      }, SNOW),
    [runWithSnow, roundId, me.id],
  );

  useEffect(() => {
    if (stage !== 'ring') return undefined;
    const t = window.setTimeout(toReveal, RING_MS);
    return () => window.clearTimeout(t);
  }, [stage, toReveal]);

  if (stage === 'reveal') {
    return (
      <Reveal result={result} error={error} onReplay={() => runWithSnow(() => setStage('ring'), { duration: 1500 })} />
    );
  }

  return (
    <>
      <RingScene ids={participants.map((p) => p.characterId)} />
      <div
        className={`pointer-events-none relative z-30 flex min-h-svh flex-col items-center justify-between px-4 pb-10 text-center ${withBar ? 'pt-28' : 'pt-24'}`}
      >
        <h1 className="m-0 -rotate-2 animate-pop-in font-display text-[clamp(34px,10vw,72px)] font-normal uppercase leading-[.85]">
          ¡Todos a<br />
          la ronda!
        </h1>
        <p className="m-0 bg-berry px-4 py-2 font-display text-xl uppercase leading-none">
          {participants.length} participantes dándose la mano
        </p>
      </div>
      <button
        type="button"
        onClick={toReveal}
        className={`fixed right-4 z-[70] cursor-pointer px-3 py-2 text-sm uppercase text-snow underline-offset-4 hover:underline ${withBar ? 'top-[4.75rem]' : 'top-3'}`}
      >
        Saltar ›
      </button>
    </>
  );
}
