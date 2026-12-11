import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Modalidade, Perfil } from '../../data/models';
import { DIAS_SEMANA, Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { lerImagem } from '../../data/imagem';
import { cpfValido, crpValido, emailValido, formatarCpf, soDigitos, telefoneValido } from '../../data/util';
import { Band } from '../../shared/band';
import { Icon } from '../../shared/icon';
import { IniciaisPipe } from '../../shared/pipes';

type CampoPerfil = 'nomeCompleto' | 'cpf' | 'email' | 'telefone' | 'crp' | 'cnpj' | 'cep' | 'endereco';

@Component({
  selector: 'app-config',
  imports: [Band, Icon, IniciaisPipe],
  templateUrl: './config.html',
  styleUrl: './config.css',
})
export class Config {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  protected readonly diasOrdem = [1, 2, 3, 4, 5, 6, 0];
  protected readonly nomesDias = DIAS_SEMANA;
  protected readonly fmtCpf = formatarCpf;

  protected readonly aba = signal<'perfil' | 'atendimento' | 'horarios' | 'conta'>('perfil');

  // ---------- dados pessoais (rascunho) ----------
  protected readonly dados = signal<Perfil>({ ...this.store.perfil() });
  protected readonly tentouDados = signal(false);
  protected readonly errosDados = computed(() => {
    const d = this.dados();
    const e: string[] = [];
    if (d.nomeCompleto.trim().split(/\s+/).length < 2) e.push('Informe o nome completo.');
    if (!cpfValido(d.cpf)) e.push('CPF inválido.');
    if (!emailValido(d.email)) e.push('E-mail inválido.');
    if (d.telefone && !telefoneValido(d.telefone)) e.push('Telefone inválido (use DDD).');
    if (!crpValido(d.crp)) e.push('CRP obrigatório, no formato 02/123456.');
    if (d.cnpj && soDigitos(d.cnpj).length !== 14) e.push('CNPJ precisa ter 14 dígitos.');
    if (d.cep && soDigitos(d.cep).length !== 8) e.push('CEP precisa ter 8 dígitos.');
    return e;
  });

  // ---------- atendimento (rascunho) ----------
  protected readonly modalidade = signal<Modalidade>(this.store.atendimento().modalidade);
  protected readonly duracao = signal(String(this.store.atendimento().duracao));
  protected readonly valorSessao = signal(String(this.store.atendimento().valorSessao));
  protected readonly valorPacote = signal(String(this.store.atendimento().valorPacote));
  protected readonly atendOk = computed(
    () => this.num(this.duracao()) >= 20 && this.num(this.valorSessao()) > 0 && this.num(this.valorPacote()) > 0,
  );

  // ---------- disponibilidade (rascunho) ----------
  protected readonly horarios = signal<string[][]>(this.store.atendimento().horarios.map((d) => [...d]));
  protected readonly novoHorario = signal<string[]>(['09:00', '09:00', '09:00', '09:00', '09:00', '09:00', '09:00']);

  // ---------- senha ----------
  protected readonly senhaAtual = signal('');
  protected readonly senhaNova = signal('');
  protected readonly senhaNova2 = signal('');
  protected readonly erroSenha = signal('');

  protected campo(campo: CampoPerfil, valor: string): void {
    this.dados.update((d) => {
      const novo = { ...d };
      novo[campo] = campo === 'cpf' ? formatarCpf(valor) : valor;
      return novo;
    });
  }

  protected salvarDados(): void {
    this.tentouDados.set(true);
    if (this.errosDados().length) return;
    const d = this.dados();
    this.store.atualizarPerfil({ ...d, crp: d.crp.trim().replace(/^CRP[\s-]*/i, ''), foto: this.store.perfil().foto, senha: this.store.perfil().senha });
    this.tentouDados.set(false);
    this.toast.show('Dados salvos.');
  }

  protected async trocarFoto(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    this.store.atualizarPerfil({ foto: await lerImagem(arquivo, 900) });
    input.value = '';
    this.toast.show('Foto atualizada.');
  }

  protected removerFoto(): void {
    this.store.atualizarPerfil({ foto: '' });
  }

  private num(v: string): number {
    const n = Number(v.replace(',', '.'));
    return Number.isNaN(n) ? 0 : n;
  }

  protected salvarAtendimento(): void {
    if (!this.atendOk()) return;
    this.store.atualizarAtendimento({
      modalidade: this.modalidade(),
      duracao: this.num(this.duracao()),
      valorSessao: this.num(this.valorSessao()),
      valorPacote: this.num(this.valorPacote()),
    });
    this.toast.show('Atendimento salvo.');
  }

  protected alternarDia(dia: number): void {
    this.horarios.update((h) => h.map((l, i) => (i === dia ? (l.length ? [] : ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00']) : l)));
  }

  protected removerHorario(dia: number, hora: string): void {
    this.horarios.update((h) => h.map((l, i) => (i === dia ? l.filter((x) => x !== hora) : l)));
  }

  protected definirNovo(dia: number, hora: string): void {
    this.novoHorario.update((n) => n.map((x, i) => (i === dia ? hora : x)));
  }

  protected adicionarHorario(dia: number): void {
    const hora = this.novoHorario()[dia];
    if (!/^\d{2}:\d{2}$/.test(hora)) return;
    this.horarios.update((h) => h.map((l, i) => (i === dia && !l.includes(hora) ? [...l, hora].sort() : l)));
  }

  protected copiarSegunda(): void {
    const seg = this.horarios()[1];
    this.horarios.update((h) => h.map((l, i) => (i >= 1 && i <= 5 ? [...seg] : l)));
  }

  protected salvarHorarios(): void {
    this.store.atualizarAtendimento({ horarios: this.horarios() });
    this.toast.show('Horários salvos. Os pacientes já veem a nova disponibilidade.');
  }

  protected async trocarSenha(): Promise<void> {
    this.erroSenha.set('');
    if (this.senhaNova().length < 6) return this.erroSenha.set('A nova senha precisa ter pelo menos 6 caracteres.');
    if (this.senhaNova() !== this.senhaNova2()) return this.erroSenha.set('As senhas novas não conferem.');
    if (!(await this.store.trocarSenha(this.senhaAtual(), this.senhaNova()))) {
      return this.erroSenha.set('Senha atual incorreta.');
    }
    this.senhaAtual.set('');
    this.senhaNova.set('');
    this.senhaNova2.set('');
    this.toast.show('Senha alterada.');
  }

  protected sair(): void {
    this.store.sair();
    this.router.navigateByUrl('/entrar');
  }

  protected restaurar(): void {
    this.store.restaurarDemo();
    this.router.navigateByUrl('/');
    this.toast.show('Dados de demonstração restaurados.');
  }
}
