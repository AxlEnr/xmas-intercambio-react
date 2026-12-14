import type { ButtonHTMLAttributes } from 'react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  direction?: 'next' | 'back';
  /** Texto accesible (el botón solo muestra la flecha). */
  label: string;
}

/** Flecha circular de los formularios por pasos. Plana: sin sombra; cambia a oro al pasar el cursor o enfocar. */
export function ArrowButton({ direction = 'next', label, className = '', type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`grid size-20 shrink-0 cursor-pointer place-items-center rounded-[1440px] bg-berry font-display text-5xl leading-none text-snow transition duration-200 hover:bg-gold hover:text-ink focus-visible:bg-gold focus-visible:text-ink focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-snow active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-berry disabled:hover:text-snow motion-reduce:transition-none ${className}`}
      {...rest}
    >
      <span aria-hidden="true">{direction === 'next' ? '→' : '←'}</span>
    </button>
  );
}
