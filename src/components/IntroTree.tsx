import { useEffect, useRef, useState } from 'react';

interface Stop {
  x: number;
  y: number;
  fill?: string;
}

const STAR = { x: 200, y: 44 };
const ORNAMENTS: Stop[] = [
  { x: 178, y: 150, fill: '#ffd23f' },
  { x: 226, y: 172, fill: '#d62839' },
  { x: 150, y: 226, fill: '#ffffff' },
  { x: 214, y: 246, fill: '#ffd23f' },
  { x: 258, y: 280, fill: '#a9dcf7' },
  { x: 142, y: 288, fill: '#d62839' },
  { x: 176, y: 336, fill: '#ffffff' },
  { x: 238, y: 352, fill: '#ffd23f' },
  { x: 140, y: 398, fill: '#a9dcf7' },
  { x: 204, y: 408, fill: '#d62839' },
  { x: 266, y: 418, fill: '#ffffff' },
];
const STOPS: Stop[] = [STAR, ...ORNAMENTS];
const STEP_MS = 400;
const UNLIT = '#07391f';

function starPoints(cx: number, cy: number, R: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    return `${cx + Math.cos(a) * rad},${cy + Math.sin(a) * rad}`;
  }).join(' ');
}

interface Props {
  /** Se llama cuando la chispa terminó de encender todo el árbol. */
  onDone: () => void;
  revealing: boolean;
}

/** Árbol plano que se enciende adorno por adorno siguiendo una chispa; luego un círculo descubre la página. */
export function IntroTree({ onDone, revealing }: Props) {
  const [step, setStep] = useState(-1);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    setStep(-1);
    let i = -1;
    let end: number | undefined;
    const id = window.setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= STOPS.length) {
        window.clearInterval(id);
        end = window.setTimeout(() => done.current(), 1300);
      }
    }, STEP_MS);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(end);
    };
  }, []);

  const spark = STOPS[Math.min(Math.max(step, 0), STOPS.length - 1)];
  const finished = step >= STOPS.length;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-berry transition-[clip-path] duration-1000 ease-in-out"
      style={{ clipPath: revealing ? 'circle(0% at 50% 100%)' : 'circle(150% at 50% 100%)' }}
    >
      <p
        className={`m-0 mb-2 font-display text-[clamp(40px,9vw,96px)] leading-[.8] text-snow transition duration-500 ${
          finished ? 'translate-y-0 -rotate-3 opacity-100' : 'translate-y-4 -rotate-3 opacity-0'
        }`}
      >
        ¡Bienvenidos!
      </p>

      <svg viewBox="0 0 400 500" className="relative z-[1] h-[min(66svh,560px)] w-auto">
        <rect x="178" y="430" width="44" height="50" fill="#8a5a2b" />
        <polygon points="200,60 275,190 125,190" fill="#138a4f" />
        <polygon points="200,130 305,300 95,300" fill="#0f7a45" />
        <polygon points="200,210 340,432 60,432" fill="#0c6a3a" />
        <polygon
          points={starPoints(STAR.x, STAR.y, 26, 11)}
          fill={step >= 0 ? '#ffd23f' : UNLIT}
          className={`transition-colors duration-200 [transform-box:fill-box] origin-center ${step === 0 ? 'animate-pop' : ''}`}
        />
        {ORNAMENTS.map((o, i) => {
          const lit = step >= i + 1;
          return (
            <circle
              key={i}
              cx={o.x}
              cy={o.y}
              r="12"
              fill={lit ? o.fill : UNLIT}
              className={`transition-colors duration-200 [transform-box:fill-box] origin-center ${step === i + 1 ? 'animate-pop' : ''}`}
            />
          );
        })}
        {/* chispa */}
        <g
          style={{
            transform: `translate(${spark.x}px, ${spark.y}px)`,
            transition: `transform ${STEP_MS}ms ease-in-out, opacity 300ms`,
            opacity: step >= 0 && !finished ? 1 : 0,
          }}
        >
          <circle r="9" fill="#ffffff" stroke="#ffd23f" strokeWidth="4" />
        </g>
      </svg>

      {/* colina de nieve: el círculo gigante del sistema de diseño */}
      <div className="absolute bottom-0 left-1/2 aspect-square w-[max(140vw,900px)] -translate-x-1/2 translate-y-[86%] rounded-[1440px] bg-snow" />
    </div>
  );
}
