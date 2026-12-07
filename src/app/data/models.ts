export type FonteTitulos = 'serifada' | 'moderna' | 'leve';
export type ModeloBlog = 'sereno' | 'aurora';
export type Regime = 'PF' | 'PJ';
export type Formato = 'Online' | 'Presencial';

export interface Post {
  id: string;
  titulo: string;
  resumo: string;
  texto: string;
  data: string; // YYYY-MM-DD
  minutos: number;
}

export interface SiteConfig {
  slug: string;
  nome: string;
  crp: string;
  cidade: string;
  fraseLinha1: string;
  fraseLinha2: string;
  sobre: string;
  abordagemTitulo: string;
  abordagemTexto: string;
  especialidades: string[];
  corPrincipal: string;
  fonteTitulos: FonteTitulos;
  modelo: ModeloBlog;
  foto: string;
  valorSessao: number;
  valorPacote: number;
  duracao: number;
  publicado: boolean;
  posts: Post[];
}

export interface Nota {
  id: string;
  data: string; // ISO
  texto: string;
  temas: string[];
}

export interface Paciente {
  id: string;
  nome: string;
  desde: string; // YYYY-MM-DD
  notas: Nota[];
}

export interface Sessao {
  id: string;
  pacienteId: string;
  data: string; // YYYY-MM-DD
  hora: string; // HH:mm
  formato: Formato;
  valor: number;
  pago: boolean;
  status: 'agendada' | 'realizada' | 'cancelada';
}

export interface Recibo {
  id: string;
  sessaoId: string;
  pacienteId: string;
  tipo: 'Receita Saúde' | 'NFS-e';
  valor: number;
  data: string; // YYYY-MM-DD
  status: 'pendente' | 'transmitido';
}

export interface DemoState {
  versao: number;
  regime: Regime;
  site: SiteConfig;
  pacientes: Paciente[];
  sessoes: Sessao[];
  recibos: Recibo[];
}
