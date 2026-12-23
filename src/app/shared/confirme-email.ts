import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../data/store';
import { Toast } from '../data/toast';

/**
 * Cartão "confirme seu e-mail" — mostrado no lugar do formulário depois
 * de cadastro/autocadastro/ativação de convite, e também quando um login
 * é recusado por e-mail ainda não confirmado (ver
 * `docs/decisions/0001-confirmacao-de-email-obrigatoria.md` do backend).
 * Reaproveitado em `cadastro.ts`, `acesso-paciente.ts`, `convite.ts` e
 * `entrar.ts` em vez de repetir o mesmo bloco em cada tela.
 *
 * O link do e-mail abre `/verificar-email/:uid/:token` numa aba NOVA (ver
 * `VerificarEmail`) — sem isso aqui, quem clicou ficava com duas abas: a
 * nova (já logada) e esta, presa em "Confirme seu e-mail" até recarregar
 * à mão. `TokenStorage`/`Store` escutam o `storage` do navegador e trazem
 * os tokens/perfil pra esta aba sozinhos; o `effect` abaixo só espera
 * `login()` virar algo e navega — sem precisar de reload nenhum.
 */
@Component({
  selector: 'app-confirme-email',
  template: `
    <div class="card auth-card">
      <span class="eyebrow">Quase lá</span>
      <h1>Confirme seu e-mail</h1>
      <p class="lead">
        Enviamos um link de confirmação para <strong>{{ email() }}</strong>. Abra o e-mail e clique no link
        para liberar o acesso.
      </p>
      @if (reenviado()) {
        <p class="hint">E-mail reenviado — se não chegar em alguns minutos, confira o spam.</p>
      }
      <button
        type="button"
        class="btn ghost block"
        style="margin-top: 12px"
        [disabled]="reenviando()"
        (click)="reenviar()"
      >
        {{ reenviando() ? 'Reenviando…' : 'Não recebi, reenviar' }}
      </button>
    </div>
  `,
})
export class ConfirmeEmail {
  readonly email = input.required<string>();

  private readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  protected readonly reenviando = signal(false);
  protected readonly reenviado = signal(false);

  constructor() {
    effect(() => {
      const login = this.store.login();
      if (!login) return;
      // Tokens e perfil chegam em eventos `storage` separados (ver `TokenStorage`
      // e `Store`) — pro paciente, `pacienteGuard` também exige `pacienteLogado()`
      // (vem do perfil), então espera os dois antes de navegar pra não cair de
      // volta na tela de acesso por ter chegado cedo demais.
      if (login.tipo === 'paciente' && !this.store.pacienteLogado()) return;
      this.toast.show('E-mail confirmado! Bem-vindo(a).');
      this.router.navigateByUrl(login.tipo === 'psicologa' ? '/psicologa' : '/paciente');
    });
  }

  protected async reenviar(): Promise<void> {
    this.reenviando.set(true);
    try {
      await this.store.reenviarVerificacao(this.email());
      this.reenviado.set(true);
      this.toast.show('Reenviamos o e-mail de confirmação.');
    } finally {
      this.reenviando.set(false);
    }
  }
}
