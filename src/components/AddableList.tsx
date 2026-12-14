import type { ReactNode } from 'react';

interface Props<T extends { id: string }> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  onAdd: () => void;
  onRemove: (id: string) => void;
  /** Texto del botón "+" (también es su etiqueta accesible). */
  addLabel: string;
  removeLabel: string;
  max?: number;
}

/**
 * Lista con una fila por defecto y un botón "+" para agregar otra. Las filas extra se pueden quitar con "×".
 * Reutilizable: cada paso decide cómo se dibuja su fila con `renderItem`.
 */
export function AddableList<T extends { id: string }>({
  items,
  renderItem,
  onAdd,
  onRemove,
  addLabel,
  removeLabel,
  max = 8,
}: Props<T>) {
  const full = items.length >= max;
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <ul className="m-0 flex w-full list-none flex-col gap-4 p-0">
        {items.map((item, i) => (
          <li key={item.id} className="flex animate-pop-in items-start gap-3">
            <div className="min-w-0 flex-1">{renderItem(item, i)}</div>
            {items.length > 1 && (
              <button
                type="button"
                aria-label={`${removeLabel} ${i + 1}`}
                onClick={() => onRemove(item.id)}
                className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-[1440px] bg-snow/15 font-display text-2xl leading-none text-snow transition duration-200 hover:bg-berry focus-visible:bg-berry focus-visible:outline-4 focus-visible:outline-snow motion-reduce:transition-none"
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onAdd}
        disabled={full}
        className="group flex cursor-pointer items-center gap-3 text-sm uppercase text-snow disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span
          aria-hidden="true"
          className="grid size-14 place-items-center rounded-[1440px] bg-gold font-display text-4xl leading-none text-ink transition duration-200 group-hover:bg-snow group-focus-visible:bg-snow group-focus-visible:outline-4 group-focus-visible:outline-offset-4 group-focus-visible:outline-snow group-disabled:group-hover:bg-gold motion-reduce:transition-none"
        >
          +
        </span>
        {full ? `Máximo ${max}` : addLabel}
      </button>
    </div>
  );
}
