import { CharacterCard } from '../components/CharacterCard';
import { SceneCanvas } from '../components/SceneCanvas';
import { useSnowLoader } from '../components/SnowLoaderProvider';
import { baubleFor } from '../data/characters';
import { navigate } from '../hooks/useRoute';
import { useExchange } from '../hooks/useExchange';
import { useMe } from '../hooks/useMe';
import { PersonSwitcher } from '../components/PersonSwitcher';
import { usePuppetScene } from '../hooks/usePuppetScene';

/** Intercambio: todos los registrados, cada uno con su personaje y su nombre, y cuántos son. */
export function ExchangePage() {
  const { runWithSnow } = useSnowLoader();
  const { state, error } = useExchange();
  const { me, others } = useMe();
  const participants = state?.participants ?? [];
  const loading = !state && !error;
  const started = state?.status === 'started';
  const { galleryRef, canvasRef, error: sceneError } = usePuppetScene([participants.map((p) => p.id).join()]);

  const count = participants.length;
  const link =
    'cursor-pointer py-2 text-sm uppercase after:mx-auto after:mt-0.5 after:block after:h-[3px] after:w-5 after:bg-ink after:opacity-0 after:content-[""] hover:after:opacity-100 focus-visible:after:opacity-100';

  return (
    <main className="min-h-svh bg-gold text-ink">
      <nav className="flex justify-between px-4 pt-4">
        <button type="button" onClick={() => runWithSnow(() => navigate('/'))} className={link}>
          ← Inicio
        </button>
        {me && <PersonSwitcher me={me} others={others} canAdd={!started} />}
        {started ? (
          <button type="button" onClick={() => runWithSnow(() => navigate('/resultado'))} className={link}>
            Ver mi resultado →
          </button>
        ) : me ? null : (
          <button type="button" onClick={() => runWithSnow(() => navigate('/registro'))} className={link}>
            Registrarme +
          </button>
        )}
      </nav>

      <header className="px-4 pb-8 pt-10 text-center">
        <h1 className="m-0 -rotate-2 font-display text-[clamp(40px,7vw,75px)] font-normal uppercase leading-[.8] text-berry">
          El intercambio
        </h1>
        <p
          aria-live="polite"
          className="m-0 mt-8 inline-block bg-berry px-6 py-3 font-display text-[clamp(22px,4vw,36px)] uppercase leading-none text-snow"
        >
          {loading ? 'Cargando…' : `${count} participante${count === 1 ? '' : 's'}`}
        </p>
      </header>

      {error && (
        <p role="alert" className="mx-auto mb-5 max-w-[900px] bg-berry px-[18px] py-3 text-snow">
          {error}
        </p>
      )}
      {sceneError && (
        <p role="alert" className="mx-auto mb-5 max-w-[900px] bg-berry px-[18px] py-3 text-snow">
          No se pudieron dibujar los personajes: {sceneError}
        </p>
      )}

      {!loading && count === 0 && !error && (
        <p className="mx-auto max-w-md px-4 pb-24 text-center font-display text-3xl leading-tight">
          Aún no hay participantes. ¡Sé el primero en registrarte!
        </p>
      )}

      <div
        ref={galleryRef}
        className="grid grid-cols-2 gap-x-2 gap-y-1 px-3 pb-16 min-[521px]:grid-cols-3 min-[761px]:grid-cols-[repeat(auto-fill,minmax(230px,280px))] min-[761px]:justify-center min-[761px]:gap-x-5 min-[761px]:px-6"
      >
        {participants.map((p) => (
          <CharacterCard
            key={p.id}
            id={p.characterId}
            name={p.id === me?.id ? `${p.name} (tú)` : p.name}
            bauble={baubleFor(p.characterId)}
            selected={p.id === me?.id}
          />
        ))}
      </div>
      <SceneCanvas canvasRef={canvasRef} />
    </main>
  );
}
