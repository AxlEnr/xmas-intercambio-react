import { useEffect, useState, type ChangeEvent } from 'react';
import { MAX_PHOTOS } from '../data/registration';

/** Crea (y libera) las URLs temporales para previsualizar archivos. */
export function useObjectUrls(files: File[]) {
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const created = files.map((f) => URL.createObjectURL(f));
    setUrls(created);
    return () => created.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);
  return urls;
}

/** Miniaturas de fotos; con `onRemove` cada una muestra una "×". */
export function PhotoThumbs({ files, onRemove }: { files: File[]; onRemove?: (index: number) => void }) {
  const urls = useObjectUrls(files);
  if (files.length === 0) return null;
  return (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
      {files.map((f, i) => (
        <li key={`${f.name}-${f.lastModified}-${i}`} className="relative aspect-square bg-snow/15">
          {urls[i] && <img src={urls[i]} alt={f.name} className="size-full object-cover" />}
          {onRemove && (
            <button
              type="button"
              aria-label={`Quitar foto ${i + 1}`}
              onClick={() => onRemove(i)}
              className="absolute right-0.5 top-0.5 grid size-10 cursor-pointer place-items-center rounded-[1440px] bg-berry font-display text-lg leading-none text-snow focus-visible:outline-4 focus-visible:outline-snow"
            >
              <span aria-hidden="true">×</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

interface Props {
  photos: File[];
  onChange: (photos: File[]) => void;
  max?: number;
}

/** Selector de una o varias fotos con vista previa. */
export function PhotoPicker({ photos, onChange, max = MAX_PHOTOS }: Props) {
  const full = photos.length >= max;

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const images = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    onChange([...photos, ...images].slice(0, max));
    e.target.value = ''; // permite volver a elegir el mismo archivo
  };

  return (
    <div className="flex flex-col gap-3">
      <label
        className={`flex cursor-pointer items-center justify-center gap-2 bg-snow px-4 py-3 text-center font-display text-xl uppercase leading-none text-ink focus-within:outline-4 focus-within:outline-offset-4 focus-within:outline-gold ${
          full ? 'pointer-events-none opacity-40' : 'hover:bg-gold'
        }`}
      >
        <span aria-hidden="true">📷</span>
        {photos.length === 0 ? 'Subir foto(s)' : full ? `Máximo ${max} fotos` : 'Agregar más fotos'}
        <input type="file" accept="image/*" multiple disabled={full} onChange={pick} className="sr-only" />
      </label>
      <PhotoThumbs files={photos} onRemove={(i) => onChange(photos.filter((_, idx) => idx !== i))} />
    </div>
  );
}
