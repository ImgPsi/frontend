import { Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { ConfirmeEmail } from '../../shared/confirme-email';

/**
 * `i.psicologa`/`i.paciente` vêm da API de verdade (Fase 1) — por isso só
 * têm nome completo e CRP, sem foto nem nome de exibição do blog (isso é
 * personalização do site, Fase 3).
 */
@Component({
  selector: 'app-convite',
  imports: [ConfirmeEmail],
  template: `
    <div class="auth-page">
      <div class="auth-top">
        <span class="logo"><span class="logo-mark">i</span> ImgPsi</span>
      </div>
      @if (carregando()) {
        <div class="card auth-card empty">Carregando convite…</div>
      } @else if (contaCriada(); as emailPendente) {
        <app-confirme-email [email]="emailPendente" />
      } @else if (info(); as i) {
        <div class="card auth-card">
          <span class="eyebrow">Convite</span>
          <div class="strong">{{ i.psicologa.nomeCompleto }}</div>
          <div class="muted small">CRP {{ i.psicologa.crp }}</div>
          <h1 style="margin-top: 18px">Olá, {{ i.paciente.nome.split(' ')[0] }}!</h1>
          <p class="lead">
            {{ i.psicologa.nomeCompleto }} convidou você para acompanhar a sua terapia pelo ImgPsi: horários,
            pagamentos e recibos em um só lugar.
          </p>
          <form (submit)="ativar($event)">
            <label class="field"><span>Seu e-mail</span>
              <input class="input" [value]="i.paciente.email" disabled />
            </label>
            <label class="field"><span>Crie uma senha</span>
              <input class="input" type="password" autocomplete="new-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
            </label>
            <label class="field"><span>Confirme a senha</span>
              <input class="input" type="password" autocomplete="new-password" [value]="senha2()" (input)="senha2.set($any($event.target).value)" />
            </label>
            @if (erro()) {
              <p class="erro">{{ erro() }}</p>
            }
            <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="ativando()">
              {{ ativando() ? 'Ativando…' : 'Ativar meu acesso' }}
            </button>
          </form>
        </div>
        <p class="hint auth-card" style="text-align: center">Demonstração: não use sua senha real.</p>
      } @else {
        <div class="card auth-card empty">
          <p>Este convite não é válido ou já foi usado.</p>
          <button type="button" class="btn" (click)="router.navigateByUrl('/')">Ir para o início</button>
        </div>
      }
    </div>
  `,
})
export class Convite {
  readonly codigo = input<string>('');
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);
  protected readonly router = inject(Router);

  protected readonly info = signal<Awaited<ReturnType<Store['conviteInfo']>>>(undefined);
  protected readonly carregando = signal(true);
  protected readonly ativando = signal(false);
  protected readonly senha = signal('');
  protected readonly senha2 = signal('');
  protected readonly erro = signal('');
  protected readonly contaCriada = signal<string | null>(null);

  constructor() {
    effect(() => {
      const codigo = this.codigo();
      this.carregando.set(true);
      this.store.conviteInfo(codigo).then((info) => {
        this.info.set(info);
        this.carregando.set(false);
      });
    });
  }

  protected async ativar(ev: Event): Promise<void> {
    ev.preventDefault();
    if (this.senha().length < 6) return this.erro.set('A senha precisa ter pelo menos 6 caracteres.');
    if (this.senha() !== this.senha2()) return this.erro.set('As senhas não conferem.');
    this.erro.set('');
    this.ativando.set(true);
    try {
      const resultado = await this.store.ativarConvite(this.codigo(), this.senha());
      if (!resultado.ok) {
        this.erro.set(resultado.erro);
        return;
      }
      if (resultado.verificado) {
        this.toast.show('Acesso ativado! Bem-vindo(a).');
        this.router.navigateByUrl('/paciente');
      } else {
        this.contaCriada.set(resultado.email);
      }
    } finally {
      this.ativando.set(false);
    }
  }
}
