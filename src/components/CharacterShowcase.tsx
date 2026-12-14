import { useEffect } from 'react';
import { baubleFor } from '../data/characters';
import { usePuppetScene } from '../hooks/usePuppetScene';
import type { CharacterId } from '../three/types';
import { SceneCanvas } from './SceneCanvas';

interface Props {
  id: CharacterId;
  /** Súbelo en uno cada vez que quieras que el personaje reaccione (p. ej., una tecla pulsada). */
  pulse?: number;
  className?: string;
}

/** Un personaje grande, interactivo, sobre su esfera. Saluda al aparecer y reacciona a `pulse`. */
export function CharacterShowcase({ id, pulse = 0, className = 'w-[min(62vw,260px)]' }: Props) {
  const { galleryRef, canvasRef, sceneRef } = usePuppetScene([id]);
  const bauble = baubleFor(id).replace('bg-pine', 'bg-gold');

  // saludo de entrada
  useEffect(() => {
    sceneRef.current?.greet(id, true);
    const t = window.setTimeout(() => sceneRef.current?.greet(id, false), 1300);
    return () => {
      window.clearTimeout(t);
      sceneRef.current?.greet(id, false);
    };
  }, [id, sceneRef]);

  // reacción a cada tecla
  useEffect(() => {
    if (pulse > 0) sceneRef.current?.pulse(id);
  }, [pulse, id, sceneRef]);

  return (
    <div ref={galleryRef} className={`relative ${className}`}>
      <article data-character={id}>
        <div data-stage className="relative aspect-[5/6] w-full">
          <div
            aria-hidden="true"
            className={`absolute left-1/2 top-[54%] aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-[1440px] ${bauble}`}
          />
        </div>
      </article>
      <SceneCanvas canvasRef={canvasRef} />
    </div>
  );
}
