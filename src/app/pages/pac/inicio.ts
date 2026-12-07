import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PACIENTE_DEMO_ID, Store } from '../../data/store';
import { Band } from '../../shared/band';
import { BrlPipe, DataCurtaPipe, DataLongaPipe, DiaMesPipe, QuandoPipe } from '../../shared/pipes';
import { todayIso } from '../../data/util';

@Component({
  selector: 'app-inicio-paciente',
  imports: [Band, RouterLink, BrlPipe, DataLongaPipe, DataCurtaPipe, DiaMesPipe, QuandoPipe],
  templateUrl: './inicio.html',
})
export class InicioPaciente {
  protected readonly store = inject(Store);
  private readonly router = inject(Router);

  protected readonly paciente = computed(() => this.store.paciente(PACIENTE_DEMO_ID));
  protected readonly primeiroNome = computed(() => (this.paciente()?.nome ?? 'Paciente').split(' ')[0]);

  protected readonly futuras = computed(() =>
    this.store
      .sessoesDoPaciente(PACIENTE_DEMO_ID)
      .filter((s) => s.status === 'agendada' && s.data >= todayIso()),
  );
  protected readonly proxima = computed(() => this.futuras()[0]);
  protected readonly pendentes = computed(() => this.futuras().filter((s) => !s.pago));
  protected readonly recibos = computed(() =>
    this.store.recibos().filter((r) => r.pacienteId === PACIENTE_DEMO_ID).slice(0, 2),
  );

  protected irPagar(): void {
    const p = this.pendentes()[0];
    this.router.navigate(p ? ['/paciente/pagar', p.id] : ['/paciente/pagar']);
  }
}
