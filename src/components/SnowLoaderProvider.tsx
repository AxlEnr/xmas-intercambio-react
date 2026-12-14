import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { SnowLoader } from './SnowLoader';

interface SnowApi {
  /** Lanza la nevada; `onFilled` se ejecuta cuando la pantalla está cubierta (ahí se cambia de página). */
  runWithSnow: (onFilled: () => void, options?: { duration?: number }) => void;
}

const SnowContext = createContext<SnowApi | null>(null);

export function useSnowLoader(): SnowApi {
  const api = useContext(SnowContext);
  // Antes había un respaldo que navegaba sin loader si faltaba el proveedor, y eso escondía el problema.
  if (!api) throw new Error('useSnowLoader debe usarse dentro de <SnowLoaderProvider>.');
  return api;
}

export function SnowLoaderProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [duration, setDuration] = useState(3200);
  const busy = useRef(false);
  const callback = useRef<() => void>(() => {});

  const runWithSnow = useCallback((onFilled: () => void, options?: { duration?: number }) => {
    if (busy.current) return;
    busy.current = true;
    callback.current = onFilled;
    setDuration(options?.duration ?? 3200);
    setActive(true);
  }, []);

  return (
    <SnowContext.Provider value={{ runWithSnow }}>
      {children}
      <SnowLoader
        active={active}
        duration={duration}
        onFilled={() => callback.current()}
        onDone={() => {
          busy.current = false;
          setActive(false);
        }}
      />
    </SnowContext.Provider>
  );
}
