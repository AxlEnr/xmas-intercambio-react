import { api } from './api';
import type { RegisteredParticipant, Taste } from './contract';
import { resizeImage } from './images';
import type { TasteEntry } from './registration';
import type { CharacterId } from '../three/types';

export interface RegistrationInput {
  name: string;
  characterId: CharacterId;
  colors: string[];
  tastes: TasteEntry[];
}

/** Registra al participante (las fotos se reducen y se envían). Quien llama lo asocia al dispositivo con `setMyId`. */
export async function registerParticipant(input: RegistrationInput): Promise<RegisteredParticipant> {
  const tastes: Taste[] = [];
  for (const t of input.tastes) {
    if (t.mode === 'text' && t.text.trim()) tastes.push({ kind: 'text', text: t.text.trim() });
    if (t.mode === 'photo' && t.photos.length > 0) {
      const photos = await Promise.all(t.photos.map(async (f) => api.uploadPhoto(await resizeImage(f))));
      tastes.push({ kind: 'photo', photos });
    }
  }
  const created = await api.register({
    name: input.name.trim(),
    characterId: input.characterId,
    colors: input.colors.map((c) => c.trim()).filter(Boolean),
    tastes,
  });
  return created;
}
