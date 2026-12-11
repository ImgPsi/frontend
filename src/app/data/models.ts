export type FonteTitulos = 'serifada' | 'moderna' | 'leve';
export type ModeloBlog = 'sereno' | 'aurora';
export type Regime = 'PF' | 'PJ';
export type Formato = 'Online' | 'Presencial';
export type Modalidade = 'online' | 'presencial' | 'ambos';

export interface Post {
  id: string;
  titulo: string;
  resumo: string;
  texto: string;
  data: string; // YYYY-MM-DD
  minutos: number;
  imagens: string[]; // data URLs (MVP) — depois, URLs do storage
}

/** Como a psicóloga se apresenta no blog (aba "Meu site"). */
export interface SiteConfig {
  slug: string;
  nomeExibicao: string;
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
  publicado: boolean;
  posts: Post[];
}

/** Dados pessoais e profissionais (aba "Configurações"). */
export interface Perfil {
  nomeCompleto: string;
  email: string;
  senha: string; // MVP: só no navegador. Nunca use uma senha real na demonstração.
  cpf: string;
  telefone: string;
  crp: string;
  cnpj: string;
  cep: string;
  endereco: string;
  foto: string;
}

/** Como e quando atende (aba "Configurações"). */
export interface Atendimento {
  modalidade: Modalidade;
  duracao: number;
  valorSessao: number;
  valorPacote: number;
  /** Horários disponíveis por dia da semana: índice 0 = domingo … 6 = sábado. */
  horarios: string[][];
}

export interface Nota {
  id: string;
  data: string; // ISO
  texto: string;
  temas: string[];
  sessaoId?: string;
}

export interface Paciente {
  id: string;
  nome: string;
  cpf: string;
  nascimento: string; // YYYY-MM-DD
  telefone: string;
  email: string;
  responsavelNome?: string;
  responsavelCpf?: string;
  desde: string; // YYYY-MM-DD
  notas: Nota[];
  /** Senha de acesso do paciente (MVP, só no navegador). */
  senha?: string;
  /** Código do link de convite enviado pela psicóloga. */
  convite?: string;
  ativo: boolean;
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
  motivoCancelamento?: string;
}

export interface Recibo {
  id: string;
  numero: number;
  sessaoId: string;
  pacienteId: string;
  tipo: 'Receita Saúde' | 'NFS-e';
  valor: number;
  data: string; // YYYY-MM-DD
  status: 'pendente' | 'transmitido';
}

export interface Psicologa {
  id: string;
  perfil: Perfil;
  atendimento: Atendimento;
  site: SiteConfig;
  regime: Regime;
  pacientes: Paciente[];
  sessoes: Sessao[];
  recibos: Recibo[];
}

export type Login =
  | { tipo: 'psicologa'; psiId: string }
  | { tipo: 'paciente'; psiId: string; pacienteId: string };

/**
 * A partir da Fase 1, "quem está logado" vem do token JWT (ver
 * `data/token-storage.ts`), não mais deste estado — por isso não há mais
 * campo `login` aqui. O resto (site, agenda, pacientes…) continua
 * simulado neste estado até as fases seguintes.
 */
export interface DemoState {
  versao: number;
  psicologas: Psicologa[];
}
