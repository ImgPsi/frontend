import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { todayIso } from '../../data/util';
import { Band } from '../../shared/band';
import { BrlPipe, DataCurtaPipe } from '../../shared/pipes';
import { QrCode } from '../../shared/qr-code';

@Component({
  selector: 'app-pagar',
  imports: [Band, RouterLink, QrCode, BrlPipe, DataCurtaPipe],
  templateUrl: './pagar.html',
  styleUrl: './pagar.css',
})
export class Pagar {
  readonly id = input<string | undefined>(undefined);

  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly metodo = signal<'pix' | 'cartao'>('pix');
  protected readonly cartao = signal({ numero: '', nome: '', validade: '', cvv: '' });

  protected readonly sessao = computed(() => {
    const id = this.id();
    return id ? this.store.sessao(id) : undefined;
  });

  protected readonly pendentes = computed(() =>
    this.store
      .sessoesDoPaciente(this.store.pacienteLogado()?.id ?? '')
      .filter((s) => s.status === 'agendada' && !s.pago && s.data >= todayIso()),
  );

  protected readonly codigoPix = computed(() => {
    const s = this.sessao();
    return `00020126580014BR.GOV.BCB.PIX0136imgpsi-demo-${s?.id ?? '0000'}5204000053039865406${(s?.valor ?? 0).toFixed(2)}5802BR6009SAO PAULO`;
  });

  protected readonly cartaoOk = computed(() => {
    const c = this.cartao();
    return c.numero.replace(/\D/g, '').length >= 12 && c.nome.trim().length > 2 && c.validade.length >= 4 && c.cvv.length >= 3;
  });

  protected campo(nome: 'numero' | 'nome' | 'validade' | 'cvv', valor: string): void {
    this.cartao.update((c) => ({ ...c, [nome]: valor }));
  }

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.codigoPix());
      this.toast.show('Código Pix copiado.');
    } catch {
      this.toast.show('Não foi possível copiar automaticamente.');
    }
  }

  protected confirmar(): void {
    const s = this.sessao();
    if (!s) return;
    this.store.pagar(s.id);
    this.toast.show('Pagamento confirmado!');
  }
}
