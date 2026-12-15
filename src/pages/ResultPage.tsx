import { Ceremony } from '../ceremony/Ceremony';
import { useSnowLoader } from '../components/SnowLoaderProvider';
import { useExchange } from '../hooks/useExchange';
import { SwitchPersonBar } from '../components/SwitchPersonBar';
import { useMe } from '../hooks/useMe';
import { navigate } from '../hooks/useRoute';

/** Resultado del sorteo para este dispositivo. */
export function ResultPage() {
  const { state, error } = useExchange();
  const { runWithSnow } = useSnowLoader();
  const { me, others } = useMe();
  const withBar = state?.status === 'started' && !!me && others.length > 0;
  const home = () => runWithSnow(() => navigate('/'));

  let body;
  if (!state) {
    body = <p className="relative z-10 m-auto px-4 text-center font-display text-3xl">{error || 'Cargando…'}</p>;
  } else if (state.status !== 'started') {
    body = (
      <p className="relative z-10 m-auto max-w-xs px-4 text-center font-display text-3xl leading-tight">
        El intercambio todavía no comienza.
      </p>
    );
  } else if (!me) {
    body = (
      <p className="relative z-10 m-auto max-w-xs px-4 text-center font-display text-3xl leading-tight">
        Este dispositivo no tiene un registro. Tu carta solo se ve desde el celular con el que te registraste.
      </p>
    );
  } else {
    body = (
      <Ceremony
        key={`${state.roundId}-${me.id}`}
        me={me}
        participants={state.participants}
        roundId={state.roundId}
        withBar={withBar}
      />
    );
  }

  return (
    <main className="relative flex min-h-svh flex-col overflow-x-hidden bg-pine text-snow">
      <button
        type="button"
        onClick={home}
        className={`absolute left-4 z-40 ${withBar ? 'top-[4.75rem]' : 'top-4'} cursor-pointer py-2 text-sm uppercase after:mx-auto after:mt-0.5 after:block after:h-[3px] after:w-5 after:bg-snow after:opacity-0 after:content-[''] hover:after:opacity-100 focus-visible:after:opacity-100`}
      >
        ← Inicio
      </button>
      {body}
      {withBar && <SwitchPersonBar me={me} others={others} roundId={state?.roundId ?? 0} />}
    </main>
  );
}
