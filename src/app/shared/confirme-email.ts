import { Component, inject, input, signal } from '@angular/core';
import { Store } from '../data/store';
import { Toast } from '../data/toast';

/**
 * Cartão "confirme seu e-mail" — mostrado no lugar do formulário depois
 * de cadastro/autocadastro/ativação de convite, e também quando um login
 * é recusado por e-mail ainda não confirmado (ver
 * `docs/decisions/0001-confirmacao-de-email-obrigatoria.md` do backend).
 * Reaproveitado em `cadastro.ts`, `acesso-paciente.ts`, `convite.ts` e
 * `entrar.ts` em vez de repetir o mesmo bloco em cada tela.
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

  protected readonly reenviando = signal(false);
  protected readonly reenviado = signal(false);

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
