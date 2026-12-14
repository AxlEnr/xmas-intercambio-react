import { WELCOME_WORDS } from '../data/characters';

/** Barra inferior que arma la frase de bienvenida palabra por palabra. */
export function CaptionBar({ visible, words }: { visible: boolean; words: number }) {
  return (
    <div
      aria-live="polite"
      className={`fixed inset-x-0 bottom-0 z-50 bg-berry px-4 py-3 text-center font-display text-[clamp(22px,4.2vw,46px)] leading-none text-snow transition-transform duration-500 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      {WELCOME_WORDS.map((w, i) => (
        <span
          key={w}
          className={`mx-[.18em] inline-block transition duration-300 ${
            i < words ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          } ${i === WELCOME_WORDS.length - 1 ? 'text-gold' : ''}`}
        >
          {w}
        </span>
      ))}
    </div>
  );
}
