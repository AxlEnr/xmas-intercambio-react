import type { ExchangeState, NewParticipantPayload, RegisteredParticipant, ResultResponse } from './contract';
import { PHOTOS_BUCKET, supabase } from './supabase';

/** Cliente del backend (Supabase). Las funciones SQL viven en supabase/schema.sql. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  let res;
  try {
    res = await supabase.rpc(fn, args);
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor del intercambio.');
  }
  if (res.error) {
    // Los mensajes de las funciones SQL ya vienen en español; un error de red/HTTP trae otro texto.
    if (res.error.code === 'P0001' || res.error.code === '42501') throw new ApiError(400, res.error.message);
    console.error('[supabase]', fn, res.error);
    throw new ApiError(
      0,
      res.error.code
        ? `Error del servidor (${res.error.code}): ${res.error.message}`
        : 'No se pudo conectar con el servidor del intercambio.',
    );
  }
  return res.data as T;
}

export const api = {
  state: () => rpc<ExchangeState>('get_state'),
  register: (b: NewParticipantPayload) =>
    rpc<RegisteredParticipant>('register_participant', {
      p_name: b.name,
      p_character: b.characterId,
      p_colors: b.colors,
      p_tastes: b.tastes,
    }),
  result: (id: string, token: string) => rpc<ResultResponse>('get_result', { p_id: id, p_token: token }),

  /** Sube una foto al bucket y devuelve su URL pública (el nombre es aleatorio, no se puede adivinar). */
  async uploadPhoto(blob: Blob): Promise<string> {
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(PHOTOS_BUCKET).upload(path, blob, { contentType: 'image/jpeg' });
    if (error) throw new ApiError(0, 'No se pudo subir una de las fotos. Intenta de nuevo.');
    return supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
  },
};
