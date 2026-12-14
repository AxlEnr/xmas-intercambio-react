import { useState } from 'react';
import { CharacterShowcase } from '../../components/CharacterShowcase';
import { TextInput } from '../../components/TextInput';
import { MAX_NAME } from '../../data/registration';
import type { CharacterId } from '../../three/types';
import { StepFrame } from './StepFrame';

interface Props {
  characterId: CharacterId;
  name: string;
  onChange: (name: string) => void;
  onBack: () => void;
  onNext: () => void;
  showError: boolean;
}

export function NameStep({ characterId, name, onChange, onBack, onNext, showError }: Props) {
  const valid = name.trim().length > 0;
  // Cada cambio en el campo (letra o borrado) hace reaccionar al personaje con una animación distinta.
  const [pulse, setPulse] = useState(0);

  return (
    <StepFrame
      title={
        <>
          ¿Cuál es tu
          <br />
          nombre?
        </>
      }
      valid={valid}
      error={showError && !valid ? 'Escribe tu nombre.' : ''}
      onBack={onBack}
      onNext={onNext}
    >
      <CharacterShowcase id={characterId} pulse={pulse} />
      <TextInput
        variant="lg"
        aria-label="Tu nombre"
        autoFocus
        maxLength={MAX_NAME}
        value={name}
        onChange={(e) => {
          onChange(e.target.value.slice(0, MAX_NAME));
          setPulse((n) => n + 1);
        }}
        aria-invalid={showError && !valid ? true : undefined}
        placeholder="Juan Pérez"
      />
    </StepFrame>
  );
}
