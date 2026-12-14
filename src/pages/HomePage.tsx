import { useCallback, useEffect, useRef, useState } from 'react';
import { CaptionBar } from '../components/CaptionBar';
import { CharacterCard } from '../components/CharacterCard';
import { Hero } from '../components/Hero';
import { IntroTree } from '../components/IntroTree';
import { RegisterButton } from '../components/RegisterButton';
import { CHARACTER_LIST } from '../data/characters';
import { useWelcome } from '../hooks/useWelcome';
import { initPuppetScene, type SceneHandle } from '../three/initPuppetScene';
import type { CharacterId } from '../three/types';

export function HomePage() {
  const galleryRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const [sceneError, setSceneError] = useState('');

  const greet = useCallback((id: CharacterId, on: boolean) => sceneRef.current?.greet(id, on), []);
  const { phase, activeId, words, skip, replay, startReveal } = useWelcome(greet);

  useEffect(() => {
    if (!galleryRef.current || !canvasRef.current) return undefined;
    try {
      const scene = initPuppetScene(galleryRef.current, canvasRef.current);
      sceneRef.current = scene;
      return () => {
        sceneRef.current = null;
        scene.dispose();
      };
    } catch (error) {
      console.error('No se pudo inicializar la escena Three.js:', error);
      setSceneError(error instanceof Error ? error.message : 'No se pudo iniciar WebGL.');
      return undefined;
    }
  }, []);

  const intro = phase === 'tree' || phase === 'reveal';

  return (
    <>
      {intro && <IntroTree revealing={phase === 'reveal'} onDone={startReveal} />}

      {phase !== 'done' && (
        <button
          type="button"
          onClick={skip}
          className="fixed right-4 top-3 z-[70] cursor-pointer px-3 py-2 text-sm uppercase text-snow underline-offset-4 hover:underline"
        >
          Saltar ›
        </button>
      )}

      <Hero onReplay={replay} />

      <section id="invitados" className="bg-gold text-ink">
        <h2 className="m-0 -rotate-2 px-4 py-[45px] text-center font-display text-[clamp(40px,7vw,75px)] font-normal uppercase leading-[.8] text-berry">
          Los invitados
        </h2>

        <main
          id="gallery"
          ref={galleryRef}
          className="relative isolate grid grid-cols-2 gap-x-2 gap-y-1 px-3 pb-10 min-[521px]:grid-cols-3 min-[761px]:grid-cols-[repeat(auto-fit,minmax(230px,1fr))] min-[761px]:gap-x-5 min-[761px]:px-6"
        >
          {CHARACTER_LIST.map((c) => (
            <CharacterCard key={c.id} {...c} speaking={activeId === c.id} />
          ))}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[2] block size-full"
          />
        </main>

        <RegisterButton />

        {sceneError && (
          <p role="alert" className="mx-auto mb-5 max-w-[900px] bg-berry px-[18px] py-3 text-snow">
            No se pudieron dibujar los personajes: {sceneError}. Comprueba que tu navegador tenga WebGL habilitado.
          </p>
        )}
      </section>

      <footer className="bg-berry px-5 py-6 text-center text-xs uppercase text-snow">
        Intercambio navideño familiar 2026 · Desarrollador por Axel E.
      </footer>

      <CaptionBar visible={phase === 'tour' && words > 0} words={words} />
    </>
  );
}
