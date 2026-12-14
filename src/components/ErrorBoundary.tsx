import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/** Si algo falla al dibujar, muestra el error en pantalla (para poder enviarlo en captura) en vez de dejarla en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error de la aplicación:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <main className="grid min-h-svh place-items-center bg-pine px-4 py-10 text-center text-snow">
        <div className="flex max-w-md flex-col items-center gap-5">
          <h1 className="m-0 font-display text-4xl font-normal uppercase leading-none">Algo salió mal</h1>
          <p className="m-0 text-sm">
            Toca el botón para volver a intentar. Si se repite, mándale una captura de esto a quien organiza.
          </p>
          <button
            type="button"
            onClick={() => {
              window.location.hash = '#/';
              window.location.reload();
            }}
            className="min-h-12 cursor-pointer bg-gold px-6 py-3 font-display text-xl uppercase leading-none text-ink"
          >
            Volver a empezar
          </button>
          <pre className="m-0 max-h-60 w-full overflow-auto whitespace-pre-wrap break-words bg-ink/60 p-3 text-left text-xs">
            {`${error.name}: ${error.message}\n${(error.stack ?? '').split('\n').slice(0, 6).join('\n')}`}
          </pre>
        </div>
      </main>
    );
  }
}
