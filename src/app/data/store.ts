import { Injectable, computed, effect, signal } from '@angular/core';
import { DemoState, Formato, Paciente, Post, Regime, Sessao, SiteConfig } from './models';
import { addDays, isoDate, parseDate, today, todayIso, uid } from './util';

/**
 * Estado da demonstração (MVP sem backend).
 * Tudo fica em memória e é salvo no localStorage do navegador,
 * então as edições do blog e os agendamentos sobrevivem a um F5.
 * Quando o backend Django existir, este serviço passa a chamar a API.
 */

const STORAGE_KEY = 'imgpsi-demo';
const VERSAO = 1;

export const HORARIOS = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:30', '17:00', '18:00'];
export const PACIENTE_DEMO_ID = 'p1';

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

function siteInicial(): SiteConfig {
  const hoje = today();
  return {
    slug: 'isabela-maria',
    nome: 'Isabela Maria',
    crp: 'CRP 06/112233',
    cidade: 'Pinheiros, São Paulo',
    fraseLinha1: 'Um espaço para você ser ouvida',
    fraseLinha2: 'sem julgamentos',
    sobre:
      'Sou psicóloga clínica e atendo adultos e universitários em ansiedade, autoconhecimento e transições de vida, online ou presencialmente em Pinheiros, SP.',
    abordagemTitulo: 'Abordagem Centrada na Pessoa',
    abordagemTexto:
      'Inspirada em Carl Rogers, a ACP parte da empatia, da aceitação e da autenticidade para que você encontre as suas próprias respostas, no seu tempo.',
    especialidades: ['Ansiedade', 'Autoconhecimento', 'Universitários', 'Transições de vida'],
    corPrincipal: '#7C3AED',
    fonteTitulos: 'serifada',
    modelo: 'sereno',
    foto: 'isabela.jpg',
    valorSessao: 180,
    valorPacote: 680,
    duracao: 50,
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
      },
      {
        id: 'post2',
        titulo: 'O que esperar da primeira sessão de terapia',
        resumo: 'Como funciona o primeiro encontro e por que não existe resposta certa.',
        texto:
          'Na primeira sessão, a ideia é nos conhecermos. Você conta o que te trouxe até aqui, no seu ritmo, e eu explico como trabalho.\n\nNão existe jeito certo de começar. Você pode chegar sem saber exatamente o que dizer, e tudo bem.\n\nAo final, combinamos juntos a frequência dos encontros e tiramos qualquer dúvida sobre valores e formato.',
        data: isoDate(addDays(hoje, -23)),
        minutos: 3,
      },
    ],
  };
}

function estadoInicial(): DemoState {
  const hoje = today();
  const hojeIso = isoDate(hoje);
  const passado1 = isoDate(diaUtilAnterior(hoje, 14));
  const passado2 = isoDate(diaUtilAnterior(hoje, 7));
  const passadoLuiza = isoDate(diaUtilAnterior(hoje, 5));
  const futuroRafael = isoDate(proximoDiaUtil(hoje, 3));

  const pacientes: Paciente[] = [
    {
      id: 'p1',
      nome: 'Rafael Almeida',
      desde: isoDate(addDays(hoje, -270)),
      notas: [
        {
          id: 'n1',
          data: parseDate(passado1).toISOString(),
          texto: 'Relata episódio de ansiedade antes de prova. Trabalhamos a escuta das sensações corporais.',
          temas: ['Ansiedade'],
        },
        {
          id: 'n2',
          data: parseDate(passado2).toISOString(),
          texto:
            'Relata melhora no sono e menos ansiedade antes das provas. Seguimos com escuta empática e foco na autoaceitação.',
          temas: ['Sono', 'Autoaceitação'],
        },
      ],
    },
    { id: 'p2', nome: 'Luiza Fernandes', desde: isoDate(addDays(hoje, -120)), notas: [] },
    { id: 'p3', nome: 'Carlos Souza', desde: hojeIso, notas: [] },
  ];

  const sessoes: Sessao[] = [
    { id: 's1', pacienteId: 'p1', data: passado1, hora: '10:00', formato: 'Online', valor: 180, pago: true, status: 'realizada' },
    { id: 's2', pacienteId: 'p1', data: passado2, hora: '10:00', formato: 'Online', valor: 180, pago: true, status: 'realizada' },
    { id: 's3', pacienteId: 'p2', data: passadoLuiza, hora: '14:00', formato: 'Presencial', valor: 180, pago: true, status: 'realizada' },
    { id: 's4', pacienteId: 'p2', data: hojeIso, hora: '14:00', formato: 'Presencial', valor: 180, pago: true, status: 'agendada' },
    { id: 's5', pacienteId: 'p3', data: hojeIso, hora: '17:00', formato: 'Online', valor: 180, pago: false, status: 'agendada' },
    { id: 's6', pacienteId: 'p1', data: futuroRafael, hora: '10:00', formato: 'Online', valor: 180, pago: false, status: 'agendada' },
  ];

  return {
    versao: VERSAO,
    regime: 'PF',
    site: siteInicial(),
    pacientes,
    sessoes,
    recibos: [
      { id: 'r1', sessaoId: 's1', pacienteId: 'p1', tipo: 'Receita Saúde', valor: 180, data: passado1, status: 'transmitido' },
      { id: 'r2', sessaoId: 's2', pacienteId: 'p1', tipo: 'Receita Saúde', valor: 180, data: passado2, status: 'transmitido' },
      { id: 'r3', sessaoId: 's3', pacienteId: 'p2', tipo: 'Receita Saúde', valor: 180, data: passadoLuiza, status: 'pendente' },
      { id: 'r4', sessaoId: 's4', pacienteId: 'p2', tipo: 'Receita Saúde', valor: 180, data: hojeIso, status: 'pendente' },
    ],
  };
}

function carregar(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as DemoState;
      if (s && s.versao === VERSAO) return s;
    }
  } catch {
    /* localStorage indisponível: segue em memória */
  }
  return estadoInicial();
}

/** Pseudo-aleatório estável: deixa alguns horários "ocupados" para a agenda parecer real. */
function ocupadoFicticio(iso: string, hora: string): boolean {
  let h = 0;
  for (const c of iso + hora) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 10 < 3;
}

@Injectable({ providedIn: 'root' })
export class Store {
  readonly state = signal<DemoState>(carregar());

  readonly site = computed(() => this.state().site);
  readonly regime = computed(() => this.state().regime);
  readonly pacientes = computed(() => this.state().pacientes);
  readonly sessoes = computed(() =>
    [...this.state().sessoes].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)),
  );
  readonly recibos = computed(() => [...this.state().recibos].sort((a, b) => b.data.localeCompare(a.data)));
  readonly recibosPendentes = computed(() => this.recibos().filter((r) => r.status === 'pendente'));

  readonly proximasSessoes = computed(() => {
    const hoje = todayIso();
    return this.sessoes().filter((s) => s.status === 'agendada' && s.data >= hoje);
  });

  constructor() {
    effect(() => {
      const s = this.state();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      } catch {
        /* sem persistência (ex.: modo privado com cota cheia) */
      }
    });
  }

  // ---------- leitura ----------
  paciente(id: string): Paciente | undefined {
    return this.state().pacientes.find((p) => p.id === id);
  }

  sessao(id: string): Sessao | undefined {
    return this.state().sessoes.find((s) => s.id === id);
  }

  sessoesDoPaciente(id: string): Sessao[] {
    return this.sessoes().filter((s) => s.pacienteId === id);
  }

  horariosLivres(iso: string): string[] {
    const d = parseDate(iso);
    if (d.getDay() === 0 || d.getDay() === 6) return [];
    const hojeIso = todayIso();
    if (iso < hojeIso) return [];
    const agora = new Date();
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
    const ocupados = new Set(
      this.state()
        .sessoes.filter((s) => s.data === iso && s.status !== 'cancelada')
        .map((s) => s.hora),
    );
    return HORARIOS.filter((h) => {
      if (ocupados.has(h)) return false;
      if (ocupadoFicticio(iso, h)) return false;
      if (iso === hojeIso) {
        const [hh, mm] = h.split(':').map(Number);
        if (hh * 60 + mm <= minutosAgora + 60) return false;
      }
      return true;
    });
  }

  // ---------- escrita ----------
  private patch(fn: (s: DemoState) => DemoState): void {
    this.state.update(fn);
  }

  atualizarSite(parcial: Partial<SiteConfig>): void {
    this.patch((s) => ({ ...s, site: { ...s.site, ...parcial } }));
  }

  adicionarPost(): string {
    const post: Post = {
      id: uid(),
      titulo: 'Novo post',
      resumo: 'Escreva aqui um resumo curto.',
      texto: 'Escreva aqui o texto do post.',
      data: todayIso(),
      minutos: 2,
    };
    this.atualizarSite({ posts: [post, ...this.site().posts] });
    return post.id;
  }

  atualizarPost(id: string, parcial: Partial<Post>): void {
    this.atualizarSite({ posts: this.site().posts.map((p) => (p.id === id ? { ...p, ...parcial } : p)) });
  }

  removerPost(id: string): void {
    this.atualizarSite({ posts: this.site().posts.filter((p) => p.id !== id) });
  }

  definirRegime(regime: Regime): void {
    this.patch((s) => ({ ...s, regime }));
  }

  agendar(pacienteId: string, data: string, hora: string, formato: Formato): string {
    const id = uid();
    const sessao: Sessao = {
      id,
      pacienteId,
      data,
      hora,
      formato,
      valor: this.site().valorSessao,
      pago: false,
      status: 'agendada',
    };
    this.patch((s) => ({ ...s, sessoes: [...s.sessoes, sessao] }));
    return id;
  }

  /** Muda a data/hora de uma sessão existente (mantém o pagamento, se já houver). */
  remarcar(sessaoId: string, data: string, hora: string, formato: Formato): void {
    this.patch((s) => ({
      ...s,
      sessoes: s.sessoes.map((x) => (x.id === sessaoId ? { ...x, data, hora, formato } : x)),
    }));
  }

  cancelar(sessaoId: string): void {
    this.patch((s) => ({
      ...s,
      sessoes: s.sessoes.map((x) => (x.id === sessaoId ? { ...x, status: 'cancelada' as const } : x)),
    }));
  }

  /** Confirma o pagamento e gera o documento fiscal conforme o regime da psicóloga. */
  pagar(sessaoId: string): void {
    const sessao = this.sessao(sessaoId);
    if (!sessao || sessao.pago) return;
    const pf = this.regime() === 'PF';
    this.patch((s) => ({
      ...s,
      sessoes: s.sessoes.map((x) => (x.id === sessaoId ? { ...x, pago: true } : x)),
      recibos: [
        ...s.recibos,
        {
          id: uid(),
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
    this.patch((s) => ({
      ...s,
      recibos: s.recibos.map((r) => (r.id === reciboId ? { ...r, status: 'transmitido' as const } : r)),
    }));
  }

  marcarRealizada(sessaoId: string): void {
    this.patch((s) => ({
      ...s,
      sessoes: s.sessoes.map((x) => (x.id === sessaoId ? { ...x, status: 'realizada' as const } : x)),
    }));
  }

  adicionarNota(pacienteId: string, texto: string, temas: string[]): void {
    this.patch((s) => ({
      ...s,
      pacientes: s.pacientes.map((p) =>
        p.id === pacienteId
          ? { ...p, notas: [...p.notas, { id: uid(), data: new Date().toISOString(), texto, temas }] }
          : p,
      ),
    }));
  }

  adicionarPaciente(nome: string): string {
    const id = uid();
    this.patch((s) => ({ ...s, pacientes: [...s.pacientes, { id, nome, desde: todayIso(), notas: [] }] }));
    return id;
  }

  restaurarDemo(): void {
    this.state.set(estadoInicial());
  }
}
