import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Formato } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { addDays, isoDate, somarMinutos, today } from '../../data/util';
import { Band } from '../../shared/band';
import { Calendar } from '../../shared/calendar';
import { BrlPipe, DataCurtaPipe, DataLongaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-agendar',
  imports: [Band, Calendar, BrlPipe, DataLongaPipe, DataCurtaPipe],
  templateUrl: './agendar.html',
  styleUrl: './agendar.css',
})
export class Agendar {
  /** Vem da URL (?remarcar=ID) quando o paciente está remarcando. */
  readonly remarcar = input<string | undefined>(undefined);

  protected readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  protected readonly temHorario = (iso: string): boolean => this.store.horariosLivres(iso).length > 0;

  protected readonly dia = signal<string>(this.primeiroDiaLivre());
  protected readonly hora = signal<string | null>(null);
  protected readonly formato = signal<Formato>(this.store.atendimento().modalidade === 'presencial' ? 'Presencial' : 'Online');

  protected readonly livres = computed(() => this.store.horariosLivres(this.dia()));
  protected readonly sessaoRemarcada = computed(() => {
    const id = this.remarcar();
    return id ? this.store.sessao(id) : undefined;
  });

  protected fim(h: string): string {
    return somarMinutos(h, this.store.atendimento().duracao);
  }

  protected escolherDia(iso: string): void {
    this.dia.set(iso);
    this.hora.set(null);
  }

  protected confirmar(): void {
    const hora = this.hora();
    if (!hora) return;
    const antiga = this.sessaoRemarcada();
    if (antiga) {
      this.store.remarcar(antiga.id, this.dia(), hora, this.formato());
      this.toast.show('Sessão remarcada. A psicóloga foi avisada.');
      this.router.navigate(antiga.pago ? ['/paciente'] : ['/paciente/pagar', antiga.id]);
      return;
    }
    const pac = this.store.pacienteLogado();
    if (!pac) return;
    const id = this.store.agendar(pac.id, this.dia(), hora, this.formato());
    this.toast.show('Horário reservado! Falta só o pagamento.');
    this.router.navigate(['/paciente/pagar', id]);
  }

  private primeiroDiaLivre(): string {
    const base = today();
    for (let i = 0; i < 60; i++) {
      const iso = isoDate(addDays(base, i));
      if (this.store.horariosLivres(iso).length) return iso;
    }
    return isoDate(base);
  }
}
