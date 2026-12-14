import { useState } from 'react';
import { createPortal } from 'react-dom';
import { buildCardImage } from '../data/cardImage';
import type { Participant } from '../data/contract';
import { fetchImage, saveImage, slug } from '../data/saveImage';

/** La carta: nombre de la persona que te tocó, sus colores y sus gustos (texto y fotos). */
export function Letter({ target, onClose }: { target: Participant; onClose: () => void }) {
  const texts = target.tastes.flatMap((t) => (t.kind === 'text' ? [t.text] : []));
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState('');

  const run = async (key: string, job: () => Promise<unknown>) => {
    setBusy(key);
    setProblem('');
    try {
      await job();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setBusy(null);
    }
  };
  const saveCard = () =>
    run('card', async () => saveImage(await buildCardImage(target), `carta-${slug(target.name)}.png`));
  const savePhoto = (url: string, i: number) =>
    run(`p${i}`, async () => {
      const blob = await fetchImage(url);
      await saveImage(blob, `${slug(target.name)}-foto-${i + 1}.${blob.type.includes('png') ? 'png' : 'jpg'}`);
    });
  const photos = target.tastes.flatMap((t) => (t.kind === 'photo' ? t.photos : []));

  // Portal al body: queda por encima del canvas de Three.js (z-20) sin quedar atrapada en otra sección.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tu carta"
      className="fixed inset-0 z-[80] overflow-y-auto bg-black/70 px-4 py-6"
    >
      <article className="relative text-center mx-auto max-w-md animate-pop-in bg-snow p-6 text-ink">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar la carta"
          className="absolute right-3 top-3 grid size-10 cursor-pointer place-items-center rounded-[1440px] bg-berry font-display text-2xl leading-none text-snow focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span aria-hidden="true">×</span>
        </button>

        <p className="m-0 text-xs uppercase text-berry">✉ Carta de Navidad</p>
        <h2 className="m-0 mt-3 text-sm font-normal uppercase">Te tocó regalarle a</h2>
        <p className="m-0 -rotate-2 break-words font-display text-[clamp(40px,12vw,64px)] uppercase leading-[.9] text-berry">
          {target.name}
        </p>

        <h3 className="m-0 mt-6 text-xs font-normal uppercase text-ink/70">Sus colores favoritos</h3>
        <ul className="m-0 mt-2 flex list-none flex-wrap justify-center gap-2 p-0">
          {target.colors.map((c, i) => (
            <li key={`${c}-${i}`} className="bg-gold px-3 py-1 font-display text-xl leading-tight">
              {c}
            </li>
          ))}
        </ul>

        <h3 className="m-0 mt-6 text-xs font-normal uppercase text-ink/70">Lo que le gusta</h3>
        {texts.length > 0 && (
          <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
            {texts.map((t, i) => (
              <li key={`${t}-${i}`} className="font-display text-2xl leading-tight">
                · {t}
              </li>
            ))}
          </ul>
        )}
        {photos.length > 0 && (
          <ul className="m-0 mt-3 flex list-none flex-col gap-4 p-0">
            {photos.map((src, i) => (
              <li key={i} className="flex flex-col gap-2">
                <img
                  src={src}
                  alt={`Foto ${i + 1} de lo que le gusta a ${target.name}`}
                  loading="lazy"
                  className="max-h-[70svh] w-full bg-ink/10 object-contain"
                />
                <button
                  type="button"
                  onClick={() => void savePhoto(src, i)}
                  disabled={busy !== null}
                  className="min-h-11 cursor-pointer self-center px-3 text-xs uppercase text-berry underline underline-offset-4 disabled:opacity-50"
                >
                  {busy === `p${i}` ? 'Guardando…' : `↓ Descargar foto ${i + 1}`}
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={() => void saveCard()}
          disabled={busy !== null}
          className="mt-6 min-h-12 w-full cursor-pointer bg-berry px-5 py-3 font-display text-xl uppercase leading-none text-snow hover:bg-pine disabled:opacity-60"
        >
          {busy === 'card' ? 'Preparando imagen…' : '↓ Guardar mi carta como imagen'}
        </button>
        {problem && (
          <p role="alert" className="m-0 mt-3 bg-berry px-3 py-2 text-sm text-snow">
            {problem}
          </p>
        )}

        <p className="m-0 mt-6 text-center text-xs uppercase text-ink/60">Es un secreto: ¡no se lo digas! 🤫</p>
      </article>
    </div>,
    document.body,
  );
}
