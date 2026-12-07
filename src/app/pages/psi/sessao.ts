import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { diaMes, inicioSessao, isoDate } from '../../data/util';
import { Band } from '../../shared/band';
import { Icon } from '../../shared/icon';
import { DataLongaPipe, IniciaisPipe } from '../../shared/pipes';

export const TEMAS = ['Ansiedade', 'Sono', 'Autoaceitação', 'Família', 'Trabalho', 'Relacionamentos', 'Luto', 'Escola'];

/** Registro da evolução de UMA sessão (aberto pelo botão "Prontuário" da agenda). */
@Component({
  selector: 'app-sessao',
  imports: [Band, Icon, IniciaisPipe, DataLongaPipe],
  templateUrl: './sessao.html',
})
export class SessaoProntuario {
  readonly id = input<string>('');
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  protected readonly temas = TEMAS;
  protected readonly texto = signal('');
  protected readonly selecionados = signal<string[]>([]);

  protected readonly sessao = computed(() => this.store.sessao(this.id()));
  protected readonly paciente = computed(() => {
    const s = this.sessao();
    return s ? this.store.paciente(s.pacienteId) : undefined;
  });
  protected readonly registro = computed(() => this.paciente()?.notas.find((n) => n.sessaoId === this.id()));
  protected readonly anteriores = computed(() =>
    [...(this.paciente()?.notas ?? [])].filter((n) => n.sessaoId !== this.id()).reverse(),
  );
  protected readonly liberado = computed(() => {
    const s = this.sessao();
    return !!s && s.status !== 'cancelada' && inicioSessao(s.data, s.hora).getTime() <= Date.now();
  });

  protected alternar(t: string): void {
    this.selecionados.update((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  }

  protected salvar(): void {
    const p = this.paciente();
    if (!p || !this.texto().trim() || !this.liberado()) return;
    this.store.adicionarNota(p.id, this.texto().trim(), this.selecionados(), this.id());
    this.texto.set('');
    this.selecionados.set([]);
    this.toast.show('Evolução salva no prontuário.');
  }

  protected verTodos(): void {
    const p = this.paciente();
    if (p) this.router.navigate(['/psicologa/pacientes', p.id]);
  }

  protected quando(iso: string): string {
    return diaMes(isoDate(new Date(iso)));
  }
}
