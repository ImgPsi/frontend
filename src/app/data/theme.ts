import { clarear, escurecer } from './util';

const PADRAO = '#7c3aed';

/** Aplica a cor escolhida pela psicóloga em "Meu site" também nas telas do app. */
export function aplicarTemaApp(cor: string): void {
  const padrao = cor.toLowerCase() === PADRAO;
  const vars: Record<string, string> = {
    '--primary': cor,
    '--primary-hover': padrao ? '#5B21B6' : escurecer(cor, 0.27),
    '--hilite': padrao ? '#A78BFA' : clarear(cor, 0.4),
    '--link': padrao ? '#6D28D9' : escurecer(cor, 0.12),
    '--hilite-t': padrao ? '#F3EFFE' : clarear(cor, 0.92),
    '--page-bg': padrao ? '#EDE7F8' : clarear(cor, 0.86),
  };
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', cor);
}
