import { AddableList } from '../../components/AddableList';
import { TextInput } from '../../components/TextInput';
import { MAX_COLORS, newColor, type ColorEntry } from '../../data/registration';
import { StepFrame } from './StepFrame';

interface Props {
  colors: ColorEntry[];
  onChange: (colors: ColorEntry[]) => void;
  /** Id del último color agregado, para darle el foco. */
  lastAdded: string | null;
  onAdded: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  showError: boolean;
}

export function ColorsStep({ colors, onChange, lastAdded, onAdded, onBack, onNext, showError }: Props) {
  const valid = colors.some((c) => c.value.trim() !== '');
  return (
    <StepFrame
      title={
        <>
          ¿Cuáles son tus
          <br />
          colores favoritos?
        </>
      }
      subtitle="Empieza con uno y agrega los que quieras"
      valid={valid}
      error={showError && !valid ? 'Escribe al menos un color.' : ''}
      onBack={onBack}
      onNext={onNext}
    >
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
    </StepFrame>
  );
}
