import { SiteConfig } from '../data/models';
import { clarear, escurecer } from '../data/util';

export function fonteTitulos(site: SiteConfig): string {
  switch (site.fonteTitulos) {
    case 'moderna':
      return "'Poppins', sans-serif";
    case 'leve':
      return "'Inter', sans-serif";
    default:
      return "'Crimson Text', Georgia, serif";
  }
}

/** Variáveis CSS do blog, montadas a partir do que a psicóloga escolheu em "Meu site". */
export function temaBlog(site: SiteConfig): string {
  const c = site.corPrincipal;
  const peso = site.fonteTitulos === 'leve' ? 300 : site.fonteTitulos === 'moderna' ? 600 : 700;
  return [
    `--c: ${c}`,
    `--c-dark: ${escurecer(c, 0.28)}`,
    `--c-soft: ${clarear(c, 0.9)}`,
    `--c-mid: ${clarear(c, 0.55)}`,
    `--font-title: ${fonteTitulos(site)}`,
    `--title-weight: ${peso}`,
  ].join('; ');
}
