import { Component, computed, inject } from '@angular/core';
import { Regime } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { todayIso } from '../../data/util';
import { Band } from '../../shared/band';
import { BrlPipe, DataCurtaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-fiscal',
  imports: [Band, BrlPipe, DataCurtaPipe],
  templateUrl: './fiscal.html',
  styleUrl: './fiscal.css',
})
export class Fiscal {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly emitidos = computed(() => this.store.recibos().filter((r) => r.status === 'transmitido'));
  protected readonly totalMes = computed(() => {
    const mes = todayIso().slice(0, 7);
    return this.store
      .recibos()
      .filter((r) => r.data.startsWith(mes))
      .reduce((t, r) => t + r.valor, 0);
  });
  protected readonly qtdMes = computed(() => {
    const mes = todayIso().slice(0, 7);
    return this.store.recibos().filter((r) => r.data.startsWith(mes)).length;
  });
  protected readonly progresso = computed(() => {
    const mes = todayIso().slice(0, 7);
    const doMes = this.store.recibos().filter((r) => r.data.startsWith(mes));
    if (!doMes.length) return 0;
    return Math.round((doMes.filter((r) => r.status === 'transmitido').length / doMes.length) * 100);
  });

  protected nome(id: string): string {
    return this.store.paciente(id)?.nome ?? 'Paciente';
  }

  protected regime(r: Regime): void {
    this.store.definirRegime(r);
    this.toast.show(r === 'PF' ? 'Novos pagamentos geram recibo do Receita Saúde.' : 'Novos pagamentos geram NFS-e automaticamente.');
  }

  protected abrirReceita(): void {
    this.toast.show('Na versão final, abrimos o app Receita Saúde com os dados já copiados.');
  }

  protected transmitir(id: string): void {
    this.store.transmitir(id);
    this.toast.show('Recibo marcado como transmitido.');
  }
}
