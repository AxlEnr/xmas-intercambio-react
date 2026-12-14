import { useCallback, useEffect, useState } from 'react';
import { CHARACTER_LIST, WELCOME_WORDS } from '../data/characters';
import type { CharacterId } from '../three/types';

/**
 * tree   → chispa recorriendo el árbol y sus adornos
 * reveal → un círculo descubre la página
 * tour   → pasa por cada personaje, que saluda mientras se arma la frase
 * done   → página normal
 */
export type Phase = 'tree' | 'reveal' | 'tour' | 'done';

const REVEAL_MS = 1000;
const HERO_PAUSE_MS = 1500;
const STEP_MS = 1150;
const HOLD_MS = 2400;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** La bienvenida se reproduce una vez por carga de página; al volver desde otra ruta no se repite. */
let played = false;

export function useWelcome(greet: (id: CharacterId, on: boolean) => void) {
  const [phase, setPhase] = useState<Phase>(() => (prefersReducedMotion() || played ? 'done' : 'tree'));
  const [activeId, setActiveId] = useState<CharacterId | null>(null);
  const [words, setWords] = useState(0);

  useEffect(() => {
    if (phase !== 'tree') played = true;
  }, [phase]);

  // Mientras dura la introducción no se puede hacer scroll a mano.
  useEffect(() => {
    if (phase === 'done' || phase === 'tour') return undefined;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = '';
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'reveal') return undefined;
    const t = setTimeout(() => setPhase('tour'), REVEAL_MS);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'tour') return undefined;
    let cancelled = false;
    let current: CharacterId | null = null;

    (async () => {
      window.scrollTo({ top: 0 });
      setWords(1);
      await sleep(HERO_PAUSE_MS);
      for (let i = 0; i < CHARACTER_LIST.length; i++) {
        if (cancelled) return;
        const { id } = CHARACTER_LIST[i];
        current = id;
        setActiveId(id);
        setWords(Math.max(1, Math.ceil(((i + 1) * WELCOME_WORDS.length) / CHARACTER_LIST.length)));
        document.querySelector(`[data-character="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        greet(id, true);
        await sleep(STEP_MS);
        greet(id, false);
        current = null;
      }
      if (cancelled) return;
      setActiveId(null);
      await sleep(HOLD_MS);
      if (!cancelled) setPhase('done');
    })();

    return () => {
      cancelled = true;
      if (current) greet(current, false);
      setActiveId(null);
    };
  }, [phase, greet]);

  const skip = useCallback(() => setPhase('done'), []);
  const replay = useCallback(() => {
    window.scrollTo({ top: 0 });
    setWords(0);
    setPhase('tree');
  }, []);
  const startReveal = useCallback(() => setPhase('reveal'), []);

  return { phase, activeId, words, skip, replay, startReveal };
}
