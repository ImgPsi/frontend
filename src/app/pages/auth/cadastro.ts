import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { cpfValido, crpValido, emailValido, formatarCpf } from '../../data/util';
import { ConfirmeEmail } from '../../shared/confirme-email';

@Component({
  selector: 'app-cadastro',
  imports: [ConfirmeEmail],
  template: `
    <div class="auth-page">
      <aside class="auth-visual">
        <span class="logo-claro"><span class="mark">i</span> ImgPsi</span>
        <h2>Crie sua conta em poucos minutos</h2>
        <p>Comece grátis: monte o seu blog, defina os seus horários e já receba pacientes com agenda, pagamento e nota fiscal integrados.</p>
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
      @if (contaCriada(); as email) {
        <app-confirme-email [email]="email" />
      } @else {
      <div class="card auth-card">
        <h1>Criar conta</h1>
        <p class="lead">Para psicólogas e psicólogos com registro ativo no CRP.</p>
        <form (submit)="criar($event)">
          <label class="field"><span>Nome completo <i class="req">*</i></span>
            <input class="input" autocomplete="name" [value]="nome()" (input)="nome.set($any($event.target).value)" />
          </label>
          <label class="field"><span>E-mail <i class="req">*</i></span>
            <input class="input" type="email" autocomplete="email" [value]="email()" (input)="email.set($any($event.target).value)" />
          </label>
          <div class="row">
            <label class="field grow"><span>CPF <i class="req">*</i></span>
              <input class="input" inputmode="numeric" placeholder="000.000.000-00" [value]="cpf()" (input)="cpf.set(fmtCpf($any($event.target).value))" />
            </label>
            <label class="field grow"><span>CRP <i class="req">*</i></span>
              <input class="input" placeholder="02/123456" [value]="crp()" (input)="crp.set($any($event.target).value)" />
            </label>
          </div>
          <p class="hint">CRP no formato região/número (ex.: 02/123456). A conferência no cadastro do Conselho entra na versão final.</p>
          <label class="field"><span>Senha <i class="req">*</i></span>
            <input class="input" type="password" autocomplete="new-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
          </label>
          <label class="field"><span>Confirmar senha <i class="req">*</i></span>
            <input class="input" type="password" autocomplete="new-password" [value]="senha2()" (input)="senha2.set($any($event.target).value)" />
          </label>
          <label class="check-line">
            <input type="checkbox" [checked]="aceite()" (change)="aceite.set($any($event.target).checked)" />
            <span>Declaro que meu registro no CRP está ativo e aceito os termos de uso.</span>
          </label>
          @if (tentou() && erros().length) {
            @for (e of erros(); track e) {
              <p class="erro">{{ e }}</p>
            }
          }
          <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
            {{ carregando() ? 'Criando…' : 'Criar minha conta' }}
          </button>
        </form>
        <button type="button" class="btn ghost block" style="margin-top: 6px" (click)="ir('/entrar')">Já tenho conta · Entrar</button>
      </div>
      <p class="hint auth-card" style="text-align: center">Demonstração: os dados ficam só neste navegador. Não use sua senha real.</p>
      }
      </div>
    </div>
  `,
})
export class Cadastro {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  protected readonly nome = signal('');
  protected readonly email = signal('');
  protected readonly cpf = signal('');
  protected readonly crp = signal('');
  protected readonly senha = signal('');
  protected readonly senha2 = signal('');
  protected readonly aceite = signal(false);
  protected readonly tentou = signal(false);
  protected readonly erroServidor = signal('');
  protected readonly carregando = signal(false);
  protected readonly contaCriada = signal<string | null>(null);

  protected readonly fmtCpf = formatarCpf;

  protected readonly erros = computed(() => {
    const e: string[] = [];
    if (this.nome().trim().split(/\s+/).length < 2) e.push('Informe o nome completo.');
    if (!emailValido(this.email())) e.push('Informe um e-mail válido.');
    if (!cpfValido(this.cpf())) e.push('CPF inválido.');
    if (!crpValido(this.crp())) e.push('O CRP é obrigatório, no formato 02/123456.');
    if (this.senha().length < 6) e.push('A senha precisa ter pelo menos 6 caracteres.');
    if (this.senha() !== this.senha2()) e.push('As senhas não conferem.');
    if (!this.aceite()) e.push('Confirme que o seu registro no CRP está ativo.');
    if (this.erroServidor()) e.push(this.erroServidor());
    return e;
  });

  protected async criar(ev: Event): Promise<void> {
    ev.preventDefault();
    this.tentou.set(true);
    this.erroServidor.set('');
    if (this.erros().length) return;
    this.carregando.set(true);
    try {
      const resultado = await this.store.cadastrarPsicologa({
        nomeCompleto: this.nome(),
        email: this.email(),
        cpf: this.cpf(),
        crp: this.crp(),
        senha: this.senha(),
      });
      if (!resultado.ok) {
        this.erroServidor.set(resultado.erro);
        return;
      }
      this.contaCriada.set(resultado.verificado ? this.email().trim() : resultado.email);
    } finally {
      this.carregando.set(false);
    }
  }

  protected ir(url: string): void {
    this.router.navigateByUrl(url);
  }
}
