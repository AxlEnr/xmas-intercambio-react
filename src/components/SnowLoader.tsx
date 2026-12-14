import { useEffect, useRef, useState } from 'react';

interface Props {
  active: boolean;
  /** Milisegundos hasta que la nieve cubre toda la pantalla. */
  duration?: number;
  /** La pantalla ya está cubierta: es el momento de cambiar de página. */
  onFilled: () => void;
  /** El loader terminó de desvanecerse. */
  onDone: () => void;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
}

const FADE_MS = 700;
const HOLD_MS = 350;
const CALM_MS = 600;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Nieve que cae y se acumula desde abajo hasta tapar toda la pantalla. Reutilizable en cualquier transición. */
export function SnowLoader({ active, duration = 3200, onFilled, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fading, setFading] = useState(false);
  const [calm, setCalm] = useState(false);
  const [covered, setCovered] = useState(false);
  const filledRef = useRef(onFilled);
  const doneRef = useRef(onDone);
  filledRef.current = onFilled;
  doneRef.current = onDone;

  useEffect(() => {
    if (!active) return undefined;
    setFading(false);

    // Con "reducir movimiento" no cae nieve: un velo blanco aparece y se desvanece (sin movimiento).
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const calmTimers: number[] = [];
      setCalm(true);
      setCovered(false);
      calmTimers.push(window.setTimeout(() => setCovered(true), 30));
      calmTimers.push(window.setTimeout(() => filledRef.current(), CALM_MS + 30));
      calmTimers.push(window.setTimeout(() => setFading(true), CALM_MS + 30 + HOLD_MS));
      calmTimers.push(
        window.setTimeout(
          () => {
            setCalm(false);
            doneRef.current();
          },
          CALM_MS + 30 + HOLD_MS + FADE_MS,
        ),
      );
      return () => calmTimers.forEach(window.clearTimeout);
    }
    setCalm(false);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      filledRef.current();
      doneRef.current();
      return undefined;
    }

    let W = 0;
    let H = 0;
    let flakes: Flake[] = [];
    const spawn = (anywhere: boolean): Flake => ({
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10 - Math.random() * 40,
      r: 2 + Math.random() * 5,
      vy: 60 + Math.random() * 140,
      sway: 10 + Math.random() * 30,
      phase: Math.random() * 6.28,
    });
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.min(260, Math.max(90, Math.round(W / 6))) }, () => spawn(true));
    };
    resize();
    window.addEventListener('resize', resize);

    const amp = 16;
    const start = performance.now();
    let last = start;
    let raf = 0;
    let filled = false;
    const timers: number[] = [];

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / duration;
      const p = Math.min(1, t);
      // los primeros instantes solo cae nieve; luego el montón sube
      const level = smooth(Math.max(0, (p - 0.12) / 0.88));
      const top = H + amp - level * (H + 3 * amp);
      const surface = (x: number) =>
        top + Math.sin(x * 0.012 + now / 500) * amp * 0.6 + Math.sin(x * 0.031) * amp * 0.4;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      for (const f of flakes) {
        f.y += f.vy * dt;
        const x = f.x + Math.sin(now / 700 + f.phase) * f.sway;
        if (f.y > surface(x)) Object.assign(f, spawn(false));
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, H + 2);
      for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, surface(x));
      ctx.lineTo(W, H + 2);
      ctx.closePath();
      ctx.fill();

      if (p >= 1) {
        filled = true;
        filledRef.current();
        timers.push(
          window.setTimeout(() => {
            setFading(true);
            timers.push(window.setTimeout(() => doneRef.current(), FADE_MS));
          }, HOLD_MS),
        );
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
      timers.forEach(window.clearTimeout);
      // Si se cancela a medias (p. ej. StrictMode) no se deja la pantalla bloqueada.
      if (filled) doneRef.current();
    };
  }, [active, duration]);

  if (!active) return null;
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="fixed inset-0 z-[90] transition-opacity ease-out"
      style={{ opacity: fading ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
    >
      {calm ? (
        <div className="size-full bg-snow transition-opacity duration-500" style={{ opacity: covered ? 1 : 0 }} />
      ) : (
        <canvas ref={canvasRef} className="block size-full" />
      )}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
