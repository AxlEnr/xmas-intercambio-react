export const MAX_NAME = 20;
export const MAX_COLORS = 8;
export const MAX_TASTES = 8;
export const MAX_PHOTOS = 6;

export interface ColorEntry {
  id: string;
  value: string;
}

export interface TasteEntry {
  id: string;
  /** El invitado elige: escribirlo o subir foto(s). */
  mode: 'text' | 'photo';
  text: string;
  photos: File[];
}

// Contador en vez de crypto.randomUUID(): esa API no existe en http://IP-de-la-red (sin contexto seguro).
let counter = 0;
const nextId = () => `e${++counter}`;

export const newColor = (): ColorEntry => ({ id: nextId(), value: '' });
export const newTaste = (): TasteEntry => ({ id: nextId(), mode: 'photo', text: '', photos: [] });

export const hasTaste = (t: TasteEntry) => (t.mode === 'text' ? t.text.trim() !== '' : t.photos.length > 0);
