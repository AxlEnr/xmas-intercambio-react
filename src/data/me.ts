import { useSyncExternalStore } from 'react';

/**
 * Personas de este dispositivo. Normalmente una, pero un celular prestado puede tener varias:
 * `ids` son todas las registradas aquí y `active` la que está usando la app ahora.
 */
const IDS = 'intercambio-2026:personas';
const ACTIVE = 'intercambio-2026:yo';
const SEEN = 'intercambio-2026:ronda-vista'; // JSON { [participantId]: ronda }
const TOKENS = 'intercambio-2026:tokens'; // JSON { [participantId]: token secreto }
const OTHER = 'intercambio-2026:registrar-otra'; // sessionStorage: permiso para registrar a alguien más

const read = (k: string, s: Storage = window.localStorage) => {
  try {
    return s.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null, s: Storage = window.localStorage) => {
  try {
    if (v === null) s.removeItem(k);
    else s.setItem(k, v);
  } catch {
    /* modo privado: se ignora */
  }
};

interface Identity {
  ids: string[];
  active: string | null;
}

let cache: Identity | null = null;
const listeners = new Set<() => void>();
const emit = () => {
  cache = null;
  listeners.forEach((l) => l());
};

function load(): Identity {
  let ids: string[] = [];
  try {
    const parsed: unknown = JSON.parse(read(IDS) ?? '[]');
    if (Array.isArray(parsed)) ids = parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    /* lista corrupta: se ignora */
  }
  const active = read(ACTIVE);
  if (active && !ids.includes(active)) ids.push(active); // compatibilidad con el formato anterior (una sola persona)
  return { ids, active: active && ids.includes(active) ? active : (ids[0] ?? null) };
}

const snapshot = (): Identity => (cache ??= load());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener('storage', emit);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', emit);
  };
};

export const useIdentity = (): Identity => useSyncExternalStore(subscribe, snapshot);

const save = (ids: string[], active: string | null) => {
  write(IDS, JSON.stringify(ids));
  write(ACTIVE, active);
  emit();
};

export const getMyId = () => snapshot().active;
/** Agrega a la persona (si es nueva) y la deja como la activa. */
export function setMyId(id: string, token?: string) {
  if (token) write(TOKENS, JSON.stringify({ ...tokenMap(), [id]: token }));
  const { ids } = snapshot();
  save(ids.includes(id) ? ids : [...ids, id], id);
}
/** Cambia la persona activa entre las de este dispositivo. */
export const switchTo = (id: string) => snapshot().ids.includes(id) && save(snapshot().ids, id);
/** Olvida a una persona (su registro ya no existe). */
export function forgetId(id: string) {
  const { ids, active } = snapshot();
  const rest = ids.filter((x) => x !== id);
  save(rest, active === id ? (rest[0] ?? null) : active);
}

/** Token secreto con el que se pide el resultado de cada persona. */
const tokenMap = (): Record<string, string> => {
  try {
    return JSON.parse(read(TOKENS) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
};
export const getToken = (id: string) => tokenMap()[id] ?? '';

/** Ronda del sorteo cuya ceremonia ya vio cada persona. */
const seenMap = (): Record<string, number> => {
  try {
    return JSON.parse(read(SEEN) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
};
export const getSeenRound = (id: string) => seenMap()[id] ?? 0;
export const setSeenRound = (id: string, round: number) => write(SEEN, JSON.stringify({ ...seenMap(), [id]: round }));

/** Permiso puntual (solo esta pestaña) para registrar a otra persona en un dispositivo que ya tiene a alguien. */
export const allowAnotherRegistration = () => write(OTHER, '1', window.sessionStorage);
export const clearAnotherRegistration = () => write(OTHER, null, window.sessionStorage);
export const canRegisterAnother = () => read(OTHER, window.sessionStorage) === '1';
