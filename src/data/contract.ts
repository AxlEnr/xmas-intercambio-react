/**
 * Contrato de datos entre esta app, el dashboard y el backend.
 * El dashboard (../christmas-puppets-dashboard/src/api/contract.ts) tiene una copia: mantenlas iguales.
 * Cuando se conecte Supabase, estos mismos tipos describen las tablas/respuestas.
 */
import type { CharacterId } from '../three/types';

export type Taste =
  { kind: 'text'; text: string } | { kind: 'photo'; photos: string[] /* URLs públicas del bucket `tastes` */ };

/** Lo que cualquiera puede ver de un participante (lista del intercambio). */
export interface PublicParticipant {
  id: string;
  name: string;
  characterId: CharacterId;
  createdAt: string;
}

/** Respuesta al registrarse: incluye el `token` secreto que este dispositivo guarda para ver su resultado. */
export interface RegisteredParticipant extends PublicParticipant {
  token: string;
}

/** Datos completos: solo los ve quien le tocó esa persona, y el admin. */
export interface Participant extends PublicParticipant {
  colors: string[];
  tastes: Taste[];
}

export type ExchangeStatus = 'open' | 'started';

export interface ExchangeState {
  status: ExchangeStatus;
  /** Sube en 1 cada vez que el admin comienza el intercambio. */
  roundId: number;
  startedAt: string | null;
  participants: PublicParticipant[];
}

export interface NewParticipantPayload {
  name: string;
  characterId: CharacterId;
  colors: string[];
  tastes: Taste[];
}

/** Respuesta para un participante: a quién le tocó regalar. */
export interface ResultResponse {
  roundId: number;
  me: PublicParticipant;
  target: Participant;
}

export interface AdminOverview {
  status: ExchangeStatus;
  roundId: number;
  startedAt: string | null;
  participants: Participant[];
  /** idDelQueRegala → idDelQueRecibe */
  assignments: Record<string, string>;
}
