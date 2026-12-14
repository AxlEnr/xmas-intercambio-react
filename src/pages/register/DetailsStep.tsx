import { AddableList } from '../../components/AddableList';
import { PhotoPicker } from '../../components/PhotoPicker';
import { TextInput } from '../../components/TextInput';
import {
  MAX_COLORS,
  MAX_TASTES,
  hasTaste,
  newColor,
  newTaste,
  type ColorEntry,
  type TasteEntry,
} from '../../data/registration';
import { StepFrame } from './StepFrame';

interface Props {
  colors: ColorEntry[];
  tastes: TasteEntry[];
  onColorsChange: (colors: ColorEntry[]) => void;
  onTastesChange: (tastes: TasteEntry[]) => void;
  /** Id del último color o gusto agregado, para darle el foco. */
  lastAdded: string | null;
  onAdded: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  showError: boolean;
}

// Primero la foto: es lo más fácil para quien no quiere escribir.
const MODES: { value: TasteEntry['mode']; label: string }[] = [
  { value: 'photo', label: 'Foto(s)' },
  { value: 'text', label: 'Escribir' },
];

const heading = 'm-0 mb-4 text-center font-display text-3xl font-normal uppercase leading-none';

/** Un solo paso: arriba los colores favoritos y abajo los gustos (foto por defecto, o texto). */
export function DetailsStep({
  colors,
  tastes,
  onColorsChange: onChange,
  onTastesChange,
  lastAdded,
  onAdded,
  onBack,
  onNext,
  showError,
}: Props) {
  const colorsOk = colors.some((c) => c.value.trim() !== '');
  const tastesOk = tastes.some(hasTaste);
  const update = (id: string, patch: Partial<TasteEntry>) =>
    onTastesChange(tastes.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const error = showError
    ? !colorsOk
      ? 'Escribe al menos un color.'
      : !tastesOk
        ? 'Agrega al menos un gusto (foto o texto).'
        : ''
    : '';

  return (
    <StepFrame
      title={
        <>
          Tus colores
          <br />y tus gustos
        </>
      }
      subtitle="Para que quien te toque sepa qué regalarte"
      valid={colorsOk && tastesOk}
      error={error}
      onBack={onBack}
      onNext={onNext}
      nextLabel="Terminar"
    >
      <section aria-label="Colores favoritos" className="w-full">
        <h2 className={heading}>Colores favoritos</h2>
        <AddableList
          items={colors}
          max={MAX_COLORS}
          addLabel="Agregar otro color"
          removeLabel="Quitar color"
          onAdd={() => {
            const c = newColor();
            onChange([...colors, c]);
            onAdded(c.id);
          }}
          onRemove={(id) => onChange(colors.filter((c) => c.id !== id))}
          renderItem={(c, i) => (
            <TextInput
              aria-label={`Color ${i + 1}`}
              autoFocus={c.id === lastAdded}
              maxLength={30}
              value={c.value}
              onChange={(e) => onChange(colors.map((x) => (x.id === c.id ? { ...x, value: e.target.value } : x)))}
              placeholder={i === 0 ? 'Rojo' : 'Otro color'}
            />
          )}
        />
      </section>

      <section aria-label="Gustos" className="w-full border-t-2 border-snow/20 pt-7">
        <h2 className={heading}>Lo que te gusta</h2>
        <AddableList
          items={tastes}
          max={MAX_TASTES}
          addLabel="Agregar otro gusto"
          removeLabel="Quitar gusto"
          onAdd={() => {
            const t = newTaste();
            onTastesChange([...tastes, t]);
            onAdded(t.id);
          }}
          onRemove={(id) => onTastesChange(tastes.filter((t) => t.id !== id))}
          renderItem={(t, i) => (
            <div className="flex flex-col gap-2">
              <div role="group" aria-label={`Tipo del gusto ${i + 1}`} className="grid grid-cols-2 gap-1">
                {MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={t.mode === m.value}
                    onClick={() => update(t.id, { mode: m.value })}
                    className={`min-h-11 cursor-pointer px-4 py-2 text-sm uppercase focus-visible:outline-4 focus-visible:outline-snow ${
                      t.mode === m.value ? 'bg-gold text-ink' : 'bg-snow/15 text-snow hover:bg-snow/25'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {t.mode === 'text' ? (
                <TextInput
                  aria-label={`Gusto ${i + 1}`}
                  autoFocus={t.id === lastAdded}
                  maxLength={80}
                  value={t.text}
                  onChange={(e) => update(t.id, { text: e.target.value })}
                  placeholder={i === 0 ? 'Libros de misterio' : 'Otro gusto'}
                />
              ) : (
                <PhotoPicker photos={t.photos} onChange={(photos) => update(t.id, { photos })} />
              )}
            </div>
          )}
        />
      </section>
    </StepFrame>
  );
}
