import { Injectable, computed, effect, signal } from '@angular/core';
import {
  Atendimento,
  DemoState,
  Formato,
  Login,
  Paciente,
  Perfil,
  Post,
  Psicologa,
  Regime,
  Sessao,
  SiteConfig,
} from './models';
import { addDays, isoDate, parseDate, slugify, today, todayIso, token, uid } from './util';

/**
 * Estado da demonstração (MVP sem backend).
 * Tudo fica em memória e é salvo no localStorage do navegador.
 * Quando o backend Django existir, este serviço passa a chamar a API — as telas não mudam.
 */

const STORAGE_KEY = 'imgpsi-demo';
const VERSAO = 2;

export const HORARIOS_PADRAO = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
export const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function horariosPadrao(): string[][] {
  return [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 || d === 6 ? [] : [...HORARIOS_PADRAO]));
}

function proximoDiaUtil(base: Date, minimoDias: number): Date {
  let d = addDays(base, minimoDias);
  while (d.getDay() === 0 || d.getDay() === 6) d = addDays(d, 1);
  return d;
}

function diaUtilAnterior(base: Date, diasAtras: number): Date {
  let d = addDays(base, -diasAtras);
  while (d.getDay() === 0 || d.getDay() === 6) d = addDays(d, -1);
  return d;
}

// ---------------------------------------------------------------------------
// Dados de exemplo
// ---------------------------------------------------------------------------
function isabela(): Psicologa {
  const hoje = today();
  const hojeIso = isoDate(hoje);
  const passado1 = isoDate(diaUtilAnterior(hoje, 14));
  const passado2 = isoDate(diaUtilAnterior(hoje, 7));
  const passadoLuiza = isoDate(diaUtilAnterior(hoje, 5));
  const futuroRafael = isoDate(proximoDiaUtil(hoje, 3));

  const site: SiteConfig = {
    slug: 'isabela-maria',
    nomeExibicao: 'Isabela Maria',
    cidade: 'Recife / Pernambuco',
    fraseLinha1: 'Um espaço para você ser ouvida',
    fraseLinha2: 'sem julgamentos',
    sobre:
      'Sou psicóloga clínica e atendo adolescentes e adultos em ansiedade, autoconhecimento e transições de vida, online ou presencialmente em Recife.',
    abordagemTitulo: 'Abordagem Centrada na Pessoa',
    abordagemTexto:
      'Inspirada em Carl Rogers, a ACP parte da empatia, da aceitação e da autenticidade para que você encontre as suas próprias respostas, no seu tempo.',
    especialidades: ['Ansiedade', 'Autoconhecimento', 'Adolescentes', 'Transições de vida'],
    corPrincipal: '#7C3AED',
    fonteTitulos: 'serifada',
    modelo: 'sereno',
    publicado: true,
    posts: [
      {
        id: 'post1',
        titulo: 'Ansiedade antes de provas: o que ajuda de verdade',
        resumo: 'Três atitudes simples para atravessar a semana de provas com mais calma.',
        texto:
          'A ansiedade antes de uma prova é uma resposta natural do corpo a algo que importa para você. O problema começa quando ela passa a impedir o estudo ou o sono.\n\nUma primeira atitude é observar, sem julgamento, o que você sente. Nomear a emoção já diminui a intensidade dela.\n\nA segunda é cuidar do básico: sono, alimentação e pausas curtas durante o estudo.\n\nA terceira é conversar sobre isso. Se a ansiedade tem sido frequente, a terapia pode ajudar você a entender de onde ela vem.',
        data: isoDate(addDays(hoje, -9)),
        minutos: 4,
        imagens: [],
      },
      {
        id: 'post2',
        titulo: 'O que esperar da primeira sessão de terapia',
        resumo: 'Como funciona o primeiro encontro e por que não existe resposta certa.',
        texto:
          'Na primeira sessão, a ideia é nos conhecermos. Você conta o que te trouxe até aqui, no seu ritmo, e eu explico como trabalho.\n\nNão existe jeito certo de começar. Você pode chegar sem saber exatamente o que dizer, e tudo bem.\n\nAo final, combinamos juntos a frequência dos encontros e tiramos qualquer dúvida sobre valores e formato.',
        data: isoDate(addDays(hoje, -23)),
        minutos: 3,
        imagens: [],
      },
    ],
  };

  const perfil: Perfil = {
    nomeCompleto: 'Isabela Maria Albuquerque',
    email: 'isabela@exemplo.com',
    senha: 'demo123',
    cpf: '123.456.789-09',
    telefone: '(81) 99999-0000',
    crp: '02/123456',
    cnpj: '',
    cep: '50050-000',
    endereco: 'Rua da Aurora, 100 · Boa Vista, Recife/PE',
    foto: 'isabela.jpg',
  };

  const atendimento: Atendimento = {
    modalidade: 'ambos',
    duracao: 40,
    valorSessao: 125,
    valorPacote: 400,
    horarios: horariosPadrao(),
  };

  const pacientes: Paciente[] = [
    {
      id: 'p1',
      nome: 'Rafael Almeida',
      cpf: '529.982.247-25',
      nascimento: '1998-04-12',
      telefone: '(81) 98888-1111',
      email: 'rafael@exemplo.com',
      desde: isoDate(addDays(hoje, -270)),
      senha: 'demo123',
      ativo: true,
      notas: [
        {
          id: 'n1',
          data: parseDate(passado1).toISOString(),
          texto: 'Relata episódio de ansiedade antes de prova. Trabalhamos a escuta das sensações corporais.',
          temas: ['Ansiedade'],
          sessaoId: 's1',
        },
        {
          id: 'n2',
          data: parseDate(passado2).toISOString(),
          texto:
            'Relata melhora no sono e menos ansiedade antes das provas. Seguimos com escuta empática e foco na autoaceitação.',
          temas: ['Sono', 'Autoaceitação'],
          sessaoId: 's2',
        },
      ],
    },
    {
      id: 'p2',
      nome: 'Luiza Fernandes',
      cpf: '111.444.777-35',
      nascimento: '1990-09-30',
      telefone: '(81) 97777-2222',
      email: 'luiza@exemplo.com',
      desde: isoDate(addDays(hoje, -120)),
      senha: 'demo123',
      ativo: true,
      notas: [],
    },
    {
      id: 'p3',
      nome: 'Carlos Souza',
      cpf: '390.533.447-05',
      nascimento: '2009-02-03',
      telefone: '(81) 96666-3333',
      email: 'carlos@exemplo.com',
      responsavelNome: 'Marta Souza',
      responsavelCpf: '286.255.878-87',
      desde: hojeIso,
      convite: 'convite-carlos',
      ativo: false,
      notas: [],
    },
  ];

  const sessoes: Sessao[] = [
    { id: 's1', pacienteId: 'p1', data: passado1, hora: '10:00', formato: 'Online', valor: 125, pago: true, status: 'realizada' },
    { id: 's2', pacienteId: 'p1', data: passado2, hora: '10:00', formato: 'Online', valor: 125, pago: true, status: 'realizada' },
    { id: 's3', pacienteId: 'p2', data: passadoLuiza, hora: '14:00', formato: 'Presencial', valor: 125, pago: true, status: 'realizada' },
    { id: 's4', pacienteId: 'p2', data: hojeIso, hora: '14:00', formato: 'Presencial', valor: 125, pago: true, status: 'agendada' },
    { id: 's5', pacienteId: 'p3', data: hojeIso, hora: '17:00', formato: 'Online', valor: 125, pago: false, status: 'agendada' },
    { id: 's6', pacienteId: 'p1', data: futuroRafael, hora: '10:00', formato: 'Online', valor: 125, pago: false, status: 'agendada' },
  ];

  return {
    id: 'isa',
    perfil,
    atendimento,
    site,
    regime: 'PF',
    pacientes,
    sessoes,
    recibos: [
      // os dois formatos de exemplo: recibo do Receita Saúde (pessoa física) e NFS-e (pessoa jurídica)
      { id: 'r1', numero: 1, sessaoId: 's1', pacienteId: 'p1', tipo: 'Receita Saúde', valor: 125, data: passado1, status: 'transmitido' },
      { id: 'r2', numero: 2, sessaoId: 's2', pacienteId: 'p1', tipo: 'NFS-e', valor: 125, data: passado2, status: 'transmitido' },
      { id: 'r3', numero: 3, sessaoId: 's3', pacienteId: 'p2', tipo: 'Receita Saúde', valor: 125, data: passadoLuiza, status: 'pendente' },
      { id: 'r4', numero: 4, sessaoId: 's4', pacienteId: 'p2', tipo: 'Receita Saúde', valor: 125, data: hojeIso, status: 'pendente' },
    ],
  };
}

function estadoInicial(): DemoState {
  return { versao: VERSAO, psicologas: [isabela()], login: null };
}

function carregar(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as DemoState;
      if (s && s.versao === VERSAO && s.psicologas?.length) return s;
    }
  } catch {
    /* localStorage indisponível: segue em memória */
  }
  return estadoInicial();
}

export interface NovaPsicologa {
  nomeCompleto: string;
  email: string;
  cpf: string;
  crp: string;
  senha: string;
}

export interface NovoPaciente {
  nome: string;
  cpf: string;
  nascimento: string;
  telefone: string;
  email: string;
  responsavelNome?: string;
  responsavelCpf?: string;
}

@Injectable({ providedIn: 'root' })
export class Store {
  readonly state = signal<DemoState>(carregar());

  /** Psicóloga "em foco" nas páginas públicas (definida pelo endereço do blog). */
  private readonly psiFoco = signal<string | null>(null);

  readonly login = computed<Login | null>(() => this.state().login);
  readonly psiId = computed(() => this.login()?.psiId ?? this.psiFoco() ?? this.state().psicologas[0].id);
  readonly psi = computed<Psicologa>(
    () => this.state().psicologas.find((p) => p.id === this.psiId()) ?? this.state().psicologas[0],
  );

  readonly site = computed(() => this.psi().site);
  readonly perfil = computed(() => this.psi().perfil);
  readonly atendimento = computed(() => this.psi().atendimento);
  readonly regime = computed(() => this.psi().regime);
  readonly pacientes = computed(() => [...this.psi().pacientes].sort((a, b) => a.nome.localeCompare(b.nome)));
  readonly sessoes = computed(() =>
    [...this.psi().sessoes].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)),
  );
  readonly recibos = computed(() => [...this.psi().recibos].sort((a, b) => b.data.localeCompare(a.data)));
  readonly recibosPendentes = computed(() => this.recibos().filter((r) => r.status === 'pendente'));
  readonly proximasSessoes = computed(() => {
    const hoje = todayIso();
    return this.sessoes().filter((s) => s.status === 'agendada' && s.data >= hoje);
  });

  readonly pacienteLogado = computed<Paciente | undefined>(() => {
    const l = this.login();
    return l?.tipo === 'paciente' ? this.psi().pacientes.find((p) => p.id === l.pacienteId) : undefined;
  });

  constructor() {
    effect(() => {
      const s = this.state();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      } catch {
        /* sem persistência (ex.: cota cheia por muitas imagens) */
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Leitura
  // ---------------------------------------------------------------------------
  psiPorSlug(slug: string): Psicologa | undefined {
    return this.state().psicologas.find((p) => p.site.slug === slug);
  }

  focar(psiId: string): void {
    this.psiFoco.set(psiId);
  }

  paciente(id: string): Paciente | undefined {
    return this.psi().pacientes.find((p) => p.id === id);
  }

  sessao(id: string): Sessao | undefined {
    return this.psi().sessoes.find((s) => s.id === id);
  }

  sessoesDoPaciente(id: string): Sessao[] {
    return this.sessoes().filter((s) => s.pacienteId === id);
  }

  horariosLivres(iso: string): string[] {
    const hojeIso = todayIso();
    if (iso < hojeIso) return [];
    const doDia = this.atendimento().horarios[parseDate(iso).getDay()] ?? [];
    const agora = new Date();
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
    const ocupados = new Set(
      this.psi()
        .sessoes.filter((s) => s.data === iso && s.status !== 'cancelada')
        .map((s) => s.hora),
    );
    return [...doDia].sort().filter((h) => {
      if (ocupados.has(h)) return false;
      if (iso === hojeIso) {
        const [hh, mm] = h.split(':').map(Number);
        if (hh * 60 + mm <= minutosAgora + 60) return false;
      }
      return true;
    });
  }

  conviteInfo(codigo: string): { psi: Psicologa; paciente: Paciente } | undefined {
    for (const psi of this.state().psicologas) {
      const paciente = psi.pacientes.find((p) => p.convite === codigo);
      if (paciente) return { psi, paciente };
    }
    return undefined;
  }

  // ---------------------------------------------------------------------------
  // Contas e acesso
  // ---------------------------------------------------------------------------
  entrarPsicologa(email: string, senha: string): boolean {
    const psi = this.state().psicologas.find(
      (p) => p.perfil.email.toLowerCase() === email.trim().toLowerCase() && p.perfil.senha === senha,
    );
    if (!psi) return false;
    this.state.update((s) => ({ ...s, login: { tipo: 'psicologa', psiId: psi.id } }));
    return true;
  }

  /** Retorna uma mensagem de erro ou null quando deu certo. */
  cadastrarPsicologa(dados: NovaPsicologa): string | null {
    const email = dados.email.trim().toLowerCase();
    if (this.state().psicologas.some((p) => p.perfil.email.toLowerCase() === email)) {
      return 'Já existe uma conta com esse e-mail.';
    }
    const base = slugify(dados.nomeCompleto) || 'psicologa';
    let slug = base;
    let n = 2;
    while (this.state().psicologas.some((p) => p.site.slug === slug)) slug = `${base}-${n++}`;
    const partes = dados.nomeCompleto.trim().split(/\s+/);
    const exibicao = partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : partes[0];
    const id = uid();
    const nova: Psicologa = {
      id,
      perfil: {
        nomeCompleto: dados.nomeCompleto.trim(),
        email,
        senha: dados.senha,
        cpf: dados.cpf,
        telefone: '',
        crp: dados.crp.trim().replace(/^CRP[\s-]*/i, ''),
        cnpj: '',
        cep: '',
        endereco: '',
        foto: '',
      },
      atendimento: { modalidade: 'ambos', duracao: 50, valorSessao: 150, valorPacote: 560, horarios: horariosPadrao() },
      site: {
        slug,
        nomeExibicao: exibicao,
        cidade: '',
        fraseLinha1: 'Um espaço de escuta e cuidado',
        fraseLinha2: 'no seu tempo',
        sobre: 'Conte aqui quem você é, quem você atende e como trabalha.',
        abordagemTitulo: 'Minha abordagem',
        abordagemTexto: 'Explique em poucas linhas a sua abordagem terapêutica.',
        especialidades: [],
        corPrincipal: '#7C3AED',
        fonteTitulos: 'serifada',
        modelo: 'sereno',
        publicado: false,
        posts: [],
      },
      regime: 'PF',
      pacientes: [],
      sessoes: [],
      recibos: [],
    };
    this.state.update((s) => ({ ...s, psicologas: [...s.psicologas, nova], login: { tipo: 'psicologa', psiId: id } }));
    return null;
  }

  entrarPaciente(psiId: string, email: string, senha: string): boolean {
    const psi = this.state().psicologas.find((p) => p.id === psiId);
    const pac = psi?.pacientes.find(
      (p) => p.ativo && p.email.toLowerCase() === email.trim().toLowerCase() && p.senha === senha,
    );
    if (!psi || !pac) return false;
    this.state.update((s) => ({ ...s, login: { tipo: 'paciente', psiId, pacienteId: pac.id } }));
    return true;
  }

  /** Cadastro feito pelo próprio paciente a partir do blog. Retorna erro ou null. */
  cadastrarPaciente(psiId: string, dados: NovoPaciente & { senha: string }): string | null {
    const psi = this.state().psicologas.find((p) => p.id === psiId);
    if (!psi) return 'Psicóloga não encontrada.';
    const email = dados.email.trim().toLowerCase();
    if (psi.pacientes.some((p) => p.email.toLowerCase() === email && p.ativo)) {
      return 'Você já tem cadastro com esse e-mail. Use a opção "Entrar".';
    }
    const id = uid();
    const pac: Paciente = {
      id,
      nome: dados.nome.trim(),
      cpf: dados.cpf,
      nascimento: dados.nascimento,
      telefone: dados.telefone,
      email,
      responsavelNome: dados.responsavelNome,
      responsavelCpf: dados.responsavelCpf,
      desde: todayIso(),
      notas: [],
      senha: dados.senha,
      ativo: true,
    };
    this.patchPsiById(psiId, (p) => ({ ...p, pacientes: [...p.pacientes, pac] }));
    this.state.update((s) => ({ ...s, login: { tipo: 'paciente', psiId, pacienteId: id } }));
    return null;
  }

  ativarConvite(codigo: string, senha: string): boolean {
    const info = this.conviteInfo(codigo);
    if (!info) return false;
    this.patchPsiById(info.psi.id, (p) => ({
      ...p,
      pacientes: p.pacientes.map((x) =>
        x.id === info.paciente.id ? { ...x, senha, ativo: true, convite: undefined } : x,
      ),
    }));
    this.state.update((s) => ({ ...s, login: { tipo: 'paciente', psiId: info.psi.id, pacienteId: info.paciente.id } }));
    return true;
  }

  /** Entrada rápida da tela inicial da demonstração. */
  entrarDemo(tipo: 'psicologa' | 'paciente'): void {
    const login: Login = tipo === 'psicologa' ? { tipo, psiId: 'isa' } : { tipo, psiId: 'isa', pacienteId: 'p1' };
    this.state.update((s) => ({ ...s, login }));
  }

  trocarSenha(atual: string, nova: string): boolean {
    if (this.perfil().senha !== atual) return false;
    this.atualizarPerfil({ senha: nova });
    return true;
  }

  sair(): void {
    this.state.update((s) => ({ ...s, login: null }));
  }

  // ---------------------------------------------------------------------------
  // Escrita (sempre na psicóloga atual)
  // ---------------------------------------------------------------------------
  private patchPsiById(id: string, fn: (p: Psicologa) => Psicologa): void {
    this.state.update((s) => ({ ...s, psicologas: s.psicologas.map((p) => (p.id === id ? fn(p) : p)) }));
  }

  private patchPsi(fn: (p: Psicologa) => Psicologa): void {
    this.patchPsiById(this.psiId(), fn);
  }

  atualizarSite(parcial: Partial<SiteConfig>): void {
    this.patchPsi((p) => ({ ...p, site: { ...p.site, ...parcial } }));
  }

  atualizarPerfil(parcial: Partial<Perfil>): void {
    this.patchPsi((p) => ({ ...p, perfil: { ...p.perfil, ...parcial } }));
  }

  atualizarAtendimento(parcial: Partial<Atendimento>): void {
    this.patchPsi((p) => ({ ...p, atendimento: { ...p.atendimento, ...parcial } }));
  }

  /** Cria (sem id) ou atualiza um post. */
  salvarPost(post: Omit<Post, 'id' | 'data' | 'minutos'> & { id?: string }): string {
    const minutos = Math.max(1, Math.round(post.texto.split(/\s+/).length / 180));
    if (post.id) {
      const id = post.id;
      this.atualizarSite({
        posts: this.site().posts.map((p) => (p.id === id ? { ...p, ...post, id, minutos } : p)),
      });
      return id;
    }
    const novo: Post = { ...post, id: uid(), data: todayIso(), minutos };
    this.atualizarSite({ posts: [novo, ...this.site().posts] });
    return novo.id;
  }

  removerPost(id: string): void {
    this.atualizarSite({ posts: this.site().posts.filter((p) => p.id !== id) });
  }

  definirRegime(regime: Regime, cnpj?: string): void {
    this.patchPsi((p) => ({ ...p, regime, perfil: cnpj !== undefined ? { ...p.perfil, cnpj } : p.perfil }));
  }

  agendar(pacienteId: string, data: string, hora: string, formato: Formato): string {
    const id = uid();
    const sessao: Sessao = {
      id,
      pacienteId,
      data,
      hora,
      formato,
      valor: this.atendimento().valorSessao,
      pago: false,
      status: 'agendada',
    };
    this.patchPsi((p) => ({ ...p, sessoes: [...p.sessoes, sessao] }));
    return id;
  }

  /** Muda a data/hora de uma sessão existente (mantém o pagamento, se já houver). */
  remarcar(sessaoId: string, data: string, hora: string, formato: Formato): void {
    this.patchPsi((p) => ({
      ...p,
      sessoes: p.sessoes.map((x) => (x.id === sessaoId ? { ...x, data, hora, formato } : x)),
    }));
  }

  cancelar(sessaoId: string, motivo: string): void {
    this.patchPsi((p) => ({
      ...p,
      sessoes: p.sessoes.map((x) =>
        x.id === sessaoId ? { ...x, status: 'cancelada' as const, motivoCancelamento: motivo } : x,
      ),
    }));
  }

  /** Confirma o pagamento e gera o documento fiscal conforme o regime da psicóloga. */
  pagar(sessaoId: string): void {
    const sessao = this.sessao(sessaoId);
    if (!sessao || sessao.pago) return;
    const pf = this.regime() === 'PF';
    this.patchPsi((p) => ({
      ...p,
      sessoes: p.sessoes.map((x) => (x.id === sessaoId ? { ...x, pago: true } : x)),
      recibos: [
        ...p.recibos,
        {
          id: uid(),
          numero: p.recibos.reduce((m, r) => Math.max(m, r.numero), 0) + 1,
          sessaoId,
          pacienteId: sessao.pacienteId,
          tipo: pf ? 'Receita Saúde' : 'NFS-e',
          valor: sessao.valor,
          data: todayIso(),
          // NFS-e sai automática pela API; o Receita Saúde precisa da confirmação da psicóloga no gov.br
          status: pf ? 'pendente' : 'transmitido',
        },
      ],
    }));
  }

  transmitir(reciboId: string): void {
    this.patchPsi((p) => ({
      ...p,
      recibos: p.recibos.map((r) => (r.id === reciboId ? { ...r, status: 'transmitido' as const } : r)),
    }));
  }

  marcarRealizada(sessaoId: string): void {
    this.patchPsi((p) => ({
      ...p,
      sessoes: p.sessoes.map((x) => (x.id === sessaoId ? { ...x, status: 'realizada' as const } : x)),
    }));
  }

  adicionarNota(pacienteId: string, texto: string, temas: string[], sessaoId?: string): void {
    this.patchPsi((p) => ({
      ...p,
      pacientes: p.pacientes.map((x) =>
        x.id === pacienteId
          ? { ...x, notas: [...x.notas, { id: uid(), data: new Date().toISOString(), texto, temas, sessaoId }] }
          : x,
      ),
    }));
  }

  /** Cadastro feito pela psicóloga; gera um código de convite para o paciente criar o acesso. */
  adicionarPaciente(dados: NovoPaciente): { id: string; convite: string } {
    const id = uid();
    const convite = token();
    const pac: Paciente = {
      ...dados,
      nome: dados.nome.trim(),
      email: dados.email.trim().toLowerCase(),
      id,
      desde: todayIso(),
      notas: [],
      convite,
      ativo: false,
    };
    this.patchPsi((p) => ({ ...p, pacientes: [...p.pacientes, pac] }));
    return { id, convite };
  }

  novoConvite(pacienteId: string): string {
    const convite = token();
    this.patchPsi((p) => ({
      ...p,
      pacientes: p.pacientes.map((x) => (x.id === pacienteId ? { ...x, convite } : x)),
    }));
    return convite;
  }

  restaurarDemo(): void {
    this.state.set(estadoInicial());
    this.psiFoco.set(null);
  }
}
