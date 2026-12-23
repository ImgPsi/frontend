import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

/**
 * `/verificar-email/:uid/:token` — página que o link do e-mail de
 * confirmação abre. Só ela chama o backend (`POST`, não o `GET` que o
 * link em si usaria) — assim um scanner de e-mail corporativo que
 * "clica" no link sozinho não consome o token sem o usuário ver nada
 * (mesmo motivo de `convite.ts` separar a tela de info da ativação).
 */
@Component({
  selector: 'app-verificar-email',
  template: `
    <div class="auth-page">
      <div class="auth-top">
        <span class="logo"><span class="logo-mark">i</span> ImgPsi</span>
      </div>
      @if (confirmando()) {
        <div class="card auth-card empty">Confirmando seu e-mail…</div>
      } @else if (erro()) {
        <div class="card auth-card empty">
          <p>{{ erro() }}</p>
          <button type="button" class="btn" (click)="router.navigateByUrl('/entrar')">Ir para o login</button>
        </div>
      }
    </div>
  `,
})
export class VerificarEmail {
  readonly uid = input<string>('');
  readonly token = input<string>('');

  private readonly store = inject(Store);
  private readonly toast = inject(Toast);
  protected readonly router = inject(Router);

  protected readonly confirmando = signal(true);
  protected readonly erro = signal('');

  constructor() {
    effect(() => {
      const uid = this.uid();
      const token = this.token();
      this.confirmando.set(true);
      this.store.verificarEmail(uid, token).then((tipo) => {
        this.confirmando.set(false);
        if (!tipo) {
          this.erro.set('Link de confirmação inválido ou expirado. Faça login para reenviar um novo.');
          return;
        }
        this.toast.show('E-mail confirmado! Bem-vindo(a).');
        this.router.navigateByUrl(tipo === 'psicologa' ? '/psicologa' : '/paciente');
      });
    });
  }
}
