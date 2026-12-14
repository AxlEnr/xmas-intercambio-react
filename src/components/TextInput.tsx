import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  variant?: 'lg' | 'md';
}

const base =
  'rounded-none border-0 bg-snow text-center font-display leading-none text-ink outline-none placeholder:text-ink/30 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-gold';
const variants = {
  lg: 'w-[min(88vw,620px)] px-4 py-3 text-[clamp(32px,7vw,64px)]',
  md: 'w-full px-4 py-3 text-2xl',
};

/** Campo de texto plano del sistema de diseño (sin borde ni sombra). */
export function TextInput({ variant = 'md', className = '', ...rest }: Props) {
  return <input type="text" autoComplete="off" className={`${base} ${variants[variant]} ${className}`} {...rest} />;
}
