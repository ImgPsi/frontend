import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';

/**
 * `/verificar-email/:uid/:token` — página que o link do e-mail de
 * confirmação abre (na prática, numa aba nova). Só ela chama o backend
 * (`POST`, não o `GET` que o link em si usaria) — assim um scanner de
 * e-mail corporativo que "clica" no link sozinho não consome o token sem
 * o usuário ver nada (mesmo motivo de `convite.ts` separar a tela de
 * info da ativação).
 *
 * Depois de confirmar, só mostra o aviso de sucesso — não navega pro
 * painel sozinha. Quem clicou pode ter deixado a aba de cadastro/login
 * aberta, e é ela que detecta a confirmação (via `storage`, ver
 * `ConfirmeEmail`/`TokenStorage`) e navega sozinha; o botão "continuar
 * por aqui" cobre quem abriu o e-mail sem essa outra aba (ex.: no
 * celular).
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
      } @else {
        <div class="card auth-card empty">
          <h1>E-mail confirmado com sucesso</h1>
          <p class="lead">
            Pode fechar esta aba — se você deixou a tela de cadastro ou login aberta em outro lugar, ela já vai
            continuar sozinha.
          </p>
          <button type="button" class="btn block" style="margin-top: 12px" (click)="continuar()">
            Continuar por aqui
          </button>
        </div>
      }
    </div>
  `,
})
export class VerificarEmail {
  readonly uid = input<string>('');
  readonly token = input<string>('');

  private readonly store = inject(Store);
  protected readonly router = inject(Router);

  protected readonly confirmando = signal(true);
  protected readonly erro = signal('');
  private tipo: 'psicologa' | 'paciente' | null = null;

  constructor() {
    effect(() => {
      const uid = this.uid();
      const token = this.token();
      this.confirmando.set(true);
      this.erro.set('');
      this.store.verificarEmail(uid, token).then((tipo) => {
        this.confirmando.set(false);
        if (!tipo) {
          this.erro.set('Link de confirmação inválido ou expirado. Faça login para reenviar um novo.');
          return;
        }
        this.tipo = tipo;
      });
    });
  }

  protected continuar(): void {
    this.router.navigateByUrl(this.tipo === 'psicologa' ? '/psicologa' : '/paciente');
  }
}
