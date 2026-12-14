import { useEffect } from 'react';
import { CharacterCard } from '../../components/CharacterCard';
import { SceneCanvas } from '../../components/SceneCanvas';
import { CHARACTER_LIST } from '../../data/characters';
import { usePuppetScene } from '../../hooks/usePuppetScene';
import type { CharacterId } from '../../three/types';
import { StepFrame } from './StepFrame';

interface Props {
  characterId: CharacterId | null;
  onChange: (id: CharacterId) => void;
  onNext: () => void;
  showError: boolean;
}

/** Paso 1: elegir con qué personaje (Three.js) participas en el intercambio. */
export function CharacterStep({ characterId, onChange, onNext, showError }: Props) {
  const { galleryRef, canvasRef, sceneRef } = usePuppetScene();
  const valid = characterId !== null;

  // Mientras se elige, todos están vivos: al entrar saludan juntos y luego hacen una "ola" de
  // animaciones escalonadas que se repite. (Con "reducir movimiento" solo reaccionan al tocarlos.)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timers: number[] = [];
    const ids = CHARACTER_LIST.map((c) => c.id);

    ids.forEach((id) => sceneRef.current?.greet(id, true));
    timers.push(window.setTimeout(() => ids.forEach((id) => sceneRef.current?.greet(id, false)), 1600));

    const wave = () =>
      ids.forEach((id, i) => timers.push(window.setTimeout(() => sceneRef.current?.pulse(id), i * 110)));
    timers.push(window.setTimeout(wave, 2000));
    const loop = window.setInterval(wave, 5200);

    return () => {
      timers.forEach(window.clearTimeout);
      window.clearInterval(loop);
      ids.forEach((id) => sceneRef.current?.greet(id, false));
    };
  }, [sceneRef]);

  return (
    <StepFrame
      wide
      title={
        <>
          ¿Quién
          <br />
          quieres ser?
        </>
      }
      subtitle="Elige tu personaje del intercambio"
      valid={valid}
      error={showError && !valid ? 'Elige un personaje para continuar.' : ''}
      onNext={onNext}
    >
      <div
        ref={galleryRef}
        role="group"
        aria-label="Personajes"
        className="grid w-full grid-cols-2 gap-x-2 gap-y-1 min-[521px]:grid-cols-3 min-[761px]:grid-cols-5"
      >
        {CHARACTER_LIST.map((c) => (
          <CharacterCard key={c.id} {...c} onDark selected={characterId === c.id} onSelect={() => onChange(c.id)} />
        ))}
      </div>
      <SceneCanvas canvasRef={canvasRef} />
    </StepFrame>
  );
}
