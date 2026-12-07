import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { diasAte, todayIso } from '../../data/util';
import { Band } from '../../shared/band';
import { Bell, Notificacao } from '../../shared/bell';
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

  protected readonly notificacoes = computed<Notificacao[]>(() => {
    const n: Notificacao[] = [];
    for (const c of this.canceladas()) {
      n.push({
        tipo: 'alert',
        titulo: `Sessão de ${c.data.split('-').reverse().slice(0, 2).join('/')} cancelada`,
        texto: c.motivoCancelamento,
        link: '/paciente/agendar',
      });
    }
    for (const p of this.pendentes()) {
      n.push({
        tipo: 'alert',
        titulo: 'Pagamento pendente',
        texto: `Sessão de ${p.data.split('-').reverse().slice(0, 2).join('/')} às ${p.hora}`,
        link: `/paciente/pagar/${p.id}`,
      });
    }
    const prox = this.proxima();
    if (prox) {
      const d = diasAte(prox.data);
      n.push({
        tipo: 'info',
        titulo: d === 0 ? 'Sua sessão é hoje' : d === 1 ? 'Sua sessão é amanhã' : `Sua sessão é em ${d} dias`,
        texto: `Às ${prox.hora} · ${prox.formato}`,
      });
    }
    for (const r of this.store.recibos().filter((x) => x.pacienteId === this.paciente()?.id && x.status === 'transmitido').slice(0, 2)) {
      n.push({
        tipo: 'pos',
        titulo: r.tipo === 'NFS-e' ? 'Nota fiscal disponível' : 'Recibo disponível',
        texto: `Sessão de ${r.data.split('-').reverse().slice(0, 2).join('/')}`,
        link: `/paciente/recibos/${r.id}`,
      });
    }
    return n;
  });

  protected sala(id: string): void {
    this.router.navigate(['/paciente/sala', id]);
  }

  protected sair(): void {
    const slug = this.store.site().slug;
    this.store.sair();
    this.router.navigate(['/site', slug]);
  }
}
