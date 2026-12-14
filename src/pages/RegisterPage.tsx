import { useState } from 'react';
import { useSnowLoader } from '../components/SnowLoaderProvider';
import { StepIndicator } from '../components/StepIndicator';
import { clearAnotherRegistration, setMyId } from '../data/me';
import { useExchange } from '../hooks/useExchange';
import { registerParticipant } from '../data/participants';
import { hasTaste, newColor, newTaste, type ColorEntry, type TasteEntry } from '../data/registration';
import { navigate } from '../hooks/useRoute';
import type { CharacterId } from '../three/types';
import { CharacterStep } from './register/CharacterStep';
import { ColorsStep } from './register/ColorsStep';
import { DoneStep } from './register/DoneStep';
import { NameStep } from './register/NameStep';
import { TastesStep } from './register/TastesStep';

const STEPS = ['Personaje', 'Nombre', 'Colores', 'Gustos'];
/** Nevada más corta para pasar de un paso a otro (la de cambiar de página es más larga). */
const STEP_SNOW = { duration: 2200 };

/** Registro por pasos: Personaje → Nombre → Colores → Gustos → verificación → intercambio. */
export function RegisterPage() {
  const { runWithSnow } = useSnowLoader();
  const { refresh } = useExchange();
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [characterId, setCharacterId] = useState<CharacterId | null>(null);
  const [name, setName] = useState('');
  const [colors, setColors] = useState<ColorEntry[]>(() => [newColor()]);
  const [tastes, setTastes] = useState<TasteEntry[]>(() => [newTaste()]);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const stepValid = [
    characterId !== null,
    name.trim() !== '',
    colors.some((c) => c.value.trim() !== ''),
    tastes.some(hasTaste),
  ];

  const go = (to: number) =>
    runWithSnow(() => {
      setStep(to);
      setTouched(false);
      setLastAdded(null);
    }, STEP_SNOW);

  const next = () => {
    if (!stepValid[step]) return setTouched(true);
    go(step + 1);
  };
  const back = () => go(step - 1);

  const finish = async () => {
    if (!characterId || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const created = await registerParticipant({
        name,
        characterId,
        colors: colors.map((c) => c.value),
        tastes,
      });
      await refresh(); // que el estado ya incluya a esta persona antes de reconocerla
      setMyId(created.id, created.token);
      clearAnotherRegistration();
      runWithSnow(() => navigate('/intercambio'));
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'No se pudo guardar tu registro. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="relative flex min-h-svh flex-col items-center overflow-hidden bg-pine px-4 pb-16 pt-28 text-snow">
      <button
        type="button"
        onClick={() => runWithSnow(() => navigate('/'))}
        className="absolute left-4 top-4 cursor-pointer py-2 text-sm uppercase after:mx-auto after:mt-0.5 after:block after:h-[3px] after:w-5 after:bg-snow after:opacity-0 after:content-[''] hover:after:opacity-100 focus-visible:after:opacity-100"
      >
        ← Inicio
      </button>

      <StepIndicator steps={STEPS} current={Math.min(step, STEPS.length - 1)} className="absolute top-10" />

      {/* Esfera dorada que sube desde abajo, como en la portada */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 aspect-square w-[clamp(720px,100vw,1200px)] -translate-x-1/2 translate-y-[82%] rounded-[1440px] bg-gold"
      />

      {step === 0 && (
        <CharacterStep
          key="character"
          characterId={characterId}
          onChange={setCharacterId}
          onNext={next}
          showError={touched}
        />
      )}
      {step === 1 && characterId && (
        <NameStep
          key="name"
          characterId={characterId}
          name={name}
          onChange={setName}
          onBack={back}
          onNext={next}
          showError={touched}
        />
      )}
      {step === 2 && (
        <ColorsStep
          key="colors"
          colors={colors}
          onChange={setColors}
          lastAdded={lastAdded}
          onAdded={setLastAdded}
          onBack={back}
          onNext={next}
          showError={touched}
        />
      )}
      {step === 3 && (
        <TastesStep
          key="tastes"
          tastes={tastes}
          onChange={setTastes}
          lastAdded={lastAdded}
          onAdded={setLastAdded}
          onBack={back}
          onNext={next}
          showError={touched}
        />
      )}
      {step === 4 && characterId && (
        <DoneStep
          key="done"
          characterId={characterId}
          name={name}
          colors={colors}
          tastes={tastes}
          saving={saving}
          error={saveError}
          onBack={back}
          onFinish={finish}
        />
      )}
    </main>
  );
}
