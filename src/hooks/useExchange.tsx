import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../data/api';
import type { ExchangeState } from '../data/contract';

interface ExchangeApi {
  /** `null` mientras carga por primera vez. Se conserva el último estado si falla una consulta. */
  state: ExchangeState | null;
  error: string;
  refresh: () => Promise<void>;
}

const ExchangeContext = createContext<ExchangeApi | null>(null);
const POLL_MS = 3000;

/** Consulta el estado del intercambio cada pocos segundos (y al volver a la pestaña). */
export function ExchangeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ExchangeState | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setState(await api.state());
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo conectar.');
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), POLL_MS);
    const wake = () => document.visibilityState === 'visible' && void refresh();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('focus', wake);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('focus', wake);
    };
  }, [refresh]);

  const value = useMemo(() => ({ state, error, refresh }), [state, error, refresh]);
  return <ExchangeContext.Provider value={value}>{children}</ExchangeContext.Provider>;
}

export function useExchange(): ExchangeApi {
  const ctx = useContext(ExchangeContext);
  if (!ctx) throw new Error('useExchange debe usarse dentro de <ExchangeProvider>.');
  return ctx;
}
