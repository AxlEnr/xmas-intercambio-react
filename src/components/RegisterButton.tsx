import { REGISTER_URL } from '../data/event';
import { navigate } from '../hooks/useRoute';
import { useExchange } from '../hooks/useExchange';
import { useMe } from '../hooks/useMe';
import { useSnowLoader } from './SnowLoaderProvider';

/**
 * Botón plano al estilo del sistema (sin sombra ni radio): bloque rojo con letrero girado.
 * Al pulsarlo cae la nevada y, cuando cubre la pantalla, se abre el registro.
 */
export function RegisterButton() {
  const { runWithSnow } = useSnowLoader();
  // Con el intercambio en curso ya no se puede registrar nadie: el botón lleva al resultado.
  const started = useExchange().state?.status === 'started';
  const { me, home } = useMe();
  const target = me ? home : started ? '/resultado' : '/registro';

  return (
    <div className="flex justify-center px-4 pb-[60px] pt-2">
      <a
        href={me ? `#${home}` : started ? '#/resultado' : REGISTER_URL}
        onClick={(e) => {
          // Clic normal → nevada; con Ctrl/Cmd/botón central se deja el comportamiento del navegador.
          if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          runWithSnow(() => navigate(target));
        }}
        className="group inline-flex -rotate-2 items-center gap-3 bg-berry px-10 py-4 font-display text-[clamp(22px,4vw,32px)] uppercase leading-none text-snow no-underline transition duration-200 hover:rotate-0 hover:bg-pine focus-visible:rotate-0 focus-visible:bg-pine focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ink active:translate-y-0.5 motion-reduce:transition-none"
      >
        {me ? (started ? 'Ver mi resultado' : `Hola, ${me.name}`) : started ? 'Ver mi resultado' : 'Registrarme'}
        <span aria-hidden="true" className="text-gold transition-transform duration-200 group-hover:translate-x-1.5">
          →
        </span>
      </a>
    </div>
  );
}
