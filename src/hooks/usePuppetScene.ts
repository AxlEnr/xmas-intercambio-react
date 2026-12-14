import { useEffect, useRef, useState, type DependencyList } from 'react';
import { initPuppetScene, type SceneHandle } from '../three/initPuppetScene';

/**
 * Monta la escena de Three.js sobre una galería (`[data-character]` + `[data-stage]`) y un canvas.
 * Se vuelve a montar cuando cambian `deps` (por ejemplo, la lista de participantes).
 */
export function usePuppetScene(deps: DependencyList = []) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!galleryRef.current || !canvasRef.current) return undefined;
    try {
      const scene = initPuppetScene(galleryRef.current, canvasRef.current);
      sceneRef.current = scene;
      return () => {
        sceneRef.current = null;
        scene.dispose();
      };
    } catch (e) {
      console.error('No se pudo inicializar la escena Three.js:', e);
      setError(e instanceof Error ? e.message : 'No se pudo iniciar WebGL.');
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { galleryRef, canvasRef, sceneRef, error };
}
