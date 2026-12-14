import type { CharacterId } from '../three/types';

export interface CharacterInfo {
  id: CharacterId;
  name: string;
  /** Color plano de la esfera navideña que va detrás del personaje. */
  bauble: string;
}

export const CHARACTER_LIST: CharacterInfo[] = [
  { id: 'santa', name: 'Santa Claus', bauble: 'bg-pine' },
  { id: 'ginger', name: 'Galleta de jengibre', bauble: 'bg-snow' },
  { id: 'reindeer', name: 'Reno', bauble: 'bg-ice' },
  { id: 'snowman', name: 'Muñeco de nieve', bauble: 'bg-berry' },
  { id: 'elf', name: 'Elfo', bauble: 'bg-snow' },
  { id: 'judy', name: 'Judy Hopps', bauble: 'bg-berry' },
  { id: 'nick', name: 'Nick Wilde', bauble: 'bg-pine' },
  { id: 'spider', name: 'Spider-Man', bauble: 'bg-snow' },
  { id: 'goku', name: 'Goku', bauble: 'bg-pine' },
  { id: 'vegeta', name: 'Vegeta', bauble: 'bg-berry' },
  { id: 'sloth', name: 'Flash', bauble: 'bg-snow' },
  { id: 'nutcracker', name: 'Cascanueces', bauble: 'bg-ice' },
  { id: 'grinch', name: 'El Grinch', bauble: 'bg-snow' },
  { id: 'polar', name: 'Oso polar', bauble: 'bg-pine' },
];

/** Mensaje de bienvenida: una palabra más por cada tramo del recorrido. */
export const WELCOME_WORDS = ['¡Bienvenidos', 'al', 'intercambio', 'navideño', 'familiar', '2026!'];

export const baubleFor = (id: CharacterId) => CHARACTER_LIST.find((c) => c.id === id)?.bauble ?? 'bg-snow';
export const nameFor = (id: CharacterId) => CHARACTER_LIST.find((c) => c.id === id)?.name ?? id;
