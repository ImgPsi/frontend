import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

@Component({
  selector: 'app-convite',
  template: `
    <div class="auth-page">
      <div class="auth-top">
        <span class="logo"><span class="logo-mark">i</span> ImgPsi</span>
      </div>
      @if (info(); as i) {
        <div class="card auth-card">
          <div class="row">
            @if (i.psi.perfil.foto) {
              <img class="avatar" [src]="i.psi.perfil.foto" alt="" width="56" height="56" style="width: 56px; height: 56px" />
            }
            <div class="grow">
              <span class="eyebrow">Convite</span>
              <div class="strong">{{ i.psi.site.nomeExibicao }}</div>
              <div class="muted small">CRP {{ i.psi.perfil.crp }}</div>
            </div>
          </div>
          <h1 style="margin-top: 18px">Olá, {{ i.paciente.nome.split(' ')[0] }}!</h1>
          <p class="lead">
            {{ i.psi.site.nomeExibicao }} convidou você para acompanhar a sua terapia pelo ImgPsi: horários, pagamentos e recibos em um só lugar.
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
            <button type="submit" class="btn block" style="margin-top: 18px">Ativar meu acesso</button>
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

  protected readonly info = computed(() => this.store.conviteInfo(this.codigo()));
  protected readonly senha = signal('');
  protected readonly senha2 = signal('');
  protected readonly erro = signal('');

  protected ativar(ev: Event): void {
    ev.preventDefault();
    if (this.senha().length < 6) return this.erro.set('A senha precisa ter pelo menos 6 caracteres.');
    if (this.senha() !== this.senha2()) return this.erro.set('As senhas não conferem.');
    if (this.store.ativarConvite(this.codigo(), this.senha())) {
      this.toast.show('Acesso ativado! Bem-vindo(a).');
      this.router.navigateByUrl('/paciente');
    } else {
      this.erro.set('Não foi possível ativar este convite.');
    }
  }
}
