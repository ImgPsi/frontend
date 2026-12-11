import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

@Component({
  selector: 'app-entrar',
  template: `
    <div class="auth-page">
      <div class="auth-top">
        <button type="button" class="link-btn" (click)="ir('/')">&#8249; Início</button>
        <span class="grow"></span>
        <span class="logo"><span class="logo-mark">i</span> ImgPsi</span>
      </div>
      <div class="card auth-card">
        <h1>Entrar</h1>
        <p class="lead">Área da psicóloga e do psicólogo.</p>
        <form (submit)="entrar($event)">
          <label class="field"><span>E-mail</span>
            <input class="input" type="email" autocomplete="username" [value]="email()" (input)="email.set($any($event.target).value)" />
          </label>
          <label class="field"><span>Senha</span>
            <input class="input" type="password" autocomplete="current-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
          </label>
          @if (erro()) {
            <p class="erro">{{ erro() }}</p>
          }
          @if (carregando()) {
            <p class="hint">Entrando… na primeira vez pode levar até um minuto (o servidor estava "dormindo").</p>
          }
          <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
            {{ carregando() ? 'Entrando…' : 'Entrar' }}
          </button>
        </form>
        <button type="button" class="btn ghost block" style="margin-top: 6px" (click)="ir('/cadastro')">Ainda não tenho conta · Criar conta</button>
      </div>

      <div class="notice info small auth-card" style="margin-top: 14px">
        <span class="ico primary">i</span>
        <div class="grow">
          Demonstração: <strong>isabela&#64;exemplo.com</strong> / <strong>demo123</strong>. Não use sua senha real.
          <button type="button" class="link-btn" (click)="preencher()">Preencher</button>
        </div>
      </div>
    </div>
  `,
})
export class Entrar {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  protected readonly email = signal('');
  protected readonly senha = signal('');
  protected readonly erro = signal('');
  protected readonly carregando = signal(false);

  protected preencher(): void {
    this.email.set('isabela@exemplo.com');
    this.senha.set('demo123');
  }

  protected async entrar(ev: Event): Promise<void> {
    ev.preventDefault();
    this.erro.set('');
    this.carregando.set(true);
    try {
      if (await this.store.entrarPsicologa(this.email(), this.senha())) {
        this.toast.show(`Olá, ${this.store.site().nomeExibicao.split(' ')[0]}!`);
        this.router.navigateByUrl('/psicologa');
      } else {
        this.erro.set('E-mail ou senha incorretos.');
      }
    } finally {
      this.carregando.set(false);
    }
  }

  protected ir(url: string): void {
    this.router.navigateByUrl(url);
  }
}
