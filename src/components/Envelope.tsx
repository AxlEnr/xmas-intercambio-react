/** Sobre plano (sin sombras) que "entrega" el personaje. Al tocarlo se abre la carta. */
export function Envelope({ onOpen, delayMs = 0 }: { onOpen: () => void; delayMs?: number }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Abrir la carta"
      style={{ animationDelay: `${delayMs}ms` }}
      className="group relative block h-[150px] w-[220px] animate-rise cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <span className="absolute inset-0 bg-berry transition-transform duration-200 group-hover:-translate-y-1 group-active:translate-y-0.5 motion-reduce:transition-none" />
      <span className="absolute inset-0 bg-[#b01f2f] [clip-path:polygon(0_100%,50%_46%,100%_100%)]" />
      <span className="absolute inset-0 bg-[#c32233] [clip-path:polygon(0_0,100%_0,50%_58%)]" />
      <span className="absolute left-1/2 top-[52%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[1440px] bg-gold font-display text-2xl leading-none text-berry">
        ✦
      </span>
    </button>
  );
}
