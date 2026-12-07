import { Component, computed, inject, input, signal } from '@angular/core';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { diaMes, isoDate } from '../../data/util';
import { Band } from '../../shared/band';
import { DiaMesPipe, IniciaisPipe } from '../../shared/pipes';

const TEMAS = ['Ansiedade', 'Sono', 'Autoaceitação', 'Família', 'Trabalho', 'Relacionamentos', 'Luto'];

@Component({
  selector: 'app-prontuario',
  imports: [Band, IniciaisPipe, DiaMesPipe],
  templateUrl: './prontuario.html',
})
export class Prontuario {
  readonly id = input<string>('');
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly temas = TEMAS;
  protected readonly texto = signal('');
  protected readonly selecionados = signal<string[]>([]);

  protected readonly paciente = computed(() => this.store.paciente(this.id()));
  protected readonly notas = computed(() => [...(this.paciente()?.notas ?? [])].reverse());
  protected readonly numeroSessao = computed(() => (this.paciente()?.notas.length ?? 0) + 1);

  protected alternar(t: string): void {
    this.selecionados.update((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]));
  }

  protected salvar(): void {
    const p = this.paciente();
    if (!p || !this.texto().trim()) return;
    this.store.adicionarNota(p.id, this.texto().trim(), this.selecionados());
    this.texto.set('');
    this.selecionados.set([]);
    this.toast.show('Evolução salva no prontuário.');
  }

  protected quando(iso: string): string {
    return diaMes(isoDate(new Date(iso)));
  }
}
