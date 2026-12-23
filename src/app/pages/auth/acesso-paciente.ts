import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { cpfValido, emailValido, formatarCpf, idade, telefoneValido } from '../../data/util';
import { ConfirmeEmail } from '../../shared/confirme-email';

/** Entrada do paciente: aparece quando ele clica em "Agendar" no blog de uma psicóloga. */
@Component({
  selector: 'app-acesso-paciente',
  imports: [ConfirmeEmail],
  template: `
    <div class="auth-page">
      @if (psi(); as p) {
        <div class="auth-form-side">
        <div class="auth-top">
          <button type="button" class="btn-voltar" (click)="router.navigate(['/site', p.site.slug])">&#8249; Voltar ao blog</button>
        </div>
        <div class="card auth-card">
          <div class="row">
            @if (p.perfil.foto) {
              <img class="avatar" [src]="p.perfil.foto" alt="" width="56" height="56" style="width: 56px; height: 56px" />
            }
            <div class="grow">
              <span class="eyebrow">Agendar com</span>
              <div class="strong">{{ p.site.nomeExibicao }}</div>
              <div class="muted small">CRP {{ p.perfil.crp }}</div>
            </div>
          </div>

          @if (naoVerificado(); as emailPendente) {
            <app-confirme-email [email]="emailPendente" />
          } @else {
          <div class="tabs">
            <button type="button" [class.on]="aba() === 'entrar'" (click)="aba.set('entrar')">Já tenho cadastro</button>
            <button type="button" [class.on]="aba() === 'cadastro'" (click)="aba.set('cadastro')">Primeira vez</button>
          </div>

          @if (aba() === 'entrar') {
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
                <p class="hint">Só um instante… na primeira vez pode levar até um minuto.</p>
              }
              <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
                {{ carregando() ? 'Entrando…' : 'Entrar e agendar' }}
              </button>
            </form>
            <p class="hint">Demonstração: rafael&#64;exemplo.com / demo123 <button type="button" class="link-btn" (click)="preencher()">Preencher</button></p>
          } @else if (contaCriada(); as emailCriado) {
            <app-confirme-email [email]="emailCriado" />
          } @else {
            <form (submit)="cadastrar($event)">
              <label class="field"><span>Nome completo <i class="req">*</i></span>
                <input class="input" autocomplete="name" [value]="nome()" (input)="nome.set($any($event.target).value)" />
              </label>
              <div class="row">
                <label class="field grow"><span>CPF <i class="req">*</i></span>
                  <input class="input" inputmode="numeric" [value]="cpf()" (input)="cpf.set(fmtCpf($any($event.target).value))" />
                </label>
                <label class="field grow"><span>Nascimento <i class="req">*</i></span>
                  <input class="input" type="date" [value]="nascimento()" (input)="nascimento.set($any($event.target).value)" />
                </label>
              </div>
              @if (menor()) {
                <div class="notice info small" style="margin-top: 12px">
                  <span class="ico primary">i</span>
                  <span>Menor de 18 anos: precisamos dos dados de um responsável (para o recibo e o consentimento).</span>
                </div>
                <div class="row">
                  <label class="field grow"><span>Nome do responsável <i class="req">*</i></span>
                    <input class="input" [value]="respNome()" (input)="respNome.set($any($event.target).value)" />
                  </label>
                  <label class="field grow"><span>CPF do responsável <i class="req">*</i></span>
                    <input class="input" inputmode="numeric" [value]="respCpf()" (input)="respCpf.set(fmtCpf($any($event.target).value))" />
                  </label>
                </div>
              }
              <label class="field"><span>WhatsApp <i class="req">*</i></span>
                <input class="input" type="tel" placeholder="(81) 99999-9999" [value]="telefone()" (input)="telefone.set($any($event.target).value)" />
              </label>
              <label class="field"><span>E-mail <i class="req">*</i></span>
                <input class="input" type="email" [value]="email()" (input)="email.set($any($event.target).value)" />
              </label>
              <label class="field"><span>Crie uma senha <i class="req">*</i></span>
                <input class="input" type="password" autocomplete="new-password" [value]="senha()" (input)="senha.set($any($event.target).value)" />
              </label>
              @if (tentou()) {
                @for (e of errosCadastro(); track e) {
                  <p class="erro">{{ e }}</p>
                }
              }
              <button type="submit" class="btn block" style="margin-top: 18px" [disabled]="carregando()">
                {{ carregando() ? 'Criando…' : 'Criar acesso e agendar' }}
              </button>
            </form>
            <p class="hint">Demonstração: os dados ficam só neste navegador. Não use sua senha real.</p>
          }
          }
        </div>
        </div>
      } @else {
        <div class="auth-form-side">
          <div class="card auth-card empty">Psicóloga não encontrada.</div>
        </div>
      }
    </div>
  `,
})
export class AcessoPaciente {
  readonly slug = input<string>('');
  private readonly store = inject(Store);
  protected readonly router = inject(Router);

  protected readonly psi = computed(() => this.store.psiPorSlug(this.slug()));
  protected readonly aba = signal<'entrar' | 'cadastro'>('entrar');

  protected readonly nome = signal('');
  protected readonly cpf = signal('');
  protected readonly nascimento = signal('');
  protected readonly telefone = signal('');
  protected readonly email = signal('');
  protected readonly senha = signal('');
  protected readonly respNome = signal('');
  protected readonly respCpf = signal('');
  protected readonly erro = signal('');
  protected readonly tentou = signal(false);
  protected readonly erroServidor = signal('');
  protected readonly carregando = signal(false);
  protected readonly naoVerificado = signal<string | null>(null);
  protected readonly contaCriada = signal<string | null>(null);

  protected readonly fmtCpf = formatarCpf;
  protected readonly menor = computed(() => !!this.nascimento() && idade(this.nascimento()) < 18);

  protected readonly errosCadastro = computed(() => {
    const e: string[] = [];
    if (this.nome().trim().split(/\s+/).length < 2) e.push('Informe o nome completo.');
    if (!cpfValido(this.cpf())) e.push('CPF inválido.');
    if (!this.nascimento()) e.push('Informe a data de nascimento.');
    if (this.menor()) {
      if (this.respNome().trim().split(/\s+/).length < 2) e.push('Informe o nome completo do responsável.');
      if (!cpfValido(this.respCpf())) e.push('CPF do responsável inválido.');
    }
    if (!telefoneValido(this.telefone())) e.push('Informe um WhatsApp com DDD.');
    if (!emailValido(this.email())) e.push('Informe um e-mail válido.');
    if (this.senha().length < 6) e.push('A senha precisa ter pelo menos 6 caracteres.');
    if (this.erroServidor()) e.push(this.erroServidor());
    return e;
  });

  constructor() {
    effect(() => {
      const p = this.psi();
      if (!p) return;
      this.store.focar(p.id);
      const l = this.store.login();
      // paciente já logado com esta psicóloga: vai direto para o agendamento
      if (l?.tipo === 'paciente' && l.psiId === p.id) this.router.navigateByUrl('/paciente/agendar');
    });
  }

  protected preencher(): void {
    this.email.set('rafael@exemplo.com');
    this.senha.set('demo123');
  }

  protected async entrar(ev: Event): Promise<void> {
    ev.preventDefault();
    const p = this.psi();
    if (!p) return;
    this.erro.set('');
    this.carregando.set(true);
    try {
      const resultado = await this.store.entrarPaciente(p.id, this.email(), this.senha());
      if (resultado === 'ok') {
        this.router.navigateByUrl('/paciente/agendar');
      } else if (resultado === 'nao_verificado') {
        this.naoVerificado.set(this.email().trim());
      } else {
        this.erro.set('E-mail ou senha incorretos.');
      }
    } finally {
      this.carregando.set(false);
    }
  }

  protected async cadastrar(ev: Event): Promise<void> {
    ev.preventDefault();
    this.tentou.set(true);
    this.erroServidor.set('');
    const p = this.psi();
    if (!p || this.errosCadastro().length) return;
    this.carregando.set(true);
    try {
      const resultado = await this.store.cadastrarPaciente(p.id, {
        nome: this.nome(),
        cpf: this.cpf(),
        nascimento: this.nascimento(),
        telefone: this.telefone(),
        email: this.email(),
        senha: this.senha(),
        responsavelNome: this.menor() ? this.respNome() : undefined,
        responsavelCpf: this.menor() ? this.respCpf() : undefined,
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
}
