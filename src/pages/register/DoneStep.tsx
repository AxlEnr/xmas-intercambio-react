import { ArrowButton } from '../../components/ArrowButton';
import { CharacterShowcase } from '../../components/CharacterShowcase';
import { PhotoThumbs } from '../../components/PhotoPicker';
import { nameFor } from '../../data/characters';
import type { ColorEntry, TasteEntry } from '../../data/registration';
import type { CharacterId } from '../../three/types';

interface Props {
  characterId: CharacterId;
  name: string;
  colors: ColorEntry[];
  tastes: TasteEntry[];
  saving: boolean;
  error: string;
  onBack: () => void;
  onFinish: () => void;
}

/** Verificación final de lo capturado; "Pasar al intercambio" registra al participante. */
export function DoneStep({ characterId, name, colors, tastes, saving, error, onBack, onFinish }: Props) {
  const colorList = colors.map((c) => c.value.trim()).filter(Boolean);
  return (
    <section className="relative z-10 m-auto flex w-full max-w-xl animate-pop-in flex-col items-center gap-6 text-center">
      <h1 className="m-0 -rotate-2 font-display text-[clamp(32px,6vw,64px)] font-normal uppercase leading-[.85]">
        Revisa tus datos,
        <br />
        <span className="text-gold">{name.trim()}</span>
      </h1>

      <CharacterShowcase id={characterId} className="w-[min(50vw,200px)]" />

      <dl className="m-0 flex w-full flex-col gap-5 text-left">
        <div>
          <dt className="text-xs uppercase text-gold">Personaje</dt>
          <dd className="m-0 mt-1 font-display text-2xl">{nameFor(characterId)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-gold">Colores</dt>
          <dd className="m-0 mt-1 font-display text-2xl">{colorList.join(' · ')}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-gold">Gustos</dt>
          <dd className="m-0 mt-1 flex flex-col gap-3">
            {tastes
              .filter((t) => t.mode === 'text' && t.text.trim())
              .map((t) => (
                <span key={t.id} className="font-display text-2xl">
                  {t.text.trim()}
                </span>
              ))}
            {tastes
              .filter((t) => t.mode === 'photo' && t.photos.length > 0)
              .map((t) => (
                <PhotoThumbs key={t.id} files={t.photos} />
              ))}
          </dd>
        </div>
      </dl>

      <p role="alert" className="m-0 min-h-5 text-sm uppercase text-gold">
        {error}
      </p>

      <div className="flex items-center gap-6">
        <ArrowButton direction="back" label="Volver al paso anterior" onClick={onBack} disabled={saving} />
        <button
          type="button"
          onClick={onFinish}
          disabled={saving}
          className="cursor-pointer bg-berry px-8 py-4 font-display text-2xl uppercase leading-none text-snow transition duration-200 hover:bg-gold hover:text-ink focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-snow disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
        >
          {saving ? 'Guardando…' : 'Pasar al intercambio →'}
        </button>
      </div>
    </section>
  );
}
