import { useEffect, useRef } from 'react';
import type { CharacterId } from '../three/types';
import { initRingScene } from '../three/ringScene';
import { SceneCanvas } from './SceneCanvas';

/** Todos los personajes agarrados de la mano girando en rueda (pantalla completa). */
export function RingScene({ ids }: { ids: CharacterId[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const key = ids.join(',');

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    try {
      return initRingScene(canvasRef.current, key ? (key.split(',') as CharacterId[]) : []);
    } catch (e) {
      console.error('No se pudo iniciar la ronda:', e);
      return undefined;
    }
  }, [key]);

  return <SceneCanvas canvasRef={canvasRef} />;
}
