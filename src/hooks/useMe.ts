import { useEffect, useRef } from 'react';
import type { PublicParticipant } from '../data/contract';
import { forgetId, useIdentity } from '../data/me';
import { useExchange } from './useExchange';

/** A dónde va una persona ya registrada: su lugar en el intercambio, o su resultado si ya comenzó. */
export type Home = '/intercambio' | '/resultado';

/**
 * Quién usa la app ahora en este dispositivo. Mientras no cargue el estado devuelve `undefined`; si no hay nadie
 * registrado, `null`. `others` son las demás personas de este dispositivo. Los registros que ya no existen
 * (el admin los quitó o borró todo) se olvidan solos.
 */
export function useMe(): {
  me: PublicParticipant | null | undefined;
  others: PublicParticipant[];
  home: Home;
} {
  const { state } = useExchange();
  const { ids, active } = useIdentity();
  const known = state ? state.participants.filter((p) => ids.includes(p.id)) : [];
  const stale = state ? ids.filter((id) => !known.some((p) => p.id === id)) : [];

  // Solo se olvida a quien falta en dos consultas seguidas: una respuesta atrasada no debe borrar a alguien recién registrado.
  const missingBefore = useRef<string[]>([]);
  useEffect(() => {
    if (!state) return;
    stale.filter((id) => missingBefore.current.includes(id)).forEach(forgetId);
    missingBefore.current = stale;
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const me = !active ? null : !state ? undefined : (known.find((p) => p.id === active) ?? null);
  return {
    me,
    others: known.filter((p) => p.id !== active),
    home: state?.status === 'started' ? '/resultado' : '/intercambio',
  };
}
