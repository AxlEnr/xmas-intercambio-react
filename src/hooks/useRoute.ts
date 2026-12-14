import { useSyncExternalStore } from 'react';

export type Route = '/' | '/registro' | '/intercambio' | '/resultado';

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getPath = () => window.location.hash.replace(/^#/, '');

/** Ruta actual a partir del hash (`#/registro`). Cualquier otro hash (`#invitados`, etc.) cuenta como inicio. */
export function useRoute(): Route {
  const path = useSyncExternalStore(subscribe, getPath, () => '');
  return path === '/registro' || path === '/intercambio' || path === '/resultado' ? path : '/';
}

export const navigate = (route: Route) => {
  window.location.hash = `#${route}`;
};
