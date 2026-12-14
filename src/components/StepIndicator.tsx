interface Props {
  /** Nombre de cada paso, en orden. */
  steps: readonly string[];
  /** Índice (desde 0) del paso actual. */
  current: number;
  className?: string;
}

/** Indicador de pasos: un punto por paso (dorado hasta el actual) con su nombre. Reutilizable en cualquier formulario por pasos. */
export function StepIndicator({ steps, current, className = '' }: Props) {
  return (
    <ol aria-label="Pasos del registro" className={`m-0 flex list-none gap-3 p-0 ${className}`}>
      {steps.map((label, i) => (
        <li
          key={label}
          aria-current={i === current ? 'step' : undefined}
          className="flex items-center gap-2 text-xs uppercase"
        >
          <span
            className={`size-3 rounded-[1440px] transition-colors duration-300 ${i <= current ? 'bg-gold' : 'bg-snow/30'}`}
          />
          <span className={i === current ? 'text-snow' : 'text-snow/50'}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
