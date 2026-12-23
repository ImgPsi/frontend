import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { catchError, firstValueFrom, of } from 'rxjs';
import { AuthApi } from './auth-api';
import { Atendimento, DemoState, Formato, Paciente, Perfil, Post, Psicologa, Regime, Sessao, SiteConfig } from './models';
import { TokenStorage } from './token-storage';
import { addDays, isoDate, parseDate, today, todayIso, token, uid } from './util';

/** Mensagem genérica para erro de rede (ex.: backend do Render ainda "acordando"). */
const ERRO_REDE = 'Não foi possível falar com o servidor agora. Tente de novo em instantes.';

function mensagemDeErro(erro: unknown, fallback: string): string {
  const corpo = (erro as { error?: unknown })?.error;
  if (corpo && typeof corpo === 'object') {
    const primeiro = Object.values(corpo as Record<string, unknown>)[0];
    if (Array.isArray(primeiro) && typeof primeiro[0] === 'string') return primeiro[0];
    if (typeof primeiro === 'string') return primeiro;
  }
  if ((erro as { status?: number })?.status === 0) return ERRO_REDE;
  return fallback;
}

/**
 * O backend manda um `codigo` (além da mensagem) quando o front precisa
 * reagir de um jeito especial ao erro — hoje só existe
 * `"email_nao_verificado"` (ver `docs/decisions/0001-...` do backend),
 * pra mostrar "reenviar confirmação" em vez do erro genérico de login.
 */
function codigoDeErro(erro: unknown): string | undefined {
  const codigo = (erro as { error?: { codigo?: unknown } })?.error?.codigo;
  return Array.isArray(codigo) && typeof codigo[0] === 'string' ? codigo[0] : undefined;
}

/** Resultado de uma tentativa de login — telas tratam `'nao_verificado'` mostrando "reenviar confirmação". */
export type ResultadoLogin = 'ok' | 'nao_verificado' | 'erro';

/**
 * Resultado de um cadastro/autocadastro/ativação de convite. `verificado:
 * false` é o caminho normal (ver ADR do backend: nunca loga na hora, fica
 * esperando a confirmação do e-mail); `verificado: true` só acontece na
 * ativação de convite de uma conta que já tinha confirmado antes.
 */
export type ResultadoCadastro =
  | { ok: true; verificado: false; email: string }
  | { ok: true; verificado: true }
  | { ok: false; erro: string };

/**
 * Estado da demonstração (MVP sem backend).
 * Tudo fica em memória e é salvo no localStorage do navegador.
 * Quando o backend Django existir, este serviço passa a chamar a API — as telas não mudam.
 */

const STORAGE_KEY = 'imgpsi-demo';
// Fase 1 tirou `login` do DemoState (agora vem do token JWT) — versão
// nova para não tentar reidratar um `DemoState` antigo com esse campo.
const VERSAO = 4;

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
    nomeCompleto: 'Isabela Maria Gomes',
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
  return { versao: VERSAO, psicologas: [isabela()] };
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

  private readonly authApi = inject(AuthApi);
  private readonly tokens = inject(TokenStorage);

  /** Quem está logado agora — deriva do token JWT (ver `data/token-storage.ts`), não deste estado. */
  readonly login = this.tokens.login;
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

    // Mesma ideia do `TokenStorage`: quando a confirmação de e-mail acontece em
    // outra aba (o link abre em aba nova), é lá que `garantirPsicologaLocal`/
    // `garantirPacienteLocal` gravam o perfil pela primeira vez — sem isso aqui,
    // a aba original ficaria logada (tokens já sincronizados) mas sem achar o
    // slug/nome da psicóloga, porque seu `state` em memória nunca foi atualizado.
    window.addEventListener('storage', (evento) => {
      if (evento.key !== STORAGE_KEY || !evento.newValue) return;
      try {
        const s = JSON.parse(evento.newValue) as DemoState;
        if (s?.versao === VERSAO && s.psicologas?.length) this.state.set(s);
      } catch {
        /* evento com valor malformado: ignora, mantém o estado atual */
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

  /**
   * Dados para a tela de convite (`/convite/:codigo`) mostrar quem
   * convidou, antes da ativação. Vem da API de verdade (Fase 1) — por
   * isso não tem mais `perfil.foto`/`site.nomeExibicao` (isso é do
   * blog, Fase 3): só o nome completo e o CRP mesmo.
   */
  async conviteInfo(codigo: string): Promise<{ paciente: { nome: string; email: string }; psicologa: { nomeCompleto: string; crp: string } } | undefined> {
    try {
      return await firstValueFrom(this.authApi.conviteInfo(codigo));
    } catch {
      return undefined;
    }
  }

  // ---------------------------------------------------------------------------
  // Contas e acesso
  // ---------------------------------------------------------------------------
  /**
   * A partir daqui os métodos chamam a API de verdade (Fase 1) — por
   * isso viraram `async`. Continuam com o mesmo nome e os mesmos
   * parâmetros de antes (ver `docs/fases/01-login.md`: "a interface
   * pública do Store continua igual"), só que agora retornam uma
   * Promise em vez de um valor direto, e as telas que os chamam usam
   * `await`.
   *
   * O resto do perfil da psicóloga/paciente (site, agenda, notas…)
   * ainda não existe no backend (isso é Fase 2+), então continuamos
   * guardando esses dados simulados localmente — só que agora "sob" o
   * id real que a API devolveu, em vez de um id inventado no navegador.
   */

  async entrarPsicologa(email: string, senha: string): Promise<ResultadoLogin> {
    try {
      const resp = await firstValueFrom(this.authApi.loginPsicologa(email.trim(), senha));
      this.tokens.definir(resp.access, resp.refresh);
      this.garantirPsicologaLocal(
        String(resp.psicologa.id),
        { nomeCompleto: resp.psicologa.nomeCompleto, email: email.trim().toLowerCase() },
        { slug: resp.psicologa.slug, nomeExibicao: resp.psicologa.nomeCompleto },
      );
      return 'ok';
    } catch (erro) {
      return codigoDeErro(erro) === 'email_nao_verificado' ? 'nao_verificado' : 'erro';
    }
  }

  /** Nunca loga na hora: a conta só vira utilizável depois de confirmar o e-mail (ver ADR do backend). */
  async cadastrarPsicologa(dados: NovaPsicologa): Promise<ResultadoCadastro> {
    try {
      const resp = await firstValueFrom(
        this.authApi.cadastrarPsicologa({
          nomeCompleto: dados.nomeCompleto.trim(),
          email: dados.email.trim(),
          cpf: dados.cpf,
          crp: dados.crp.trim().replace(/^CRP[\s-]*/i, ''),
          senha: dados.senha,
        }),
      );
      return { ok: true, verificado: false, email: resp.email };
    } catch (erro) {
      return { ok: false, erro: mensagemDeErro(erro, 'Não foi possível criar a conta.') };
    }
  }

  /**
   * Garante localmente a psicóloga e o paciente que acabaram de se
   * autenticar, os dois sob o id REAL devolvido pela API (não o id local
   * que a página pública usa para achar a psicóloga pelo slug — ver
   * `entrarPaciente` abaixo). É assim que `psi()`/`pacienteLogado()`
   * continuam encontrando os dois depois do login.
   */
  private aplicarLoginPaciente(
    resp: { psicologa: { id: number; nomeCompleto: string; slug: string; crp: string }; paciente: { id: number; nome: string } },
    dadosExtras: Partial<Paciente>,
    opcoes: { convite?: string } = {},
  ): void {
    this.garantirPsicologaLocal(
      String(resp.psicologa.id),
      { nomeCompleto: resp.psicologa.nomeCompleto, crp: resp.psicologa.crp },
      { slug: resp.psicologa.slug, nomeExibicao: resp.psicologa.nomeCompleto },
    );
    this.garantirPacienteLocal(
      String(resp.psicologa.id),
      String(resp.paciente.id),
      { nome: resp.paciente.nome, ...dadosExtras },
      opcoes,
    );
  }

  async entrarPaciente(psiId: string, email: string, senha: string): Promise<ResultadoLogin> {
    const slug = this.psiPorId(psiId)?.site.slug;
    if (!slug) return 'erro';
    try {
      const resp = await firstValueFrom(this.authApi.loginPaciente(slug, email.trim(), senha));
      this.tokens.definir(resp.access, resp.refresh);
      this.aplicarLoginPaciente(resp, { email: email.trim().toLowerCase(), ativo: true });
      return 'ok';
    } catch (erro) {
      return codigoDeErro(erro) === 'email_nao_verificado' ? 'nao_verificado' : 'erro';
    }
  }

  /** Cadastro feito pelo próprio paciente a partir do blog. Nunca loga na hora — ver `cadastrarPsicologa`. */
  async cadastrarPaciente(psiId: string, dados: NovoPaciente & { senha: string }): Promise<ResultadoCadastro> {
    const slug = this.psiPorId(psiId)?.site.slug;
    if (!slug) return { ok: false, erro: 'Psicóloga não encontrada.' };
    try {
      const resp = await firstValueFrom(
        this.authApi.cadastrarPaciente(slug, {
          nome: dados.nome.trim(),
          cpf: dados.cpf,
          nascimento: dados.nascimento,
          telefone: dados.telefone,
          email: dados.email.trim(),
          senha: dados.senha,
          responsavelNome: dados.responsavelNome,
          responsavelCpf: dados.responsavelCpf,
        }),
      );
      return { ok: true, verificado: false, email: resp.email };
    } catch (erro) {
      return { ok: false, erro: mensagemDeErro(erro, 'Não foi possível concluir o cadastro.') };
    }
  }

  /**
   * Ativação de convite: se a conta já tinha e-mail confirmado antes
   * (reativação), a resposta já vem com tokens e loga direto; senão,
   * mesma regra do cadastro — fica pendente até confirmar.
   */
  async ativarConvite(codigo: string, senha: string): Promise<ResultadoCadastro> {
    try {
      const resp = await firstValueFrom(this.authApi.ativarConvite(codigo, senha));
      if ('access' in resp) {
        this.tokens.definir(resp.access, resp.refresh);
        this.aplicarLoginPaciente(resp, { ativo: true }, { convite: codigo });
        return { ok: true, verificado: true };
      }
      return { ok: true, verificado: false, email: resp.email };
    } catch (erro) {
      return { ok: false, erro: mensagemDeErro(erro, 'Não foi possível ativar o convite.') };
    }
  }

  /**
   * Chamado pela tela `/verificar-email/:uid/:token` (o link clicado no
   * e-mail). Confirma e já loga — devolve o papel de quem confirmou, pra
   * tela saber pra onde navegar (`/psicologa` ou `/paciente`).
   */
  async verificarEmail(uid: string, token: string): Promise<'psicologa' | 'paciente' | null> {
    try {
      const resp = await firstValueFrom(this.authApi.verificarEmail(uid, token));
      this.tokens.definir(resp.access, resp.refresh);
      if ('paciente' in resp) {
        this.aplicarLoginPaciente(resp, { email: resp.email.toLowerCase(), ativo: true });
        return 'paciente';
      }
      this.garantirPsicologaLocal(
        String(resp.psicologa.id),
        { nomeCompleto: resp.psicologa.nomeCompleto, email: resp.email.toLowerCase() },
        { slug: resp.psicologa.slug, nomeExibicao: resp.psicologa.nomeCompleto },
      );
      return 'psicologa';
    } catch {
      return null;
    }
  }

  /** "Reenviar confirmação" — sempre "sucede" pro chamador (o backend nunca revela se o e-mail existe). */
  async reenviarVerificacao(email: string): Promise<void> {
    try {
      await firstValueFrom(this.authApi.reenviarVerificacao(email.trim().toLowerCase()));
    } catch {
      /* best-effort — nada a fazer aqui além de deixar a tela convidar a tentar de novo mais tarde */
    }
  }

  /** Entrada rápida da tela inicial da demonstração — usa o login real com as credenciais de demo. */
  async entrarDemo(tipo: 'psicologa' | 'paciente'): Promise<boolean> {
    if (tipo === 'psicologa') return (await this.entrarPsicologa('isabela@exemplo.com', 'demo123')) === 'ok';
    return (await this.entrarPaciente('isa', 'rafael@exemplo.com', 'demo123')) === 'ok';
  }

  async trocarSenha(atual: string, nova: string): Promise<boolean> {
    try {
      await firstValueFrom(this.authApi.trocarSenha(atual, nova));
      return true;
    } catch {
      return false;
    }
  }

  sair(): void {
    const refresh = this.tokens.refreshToken();
    this.tokens.limpar();
    if (refresh) {
      // "Melhor esforço": invalida o refresh token no servidor, mas não
      // atrasa o logout local por causa disso (o token local já foi
      // apagado acima, então a UI já reflete "deslogado").
      firstValueFrom(this.authApi.logout(refresh).pipe(catchError(() => of(undefined)))).catch(() => undefined);
    }
  }

  // ---------------------------------------------------------------------------
  // Contas e acesso — dados locais (simulados) de quem já fez login de verdade
  // ---------------------------------------------------------------------------
  private psiPorId(id: string): Psicologa | undefined {
    return this.state().psicologas.find((p) => p.id === id);
  }

  /**
   * Cria (ou atualiza) localmente a psicóloga autenticada, para as telas
   * que ainda são simuladas (site, agenda, pacientes…).
   *
   * Se já existe um registro local com o MESMO slug mas um id diferente
   * — é o caso da psicóloga de demonstração, cujo id local (`isa`) nunca
   * foi o id real do backend — "reivindica" esse registro trocando só o
   * `id`, em vez de criar um segundo registro vazio ao lado dele. Assim
   * o primeiro login real da conta de demonstração continua com toda a
   * agenda/pacientes/site simulados que já existiam.
   */
  private garantirPsicologaLocal(id: string, perfil: Partial<Perfil>, site: Partial<SiteConfig>): void {
    this.state.update((s) => {
      if (s.psicologas.some((p) => p.id === id)) {
        return {
          ...s,
          psicologas: s.psicologas.map((p) =>
            p.id === id ? { ...p, perfil: { ...p.perfil, ...perfil }, site: { ...p.site, ...site } } : p,
          ),
        };
      }
      const paraReivindicar = site.slug ? s.psicologas.find((p) => p.site.slug === site.slug) : undefined;
      if (paraReivindicar) {
        return {
          ...s,
          psicologas: s.psicologas.map((p) =>
            p === paraReivindicar
              ? { ...p, id, perfil: { ...p.perfil, ...perfil }, site: { ...p.site, ...site } }
              : p,
          ),
        };
      }
      const nova: Psicologa = {
        id,
        perfil: {
          nomeCompleto: '',
          email: '',
          senha: '',
          cpf: '',
          telefone: '',
          crp: '',
          cnpj: '',
          cep: '',
          endereco: '',
          foto: '',
          ...perfil,
        },
        atendimento: { modalidade: 'ambos', duracao: 50, valorSessao: 150, valorPacote: 560, horarios: horariosPadrao() },
        site: {
          slug: '',
          nomeExibicao: '',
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
          ...site,
        },
        regime: 'PF',
        pacientes: [],
        sessoes: [],
        recibos: [],
      };
      return { ...s, psicologas: [...s.psicologas, nova] };
    });
  }

  /**
   * Cria (ou atualiza) localmente o paciente autenticado, dentro da
   * psicóloga correspondente (já com o id real — ver
   * `garantirPsicologaLocal`). Mesma lógica de "reivindicar" um registro
   * de demonstração existente: por e-mail (login/autocadastro) ou pelo
   * código de convite (ativação de convite), para não perder as notas e
   * os dados que já existiam localmente.
   */
  private garantirPacienteLocal(
    psiId: string,
    id: string,
    dados: Partial<Paciente>,
    opcoes: { convite?: string } = {},
  ): void {
    this.patchPsiById(psiId, (p) => {
      if (p.pacientes.some((x) => x.id === id)) {
        return {
          ...p,
          pacientes: p.pacientes.map((x) => (x.id === id ? { ...x, ...dados, convite: undefined } : x)),
        };
      }
      const email = dados.email?.toLowerCase();
      const paraReivindicar = p.pacientes.find(
        (x) => (opcoes.convite && x.convite === opcoes.convite) || (!!email && x.email.toLowerCase() === email),
      );
      if (paraReivindicar) {
        return {
          ...p,
          pacientes: p.pacientes.map((x) =>
            x === paraReivindicar ? { ...x, id, ...dados, convite: undefined } : x,
          ),
        };
      }
      const novo: Paciente = {
        id,
        nome: '',
        cpf: '',
        nascimento: '',
        telefone: '',
        email: '',
        desde: todayIso(),
        notas: [],
        ativo: true,
        ...dados,
      };
      return { ...p, pacientes: [...p.pacientes, novo] };
    });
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

  /**
   * Restaura os dados locais simulados e desloga.
   * Não "desfaz" nada no backend real (ex.: uma senha trocada com
   * `trocarSenha` continua a nova no servidor) — isso é só para os
   * dados de demonstração que ainda vivem só no navegador.
   */
  restaurarDemo(): void {
    this.state.set(estadoInicial());
    this.psiFoco.set(null);
    this.tokens.limpar();
  }
}
