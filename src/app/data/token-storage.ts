import { Injectable, computed, effect, signal } from '@angular/core';
import { Login } from './models';
import { decodificarToken } from './util';

const CHAVE = 'imgpsi-auth-tokens';

interface Tokens {
  access: string | null;
  refresh: string | null;
}

function carregar(): Tokens {
  try {
    const raw = localStorage.getItem(CHAVE);
    if (raw) return JSON.parse(raw) as Tokens;
  } catch {
    /* localStorage indisponível: segue em memória */
  }
  return { access: null, refresh: null };
}

function loginDoToken(token: string | null): Login | null {
  if (!token) return null;
  const payload = decodificarToken(token);
  if (!payload?.exp || payload.exp * 1000 <= Date.now()) return null;
  if (payload.tipo === 'psicologa' && payload.psi_id != null) {
    return { tipo: 'psicologa', psiId: String(payload.psi_id) };
  }
  if (payload.tipo === 'paciente' && payload.psi_id != null && payload.paciente_id != null) {
    return { tipo: 'paciente', psiId: String(payload.psi_id), pacienteId: String(payload.paciente_id) };
  }
  return null;
}

/**
 * Guarda os tokens JWT (access/refresh) — a partir da Fase 1, esta é a
 * fonte real de "quem está logado", separada do `DemoState` do `Store`
 * (que continua guardando, por enquanto, os dados simulados do resto do
 * produto: site, agenda, pacientes etc. — ver `docs/FASES.md`).
 *
 * `login` deriva do access token e, se ele já expirou, tenta o refresh
 * token (ambos carregam os mesmos claims — `tipo`, `psi_id`,
 * `paciente_id` — ver `backend/apps/accounts/serializers.py`): assim o
 * usuário continua "logado" na UI entre o access expirar e o interceptor
 * conseguir renová-lo na próxima chamada de API.
 */
@Injectable({ providedIn: 'root' })
export class TokenStorage {
  private readonly tokens = signal<Tokens>(carregar());

  readonly login = computed<Login | null>(
    () => loginDoToken(this.tokens().access) ?? loginDoToken(this.tokens().refresh),
  );

  readonly accessToken = computed(() => this.tokens().access);
  readonly refreshToken = computed(() => this.tokens().refresh);

  constructor() {
    effect(() => {
      const t = this.tokens();
      try {
        if (t.access || t.refresh) localStorage.setItem(CHAVE, JSON.stringify(t));
        else localStorage.removeItem(CHAVE);
      } catch {
        /* sem persistência */
      }
    });

    // Confirmar o e-mail abre o link numa aba nova (ver `VerificarEmail`) — a aba
    // original, que ficou esperando no card "Confirme seu e-mail", nunca grava
    // nada no localStorage sozinha, então não dispara o próprio evento `storage`
    // (o navegador só manda esse evento pras OUTRAS abas, nunca pra quem escreveu).
    // Reidratar o signal aqui é o que deixa `login()` (e quem depende dele, como
    // `ConfirmeEmail`) reagir na hora, sem precisar que o usuário recarregue nada.
    window.addEventListener('storage', (evento) => {
      if (evento.key !== CHAVE) return;
      try {
        this.tokens.set(evento.newValue ? (JSON.parse(evento.newValue) as Tokens) : { access: null, refresh: null });
      } catch {
        /* evento com valor malformado: ignora, mantém o estado atual */
      }
    });
  }

  definir(access: string, refresh: string): void {
    this.tokens.set({ access, refresh });
  }

  atualizarAccess(access: string): void {
    this.tokens.update((t) => ({ ...t, access }));
  }

  limpar(): void {
    this.tokens.set({ access: null, refresh: null });
  }
}
