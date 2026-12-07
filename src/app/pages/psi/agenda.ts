import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { addDays, isoDate, today } from '../../data/util';
import { Band } from '../../shared/band';
import { DataLongaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-agenda',
  imports: [Band, RouterLink, DataLongaPipe],
  template: `
    <app-band titulo="Agenda" subtitulo="Próximos 14 dias" />
    <main class="content">
      @for (dia of dias(); track dia.iso) {
        <h2 class="section-title">{{ dia.iso | dataLonga }} <span class="muted small">{{ dia.sessoes.length }} {{ dia.sessoes.length === 1 ? 'sessão' : 'sessões' }}</span></h2>
        @for (s of dia.sessoes; track s.id) {
          <div class="card">
            <div class="row">
              <span class="time-box">{{ s.hora }}</span>
              <div class="grow">
                <div class="strong small">{{ nome(s.pacienteId) }}</div>
                <div class="muted small">{{ s.formato }} · {{ s.pago ? 'pago' : 'pagamento pendente' }}</div>
              </div>
              @if (s.status === 'realizada') {
                <span class="badge pos">Realizada</span>
              } @else if (!s.pago) {
                <span class="badge alert">A pagar</span>
              }
            </div>
            <div class="row" style="margin-top: 10px; gap: 4px">
              <a class="link-btn" [routerLink]="['/psicologa/pacientes', s.pacienteId]">Prontuário</a>
              @if (s.status === 'agendada') {
                <button type="button" class="link-btn" (click)="realizada(s.id)">Marcar como realizada</button>
              }
            </div>
          </div>
        }
      } @empty {
        <div class="card empty">Nenhuma sessão nos próximos 14 dias.</div>
      }
      <div class="notice info small" style="margin-top: 16px">
        <span class="ico primary">i</span>
        <span>Os pacientes marcam sozinhos nos horários livres; os lembretes saem por WhatsApp/e-mail 24h antes.</span>
      </div>
    </main>
  `,
})
export class Agenda {
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly dias = computed(() => {
    const inicio = isoDate(today());
    const fim = isoDate(addDays(today(), 14));
    const sessoes = this.store.sessoes().filter((s) => s.status !== 'cancelada' && s.data >= inicio && s.data <= fim);
    const mapa = new Map<string, typeof sessoes>();
    for (const s of sessoes) mapa.set(s.data, [...(mapa.get(s.data) ?? []), s]);
    return [...mapa.entries()].map(([iso, lista]) => ({ iso, sessoes: lista }));
  });

  protected nome(id: string): string {
    return this.store.paciente(id)?.nome ?? 'Paciente';
  }

  protected realizada(id: string): void {
    this.store.marcarRealizada(id);
    this.toast.show('Sessão marcada como realizada.');
  }
}
