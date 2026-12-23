import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { cpfValido, emailValido, formatarCpf, idade, telefoneValido } from '../../data/util';
import { Band } from '../../shared/band';
import { ConviteAcoes } from './convite-acoes';

@Component({
  selector: 'app-novo-paciente',
  imports: [Band, ConviteAcoes],
  template: `
    <app-band titulo="Novo paciente" subtitulo="Dados básicos para agenda, recibos e prontuário" voltarPara="/psicologa/pacientes" />
    <main class="content">
      @if (criadoId(); as id) {
        @if (store.paciente(id); as p) {
          <div class="card">
            <div class="row">
              <span class="ico pos" style="width: 34px; height: 34px; font-size: 16px">&#10003;</span>
              <div class="grow">
                <div class="strong">{{ p.nome }} foi cadastrado(a)</div>
                <div class="muted small">Envie o link para o paciente criar a senha e acessar a plataforma.</div>
              </div>
            </div>
            <app-convite-acoes [paciente]="p" />
          </div>
          <p class="hint" style="padding: 0 4px">Pelo link, o paciente agenda, paga e baixa os recibos sozinho. O link vale até ser usado.</p>
          <div class="actions">
            <button type="button" class="btn outline" (click)="router.navigate(['/psicologa/pacientes', id])">Ver paciente</button>
            <button type="button" class="btn ghost" (click)="novo()">Cadastrar outro</button>
          </div>
        }
      } @else {
        <form class="card" (submit)="salvar($event)" novalidate>
          @if (tentou() && erroCpfDuplicado()) {
            <div class="alert-banner"><span class="ico">!</span><span>{{ erroCpfDuplicado() }}</span></div>
          }
          <label class="field" [class.invalid]="tentou() && erroNome()"><span>Nome completo <i class="req">*</i></span>
            <input #campoNome class="input" [value]="nome()" (input)="nome.set($any($event.target).value)" />
            @if (tentou() && erroNome()) { <p class="field-error">{{ erroNome() }}</p> }
          </label>
          <div class="row">
            <label class="field grow" [class.invalid]="tentou() && (erroCpf() || erroCpfDuplicado())"><span>CPF <i class="req">*</i></span>
              <input #campoCpf class="input" inputmode="numeric" placeholder="000.000.000-00" [value]="cpf()" (input)="cpf.set(fmtCpf($any($event.target).value))" />
              @if (tentou() && erroCpf()) { <p class="field-error">{{ erroCpf() }}</p> }
            </label>
            <label class="field grow" [class.invalid]="tentou() && erroNascimento()"><span>Nascimento <i class="req">*</i></span>
              <input #campoNascimento class="input" type="date" [value]="nascimento()" (input)="nascimento.set($any($event.target).value)" />
              @if (tentou() && erroNascimento()) { <p class="field-error">{{ erroNascimento() }}</p> }
            </label>
          </div>
          @if (menor()) {
            <div class="notice info small" style="margin-top: 12px">
              <span class="ico primary">i</span>
              <span>Paciente menor de 18 anos: informe o responsável (consentimento e recibo em nome dele).</span>
            </div>
            <div class="row">
              <label class="field grow" [class.invalid]="tentou() && erroRespNome()"><span>Responsável <i class="req">*</i></span>
                <input #campoRespNome class="input" [value]="respNome()" (input)="respNome.set($any($event.target).value)" />
                @if (tentou() && erroRespNome()) { <p class="field-error">{{ erroRespNome() }}</p> }
              </label>
              <label class="field grow" [class.invalid]="tentou() && erroRespCpf()"><span>CPF do responsável <i class="req">*</i></span>
                <input #campoRespCpf class="input" inputmode="numeric" [value]="respCpf()" (input)="respCpf.set(fmtCpf($any($event.target).value))" />
                @if (tentou() && erroRespCpf()) { <p class="field-error">{{ erroRespCpf() }}</p> }
              </label>
            </div>
          }
          <label class="field" [class.invalid]="tentou() && erroTelefone()"><span>WhatsApp <i class="req">*</i></span>
            <input #campoTelefone class="input" type="tel" placeholder="(81) 99999-9999" [value]="telefone()" (input)="telefone.set($any($event.target).value)" />
            @if (tentou() && erroTelefone()) { <p class="field-error">{{ erroTelefone() }}</p> }
          </label>
          <label class="field" [class.invalid]="tentou() && erroEmail()"><span>E-mail <i class="req">*</i></span>
            <input #campoEmail class="input" type="email" [value]="email()" (input)="email.set($any($event.target).value)" />
            @if (tentou() && erroEmail()) { <p class="field-error">{{ erroEmail() }}</p> }
          </label>
          <button type="submit" class="btn block" style="margin-top: 18px">Cadastrar e gerar link de acesso</button>
        </form>
      }
    </main>
  `,
})
export class NovoPacientePage {
  protected readonly store = inject(Store);
  protected readonly router = inject(Router);

  protected readonly nome = signal('');
  protected readonly cpf = signal('');
  protected readonly nascimento = signal('');
  protected readonly telefone = signal('');
  protected readonly email = signal('');
  protected readonly respNome = signal('');
  protected readonly respCpf = signal('');
  protected readonly tentou = signal(false);
  protected readonly criadoId = signal<string | null>(null);

  protected readonly fmtCpf = formatarCpf;
  protected readonly menor = computed(() => !!this.nascimento() && idade(this.nascimento()) < 18);

  private readonly refNome = viewChild<ElementRef<HTMLInputElement>>('campoNome');
  private readonly refCpf = viewChild<ElementRef<HTMLInputElement>>('campoCpf');
  private readonly refNascimento = viewChild<ElementRef<HTMLInputElement>>('campoNascimento');
  private readonly refRespNome = viewChild<ElementRef<HTMLInputElement>>('campoRespNome');
  private readonly refRespCpf = viewChild<ElementRef<HTMLInputElement>>('campoRespCpf');
  private readonly refTelefone = viewChild<ElementRef<HTMLInputElement>>('campoTelefone');
  private readonly refEmail = viewChild<ElementRef<HTMLInputElement>>('campoEmail');

  /** Erros de campo (formato) — ficam sob o próprio input. */
  protected readonly erroNome = computed(() => (this.nome().trim().split(/\s+/).length < 2 ? 'Informe o nome completo.' : ''));
  protected readonly erroCpf = computed(() => (!cpfValido(this.cpf()) ? 'CPF inválido.' : ''));
  protected readonly erroNascimento = computed(() => (!this.nascimento() ? 'Informe a data de nascimento.' : ''));
  protected readonly erroRespNome = computed(() =>
    this.menor() && this.respNome().trim().split(/\s+/).length < 2 ? 'Informe o nome completo do responsável.' : '',
  );
  protected readonly erroRespCpf = computed(() => (this.menor() && !cpfValido(this.respCpf()) ? 'CPF do responsável inválido.' : ''));
  protected readonly erroTelefone = computed(() => (!telefoneValido(this.telefone()) ? 'Informe um WhatsApp com DDD.' : ''));
  protected readonly erroEmail = computed(() => (!emailValido(this.email()) ? 'Informe um e-mail válido.' : ''));

  /** Erro de regra de negócio (não é de formato de campo) — vai no alerta global, não embaixo do input. */
  protected readonly erroCpfDuplicado = computed(() =>
    cpfValido(this.cpf()) && this.store.pacientes().some((p) => p.cpf === this.cpf()) ? 'Já existe um paciente com esse CPF.' : '',
  );

  protected readonly formValido = computed(
    () =>
      !this.erroNome() &&
      !this.erroCpf() &&
      !this.erroCpfDuplicado() &&
      !this.erroNascimento() &&
      !this.erroRespNome() &&
      !this.erroRespCpf() &&
      !this.erroTelefone() &&
      !this.erroEmail(),
  );

  private focarPrimeiroInvalido(): void {
    const pares: Array<[string, ElementRef<HTMLInputElement> | undefined]> = [
      [this.erroNome(), this.refNome()],
      [this.erroCpf() || this.erroCpfDuplicado(), this.refCpf()],
      [this.erroNascimento(), this.refNascimento()],
      [this.erroRespNome(), this.refRespNome()],
      [this.erroRespCpf(), this.refRespCpf()],
      [this.erroTelefone(), this.refTelefone()],
      [this.erroEmail(), this.refEmail()],
    ];
    for (const [erro, ref] of pares) {
      if (erro && ref) {
        ref.nativeElement.focus();
        return;
      }
    }
  }

  protected salvar(ev: Event): void {
    ev.preventDefault();
    this.tentou.set(true);
    if (!this.formValido()) {
      this.focarPrimeiroInvalido();
      return;
    }
    const { id } = this.store.adicionarPaciente({
      nome: this.nome(),
      cpf: this.cpf(),
      nascimento: this.nascimento(),
      telefone: this.telefone(),
      email: this.email(),
      responsavelNome: this.menor() ? this.respNome().trim() : undefined,
      responsavelCpf: this.menor() ? this.respCpf() : undefined,
    });
    this.criadoId.set(id);
  }

  protected novo(): void {
    for (const s of [this.nome, this.cpf, this.nascimento, this.telefone, this.email, this.respNome, this.respCpf]) s.set('');
    this.tentou.set(false);
    this.criadoId.set(null);
  }
}
