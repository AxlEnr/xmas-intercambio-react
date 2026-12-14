import type { FormEvent, ReactNode } from 'react';
import { ArrowButton } from '../../components/ArrowButton';

interface Props {
  title: ReactNode;
  subtitle?: string;
  children: ReactNode;
  error?: string;
  /** Si existe, se muestra la flecha para volver al paso anterior. */
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  /** Atenúa la flecha mientras el paso no sea válido (no se deshabilita, para que Enter muestre el error). */
  valid: boolean;
  /** Contenido ancho (p. ej. la cuadrícula de personajes). */
  wide?: boolean;
}

/** Marco común de cada paso: título girado, contenido, error y flechas atrás/siguiente. */
export function StepFrame({
  title,
  subtitle,
  children,
  error,
  onBack,
  onNext,
  nextLabel = 'Siguiente paso',
  valid,
  wide = false,
}: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className={`relative z-10 m-auto flex w-full ${wide ? 'max-w-5xl' : 'max-w-xl'} animate-pop-in flex-col items-center gap-7`}
    >
      <div className="text-center">
        <h1 className="m-0 -rotate-2 font-display text-[clamp(32px,6vw,64px)] font-normal uppercase leading-[.85]">
          {title}
        </h1>
        {subtitle && <p className="m-0 mt-4 text-sm uppercase text-snow/80">{subtitle}</p>}
      </div>

      {children}

      <p role="alert" className="m-0 min-h-5 text-center text-sm uppercase text-gold">
        {error}
      </p>

      <div className="flex items-center gap-6">
        {onBack && <ArrowButton direction="back" label="Volver al paso anterior" onClick={onBack} />}
        <ArrowButton type="submit" label={nextLabel} className={valid ? '' : 'opacity-60'} />
      </div>
    </form>
  );
}
