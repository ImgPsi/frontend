import { Component, computed, inject, signal } from '@angular/core';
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
        <form class="card" (submit)="salvar($event)">
          <label class="field"><span>Nome completo <i class="req">*</i></span>
            <input class="input" [value]="nome()" (input)="nome.set($any($event.target).value)" />
          </label>
          <div class="row">
            <label class="field grow"><span>CPF <i class="req">*</i></span>
              <input class="input" inputmode="numeric" placeholder="000.000.000-00" [value]="cpf()" (input)="cpf.set(fmtCpf($any($event.target).value))" />
            </label>
            <label class="field grow"><span>Nascimento <i class="req">*</i></span>
              <input class="input" type="date" [value]="nascimento()" (input)="nascimento.set($any($event.target).value)" />
            </label>
          </div>
          @if (menor()) {
            <div class="notice info small" style="margin-top: 12px">
              <span class="ico primary">i</span>
              <span>Paciente menor de 18 anos: informe o responsável (consentimento e recibo em nome dele).</span>
            </div>
            <div class="row">
              <label class="field grow"><span>Responsável <i class="req">*</i></span>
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
          @if (tentou()) {
            @for (e of erros(); track e) {
              <p class="erro">{{ e }}</p>
            }
          }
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

  protected readonly erros = computed(() => {
    const e: string[] = [];
    if (this.nome().trim().split(/\s+/).length < 2) e.push('Informe o nome completo.');
    if (!cpfValido(this.cpf())) e.push('CPF inválido.');
    else if (this.store.pacientes().some((p) => p.cpf === this.cpf())) e.push('Já existe um paciente com esse CPF.');
    if (!this.nascimento()) e.push('Informe a data de nascimento.');
    if (this.menor()) {
      if (this.respNome().trim().split(/\s+/).length < 2) e.push('Informe o nome completo do responsável.');
      if (!cpfValido(this.respCpf())) e.push('CPF do responsável inválido.');
    }
    if (!telefoneValido(this.telefone())) e.push('Informe um WhatsApp com DDD.');
    if (!emailValido(this.email())) e.push('Informe um e-mail válido.');
    return e;
  });

  protected salvar(ev: Event): void {
    ev.preventDefault();
    this.tentou.set(true);
    if (this.erros().length) return;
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
