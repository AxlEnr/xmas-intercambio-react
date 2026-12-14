import { useEffect, useRef } from 'react';
import { SnowLoaderProvider } from './components/SnowLoaderProvider';
import { canRegisterAnother, getSeenRound } from './data/me';
import { ExchangeProvider, useExchange } from './hooks/useExchange';
import { useMe } from './hooks/useMe';
import { navigate, useRoute } from './hooks/useRoute';
import { ExchangePage } from './pages/ExchangePage';
import { HomePage } from './pages/HomePage';
import { RegisterPage } from './pages/RegisterPage';
import { ResultPage } from './pages/ResultPage';

function Routes() {
  const route = useRoute();
  const { state, error } = useExchange();
  const { me, home } = useMe();
  const landed = useRef(false);
  const status = state?.status;
  const roundId = state?.roundId ?? 0;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  // Compuerta del intercambio:
  //  · comenzó y este dispositivo aún no vio la ceremonia de esta ronda → llevarlo al resultado (en vivo, sin recargar)
  //  · comenzó y alguien intenta registrarse → ya no se puede
  //  · el admin reinició y alguien sigue en el resultado → de vuelta al inicio
  // Una persona ya registrada en este dispositivo:
  //  · al entrar a la portada la llevamos directo a su lugar (solo en la primera carga, luego puede volver a Inicio)
  //  · no puede volver a registrarse desde aquí
  useEffect(() => {
    if (me === undefined) return;
    if (me && ((route === '/registro' && !canRegisterAnother()) || (route === '/' && !landed.current))) navigate(home);
    landed.current = true;
  }, [me, home, route]);

  useEffect(() => {
    if (!status) return;
    if (status === 'started') {
      const unseen = !!me && getSeenRound(me.id) !== roundId;
      if (route === '/registro' || (unseen && route !== '/resultado')) navigate('/resultado');
    } else if (route === '/resultado') {
      navigate('/');
    }
  }, [status, roundId, route, me]);

  // Reconocido por el dispositivo: no mostramos la portada ni un instante antes de llevarlo a su lugar.
  if (route === '/' && me === undefined && !error && !landed.current) return <div className="min-h-svh bg-pine" />;
  if (route === '/registro') return <RegisterPage />;
  if (route === '/intercambio') return <ExchangePage />;
  if (route === '/resultado') return <ResultPage />;
  return <HomePage />;
}

export default function App() {
  return (
    <ExchangeProvider>
      <SnowLoaderProvider>
        <Routes />
      </SnowLoaderProvider>
    </ExchangeProvider>
  );
}
