import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Sessao } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { addDays, inicioSessao, isoDate, today } from '../../data/util';
import { Band } from '../../shared/band';
import { DataLongaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-agenda',
  imports: [Band, DataLongaPipe],
  templateUrl: './agenda.html',
})
export class Agenda {
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  /** Sessão sendo cancelada (abre a janela com o motivo). */
  protected readonly cancelando = signal<Sessao | null>(null);
  protected readonly motivo = signal('');

  protected readonly dias = computed(() => {
    const inicio = isoDate(today());
    const fim = isoDate(addDays(today(), 14));
    const sessoes = this.store.sessoes().filter((s) => s.data >= inicio && s.data <= fim);
    const mapa = new Map<string, Sessao[]>();
    for (const s of sessoes) mapa.set(s.data, [...(mapa.get(s.data) ?? []), s]);
    return [...mapa.entries()].map(([iso, lista]) => ({
      iso,
      sessoes: lista,
      ativas: lista.filter((s) => s.status !== 'cancelada').length,
    }));
  });

  protected nome(id: string): string {
    return this.store.paciente(id)?.nome ?? 'Paciente';
  }

  /** Só dá para marcar como realizada depois que a sessão começou. */
  protected jaComecou(s: Sessao): boolean {
    return inicioSessao(s.data, s.hora).getTime() <= Date.now();
  }

  protected prontuario(s: Sessao): void {
    this.router.navigate(['/psicologa/sessoes', s.id]);
  }

  protected realizada(s: Sessao): void {
    if (!this.jaComecou(s)) return;
    this.store.marcarRealizada(s.id);
    this.toast.show('Sessão marcada como realizada.');
  }

  protected abrirCancelamento(s: Sessao): void {
    this.motivo.set('');
    this.cancelando.set(s);
  }

  protected confirmarCancelamento(): void {
    const s = this.cancelando();
    const motivo = this.motivo().trim();
    if (!s || motivo.length < 5) return;
    this.store.cancelar(s.id, motivo);
    this.cancelando.set(null);
    this.toast.show(s.pago ? 'Sessão cancelada. O paciente será avisado sobre o reembolso.' : 'Sessão cancelada. O paciente será avisado.');
  }
}
