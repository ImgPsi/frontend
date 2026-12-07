const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(v: number): string {
  return brl.format(v);
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

/** Data local (sem fuso) no formato YYYY-MM-DD. */
export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function today(): Date {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

export function todayIso(): string {
  return isoDate(today());
}

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function mesAno(d: Date): string {
  return `${cap(MESES[d.getMonth()])} ${d.getFullYear()}`;
}

/** "Quinta, 10 de dezembro" */
export function dataLonga(iso: string): string {
  const d = parseDate(iso);
  return `${cap(DIAS[d.getDay()])}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** "Qui, 10 dez" */
export function dataCurta(iso: string): string {
  const d = parseDate(iso);
  return `${DIAS_CURTOS[d.getDay()]}, ${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
}

/** "10 dez" */
export function diaMes(iso: string): string {
  const d = parseDate(iso);
  return `${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
}

export function diasAte(iso: string): number {
  const diff = parseDate(iso).getTime() - today().getTime();
  return Math.round(diff / 86400000);
}

export function quandoTexto(iso: string): string {
  const n = diasAte(iso);
  if (n === 0) return 'hoje';
  if (n === 1) return 'amanhã';
  if (n > 1) return `em ${n} dias`;
  return 'já passou';
}

export function somarMinutos(hora: string, minutos: number): string {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  const a = partes[0]?.charAt(0) ?? '';
  const b = partes.length > 1 ? partes[partes.length - 1].charAt(0) : '';
  return (a + b).toUpperCase();
}

/** Escurece uma cor hex (para o hover das cores escolhidas no blog). */
export function escurecer(hex: string, fator = 0.25): string {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = (i: number) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - fator));
  return '#' + [0, 2, 4].map((i) => n(i).toString(16).padStart(2, '0')).join('');
}

/** Versão bem clara de uma cor hex (fundos suaves). */
export function clarear(hex: string, t = 0.88): string {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const n = (i: number) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t) + 255 * t);
  return '#' + [0, 2, 4].map((i) => n(i).toString(16).padStart(2, '0')).join('');
}
