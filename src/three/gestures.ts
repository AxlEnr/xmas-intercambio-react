import type { CharacterId, Gesture } from './types';

/**
 * Gesto al pasar el cursor, por personaje: ángulos [brazo izquierdo, brazo derecho].
 * En el brazo derecho, positivo = hacia afuera/arriba (en el izquierdo es negativo).
 */
export const GESTURES: Record<CharacterId, Gesture> = {
  santa: { hover: [-0.12, 2.5], wave: [0, 0.3], speed: 9 },
  judy: { hover: [-0.12, 2.4], wave: [0, 0.3], speed: 9 },
  ginger: { hover: [-2.3, 2.3], wave: [0.15, -0.15], speed: 10 },
  reindeer: { hover: [-0.35, 0.35] },
  snowman: { rest: [-0.9, 0.9], hover: [-0.9, 2.6], wave: [0, 0.3], speed: 9 },
  elf: { hover: [-1.9, 1.9], wave: [0.3, -0.3], speed: 12 },
  nick: { hover: [-0.25, 1.0] },
  spider: { hover: [-1.3, 0.7] },
  goku: { hover: [-0.75, 0.75], wave: [0.08, -0.08], speed: 20 },
  vegeta: { hover: [-0.9, 0.9], wave: [0.05, -0.05], speed: 16 },
  nutcracker: { hover: [-0.6, 0.6], wave: [0.35, -0.35], speed: 8 },
  grinch: { hover: [-1.0, 2.2], wave: [0, 0.3], speed: 6 },
  polar: { hover: [-1.7, 1.7], wave: [0.2, -0.2], speed: 6 },
  sloth: { hover: [-0.1, 2.1], wave: [0, 0.2], speed: 3, lerp: 0.04 },
};
