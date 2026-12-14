import { useSnowLoader } from './SnowLoaderProvider';
import { navigate } from '../hooks/useRoute';

const LINES: { text: string; className: string }[] = [
  { text: 'Intercambio', className: '-rotate-6' },
  { text: 'navideño', className: '-rotate-2' },
  { text: 'familiar', className: 'rotate-2' },
  { text: '2026', className: 'rotate-6 text-gold' },
];

function Cloud({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`absolute h-12 w-36 ${className}`}>
      <div className="absolute bottom-0 left-0 size-9 rounded-full bg-snow" />
      <div className="absolute bottom-0 left-6 size-12 rounded-full bg-snow" />
      <div className="absolute bottom-0 left-[60px] size-10 rounded-full bg-snow" />
      <div className="absolute bottom-0 left-4 h-6 w-24 rounded-full bg-snow" />
    </div>
  );
}

export function Hero({ onReplay }: { onReplay: () => void }) {
  const { runWithSnow } = useSnowLoader();
  const link =
    "relative px-5 py-2.5 text-sm uppercase text-snow after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-5 after:-translate-x-1/2 after:bg-snow after:opacity-0 after:content-[''] hover:after:opacity-100 focus-visible:after:opacity-100";

  return (
    <section id="inicio" className="relative flex min-h-svh flex-col overflow-hidden bg-pine">
      <nav className="relative z-10 flex justify-center font-sans">
        <a href="#inicio" className={link}>
          Inicio
        </a>
        <a href="#invitados" className={link}>
          Invitados
        </a>
        <button
          type="button"
          onClick={() => runWithSnow(() => navigate('/intercambio'))}
          className={`${link} cursor-pointer`}
        >
          Participantes
        </button>
        <button type="button" onClick={onReplay} className={`${link} cursor-pointer`}>
          Bienvenida
        </button>
      </nav>

      <Cloud className="left-[5%] top-[16%]" />
      <Cloud className="right-[7%] top-[26%] scale-75" />
      <span aria-hidden="true" className="absolute left-[22%] top-[34%] font-display text-4xl text-gold">
        ✦
      </span>
      <span aria-hidden="true" className="absolute right-[24%] top-[14%] font-display text-2xl text-gold">
        ✦
      </span>

      <p className="relative z-10 mt-[7svh] text-center font-display text-xl text-snow">
        Baja a conocer a los invitados <span className="text-gold">↓</span>
      </p>

      {/* La esfera: círculo plano que sube desde el borde inferior */}
      <div className="absolute bottom-0 left-1/2 aspect-square w-[clamp(720px,100vw,1200px)] -translate-x-1/2 translate-y-[56%] rounded-[1440px] bg-berry" />

      <h1 className="absolute inset-x-0 bottom-[13svh] z-10 m-0 text-center font-display text-[clamp(44px,9.5vw,118px)] font-normal uppercase leading-[.72] text-snow">
        {LINES.map((l) => (
          <span key={l.text} className={`block ${l.className}`}>
            <span className={`inline-block ${l.className.includes('text-gold') ? 'text-gold' : ''}`}>{l.text}</span>
          </span>
        ))}
      </h1>
    </section>
  );
}
