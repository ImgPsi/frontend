import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { emailValido } from '../../data/util';
import { ConfirmeEmail } from '../../shared/confirme-email';

@Component({
  selector: 'app-entrar',
  imports: [ConfirmeEmail],
  template: `
    <div class="auth-page">
      <aside class="auth-visual">
        <span class="logo-claro"><span class="mark">i</span> ImgPsi</span>
        <h2>Seu consultório inteiro em um só lugar</h2>
        <p>Blog personalizável, agenda, pagamento e nota fiscal automática — tudo o que psicólogas e psicólogos precisam para atender, sem planilha nem sistema avulso.</p>
        <ul>
          <li>Blog e agenda com a sua cara</li>
          <li>Pix, cartão e cobrança antecipada</li>
          <li>NFS-e e Receita Saúde automáticos</li>
          <li>Prontuário com LGPD e sala de vídeo</li>
        </ul>
      </aside>
      <div class="auth-form-side">
        <div class="auth-top">
          <button type="button" class="btn-voltar" (click)="ir('/')">&#8249; Início</button>
          <span class="grow"></span>
          <span class="logo"><span class="logo-mark">i</span> ImgPsi</span>
        </div>
        @if (naoVerificado(); as email) {
          <app-confirme-email [email]="email" />
        } @else {
          <div class="card auth-card">
            <h1>Entrar</h1>
            <p class="lead">Área da psicóloga e do psicólogo.</p>
            <form (submit)="entrar($event)" novalidate>
              @if (erro()) {
                <div class="alert-banner"><span class="ico">!</span><span>{{ erro() }}</span></div>
              }
              <label class="field" [class.invalid]="erroEmail()"><span>E-mail <i class="req">*</i></span>
                <input #campoEmail class="input" type="email" autocomplete="username" [value]="email()" (input)="email.set($any($event.target).value)" />
                @if (erroEmail()) { <p class="field-error">{{ erroEmail() }}</p> }
              </label>
              <label class="field" [class.invalid]="erroSenha()"><span>Senha <i class="req">*</i></span>
                <input #campoSenha class="input" type="password" autocomplete="current-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
                @if (erroSenha()) { <p class="field-error">{{ erroSenha() }}</p> }
              </label>
              @if (carregando()) {
                <p class="hint">Entrando… na primeira vez pode levar até um minuto (o servidor estava "dormindo").</p>
              }
              <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
                @if (carregando()) { <span class="spinner"></span> }
                {{ carregando() ? 'Entrando…' : 'Entrar' }}
              </button>
            </form>
            <button type="button" class="btn ghost block" style="margin-top: 6px" (click)="ir('/cadastro')">Ainda não tenho conta · Criar conta</button>
          </div>
        }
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
  protected readonly naoVerificado = signal<string | null>(null);
  protected readonly tentou = signal(false);

  protected readonly erroEmail = computed(() => (this.tentou() && !emailValido(this.email()) ? 'Informe um e-mail válido.' : ''));
  protected readonly erroSenha = computed(() => (this.tentou() && !this.senha() ? 'Informe sua senha.' : ''));

  protected async entrar(ev: Event): Promise<void> {
    ev.preventDefault();
    this.tentou.set(true);
    this.erro.set('');
    if (this.erroEmail() || this.erroSenha()) return;
    this.carregando.set(true);
    try {
      const resultado = await this.store.entrarPsicologa(this.email(), this.senha());
      if (resultado === 'ok') {
        this.toast.show(`Olá, ${this.store.site().nomeExibicao.split(' ')[0]}!`);
        this.router.navigateByUrl('/psicologa');
      } else if (resultado === 'nao_verificado') {
        this.naoVerificado.set(this.email().trim());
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
