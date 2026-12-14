import type { RefObject } from 'react';
import { createPortal } from 'react-dom';

/**
 * Canvas WebGL fijo a todo el viewport, montado en <body>. Así no lo afectan transformaciones ni
 * contextos de apilamiento de sus padres. Está por encima de las páginas y por debajo del loader de nieve.
 */
export function SceneCanvas({ canvasRef }: { canvasRef: RefObject<HTMLCanvasElement | null> }) {
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-20 block size-full"
    />,
    document.body,
  );
}
