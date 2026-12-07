import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { todayIso } from '../../data/util';
import { Band } from '../../shared/band';
import { Bell } from '../../shared/bell';
import { Icon } from '../../shared/icon';
import { BrlPipe, DataCurtaPipe, DataLongaPipe, DiaMesPipe, QuandoPipe } from '../../shared/pipes';

@Component({
  selector: 'app-inicio-paciente',
  imports: [Band, Bell, Icon, RouterLink, BrlPipe, DataLongaPipe, DataCurtaPipe, DiaMesPipe, QuandoPipe],
  templateUrl: './inicio.html',
})
export class InicioPaciente {
  protected readonly store = inject(Store);
  private readonly router = inject(Router);

  protected readonly paciente = computed(() => this.store.pacienteLogado());
  protected readonly primeiroNome = computed(() => (this.paciente()?.nome ?? 'Paciente').split(' ')[0]);

  private readonly minhas = computed(() => {
    const id = this.paciente()?.id;
    return id ? this.store.sessoesDoPaciente(id) : [];
  });
  protected readonly futuras = computed(() => this.minhas().filter((s) => s.status === 'agendada' && s.data >= todayIso()));
  protected readonly canceladas = computed(() =>
    this.minhas().filter((s) => s.status === 'cancelada' && s.data >= todayIso()),
  );
  protected readonly proxima = computed(() => this.futuras()[0]);
  protected readonly pendentes = computed(() => this.futuras().filter((s) => !s.pago));
  protected readonly recibos = computed(() =>
    this.store.recibos().filter((r) => r.pacienteId === this.paciente()?.id).slice(0, 2),
  );

  protected irPagar(): void {
    const p = this.pendentes()[0];
    this.router.navigate(p ? ['/paciente/pagar', p.id] : ['/paciente/pagar']);
  }

  protected sala(id: string): void {
    this.router.navigate(['/paciente/sala', id]);
  }

  protected sair(): void {
    const slug = this.store.site().slug;
    this.store.sair();
    this.router.navigate(['/site', slug]);
  }
}
