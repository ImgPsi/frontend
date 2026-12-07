import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Regime } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { soDigitos, todayIso } from '../../data/util';
import { Band } from '../../shared/band';
import { Icon } from '../../shared/icon';
import { BrlPipe, DataCurtaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-fiscal',
  imports: [Band, Icon, BrlPipe, DataCurtaPipe],
  templateUrl: './fiscal.html',
  styleUrl: './fiscal.css',
})
export class Fiscal {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  // edição do regime
  protected readonly editando = signal(false);
  protected readonly regimeNovo = signal<Regime>('PF');
  protected readonly cnpj = signal('');

  protected readonly emitidos = computed(() => this.store.recibos().filter((r) => r.status === 'transmitido'));
  private readonly doMes = computed(() => {
    const mes = todayIso().slice(0, 7);
    return this.store.recibos().filter((r) => r.data.startsWith(mes));
  });
  protected readonly totalMes = computed(() => this.doMes().reduce((t, r) => t + r.valor, 0));
  protected readonly qtdMes = computed(() => this.doMes().length);
  protected readonly progresso = computed(() => {
    const l = this.doMes();
    return l.length ? Math.round((l.filter((r) => r.status === 'transmitido').length / l.length) * 100) : 0;
  });
  protected readonly cnpjOk = computed(() => this.regimeNovo() === 'PF' || soDigitos(this.cnpj()).length === 14);

  protected nome(id: string): string {
    return this.store.paciente(id)?.nome ?? 'Paciente';
  }

  protected abrirEdicao(): void {
    this.regimeNovo.set(this.store.regime());
    this.cnpj.set(this.store.perfil().cnpj);
    this.editando.set(true);
  }

  protected salvarRegime(): void {
    if (!this.cnpjOk()) return;
    const r = this.regimeNovo();
    this.store.definirRegime(r, r === 'PJ' ? this.cnpj() : undefined);
    this.editando.set(false);
    this.toast.show(r === 'PF' ? 'Novos pagamentos geram recibo do Receita Saúde.' : 'Novos pagamentos geram NFS-e automaticamente.');
  }

  protected abrirReceita(): void {
    this.toast.show('Na versão final, abrimos o app Receita Saúde com os dados já copiados.');
  }

  protected transmitir(id: string): void {
    this.store.transmitir(id);
    this.toast.show('Recibo marcado como transmitido.');
  }

  protected ver(id: string): void {
    this.router.navigate(['/psicologa/fiscal', id]);
  }
}
