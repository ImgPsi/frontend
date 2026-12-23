import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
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
        <form (submit)="criar($event)" novalidate>
          @if (tentou() && erroServidor()) {
            <div class="alert-banner"><span class="ico">!</span><span>{{ erroServidor() }}</span></div>
          }
          @if (tentou() && erroAceite()) {
            <div class="alert-banner info"><span class="ico">i</span><span>{{ erroAceite() }}</span></div>
          }
          <label class="field" [class.invalid]="tentou() && erroNome()"><span>Nome completo <i class="req">*</i></span>
            <input #campoNome class="input" autocomplete="name" [value]="nome()" (input)="nome.set($any($event.target).value)" />
            @if (tentou() && erroNome()) { <p class="field-error">{{ erroNome() }}</p> }
          </label>
          <label class="field" [class.invalid]="tentou() && erroEmail()"><span>E-mail <i class="req">*</i></span>
            <input #campoEmail class="input" type="email" autocomplete="email" [value]="email()" (input)="email.set($any($event.target).value)" />
            @if (tentou() && erroEmail()) { <p class="field-error">{{ erroEmail() }}</p> }
          </label>
          <div class="row">
            <label class="field grow" [class.invalid]="tentou() && erroCpf()"><span>CPF <i class="req">*</i></span>
              <input #campoCpf class="input" inputmode="numeric" placeholder="000.000.000-00" [value]="cpf()" (input)="cpf.set(fmtCpf($any($event.target).value))" />
              @if (tentou() && erroCpf()) { <p class="field-error">{{ erroCpf() }}</p> }
            </label>
            <label class="field grow" [class.invalid]="tentou() && erroCrp()"><span>CRP <i class="req">*</i></span>
              <input #campoCrp class="input" placeholder="02/123456" [value]="crp()" (input)="crp.set($any($event.target).value)" />
              @if (tentou() && erroCrp()) { <p class="field-error">{{ erroCrp() }}</p> }
            </label>
          </div>
          @if (!(tentou() && erroCrp())) {
            <p class="hint">CRP no formato região/número (ex.: 02/123456). A conferência no cadastro do Conselho entra na versão final.</p>
          }
          <label class="field" [class.invalid]="tentou() && erroSenha()"><span>Senha <i class="req">*</i></span>
            <input #campoSenha class="input" type="password" autocomplete="new-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
            @if (tentou() && erroSenha()) { <p class="field-error">{{ erroSenha() }}</p> }
          </label>
          <label class="field" [class.invalid]="tentou() && erroSenha2()"><span>Confirmar senha <i class="req">*</i></span>
            <input #campoSenha2 class="input" type="password" autocomplete="new-password" [value]="senha2()" (input)="senha2.set($any($event.target).value)" />
            @if (tentou() && erroSenha2()) { <p class="field-error">{{ erroSenha2() }}</p> }
          </label>
          <label class="check-line">
            <input type="checkbox" [checked]="aceite()" (change)="aceite.set($any($event.target).checked)" />
            <span>Declaro que meu registro no CRP está ativo e aceito os termos de uso.</span>
          </label>
          <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
            @if (carregando()) { <span class="spinner"></span> }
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

  private readonly refNome = viewChild<ElementRef<HTMLInputElement>>('campoNome');
  private readonly refEmail = viewChild<ElementRef<HTMLInputElement>>('campoEmail');
  private readonly refCpf = viewChild<ElementRef<HTMLInputElement>>('campoCpf');
  private readonly refCrp = viewChild<ElementRef<HTMLInputElement>>('campoCrp');
  private readonly refSenha = viewChild<ElementRef<HTMLInputElement>>('campoSenha');
  private readonly refSenha2 = viewChild<ElementRef<HTMLInputElement>>('campoSenha2');

  protected readonly erroNome = computed(() => (this.nome().trim().split(/\s+/).length < 2 ? 'Informe o nome completo.' : ''));
  protected readonly erroEmail = computed(() => (!emailValido(this.email()) ? 'Informe um e-mail válido.' : ''));
  protected readonly erroCpf = computed(() => (!cpfValido(this.cpf()) ? 'CPF inválido.' : ''));
  protected readonly erroCrp = computed(() => (!crpValido(this.crp()) ? 'O CRP é obrigatório, no formato 02/123456.' : ''));
  protected readonly erroSenha = computed(() => (this.senha().length < 6 ? 'A senha precisa ter pelo menos 6 caracteres.' : ''));
  protected readonly erroSenha2 = computed(() => (this.senha() !== this.senha2() ? 'As senhas não conferem.' : ''));
  protected readonly erroAceite = computed(() => (!this.aceite() ? 'Confirme que o seu registro no CRP está ativo para continuar.' : ''));

  protected readonly formValido = computed(
    () =>
      !this.erroNome() &&
      !this.erroEmail() &&
      !this.erroCpf() &&
      !this.erroCrp() &&
      !this.erroSenha() &&
      !this.erroSenha2() &&
      !this.erroAceite(),
  );

  private focarPrimeiroInvalido(): void {
    const pares: Array<[string, ElementRef<HTMLInputElement> | undefined]> = [
      [this.erroNome(), this.refNome()],
      [this.erroEmail(), this.refEmail()],
      [this.erroCpf(), this.refCpf()],
      [this.erroCrp(), this.refCrp()],
      [this.erroSenha(), this.refSenha()],
      [this.erroSenha2(), this.refSenha2()],
    ];
    for (const [erro, ref] of pares) {
      if (erro && ref) {
        ref.nativeElement.focus();
        return;
      }
    }
  }

  protected async criar(ev: Event): Promise<void> {
    ev.preventDefault();
    this.tentou.set(true);
    this.erroServidor.set('');
    if (!this.formValido()) {
      this.focarPrimeiroInvalido();
      return;
    }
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
