import { AddableList } from '../../components/AddableList';
import { PhotoPicker } from '../../components/PhotoPicker';
import { TextInput } from '../../components/TextInput';
import { MAX_TASTES, hasTaste, newTaste, type TasteEntry } from '../../data/registration';
import { StepFrame } from './StepFrame';

interface Props {
  tastes: TasteEntry[];
  onChange: (tastes: TasteEntry[]) => void;
  lastAdded: string | null;
  onAdded: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  showError: boolean;
}

const MODES: { value: TasteEntry['mode']; label: string }[] = [
  { value: 'text', label: 'Escribir' },
  { value: 'photo', label: 'Foto(s)' },
];

export function TastesStep({ tastes, onChange, lastAdded, onAdded, onBack, onNext, showError }: Props) {
  const valid = tastes.some(hasTaste);
  const update = (id: string, patch: Partial<TasteEntry>) =>
    onChange(tastes.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  return (
    <StepFrame
      title={
        <>
          ¿Qué cosas
          <br />
          te gustan?
        </>
      }
      subtitle="Escríbelo o sube una o varias fotos"
      valid={valid}
      error={showError && !valid ? 'Agrega al menos un gusto (texto o foto).' : ''}
      onBack={onBack}
      onNext={onNext}
      nextLabel="Terminar"
    >
      <AddableList
        items={tastes}
        max={MAX_TASTES}
        addLabel="Agregar otro gusto"
        removeLabel="Quitar gusto"
        onAdd={() => {
          const t = newTaste();
          onChange([...tastes, t]);
          onAdded(t.id);
        }}
        onRemove={(id) => onChange(tastes.filter((t) => t.id !== id))}
        renderItem={(t, i) => (
          <div className="flex flex-col gap-2">
            <div role="group" aria-label={`Tipo del gusto ${i + 1}`} className="flex gap-1">
              {MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  aria-pressed={t.mode === m.value}
                  onClick={() => update(t.id, { mode: m.value })}
                  className={`cursor-pointer px-4 py-2 text-xs uppercase focus-visible:outline-4 focus-visible:outline-snow ${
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
    </StepFrame>
  );
}
