import { Component, computed, inject, input } from '@angular/core';
import { Paciente } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { soDigitos } from '../../data/util';
import { Icon } from '../../shared/icon';

/** Link de convite do paciente, com copiar e enviar por WhatsApp. */
@Component({
  selector: 'app-convite-acoes',
  imports: [Icon],
  template: `
    <div class="link-box">
      <span class="url">{{ link() }}</span>
    </div>
    <div class="actions">
      <button type="button" class="btn small-btn" (click)="copiar()"><app-icon nome="copiar" [tamanho]="16" /> Copiar link</button>
      <button type="button" class="btn outline small-btn" (click)="whatsapp()"><app-icon nome="whatsapp" [tamanho]="16" /> Enviar por WhatsApp</button>
    </div>
  `,
  styles: `
    .link-box { margin-top: 10px; background: var(--bg); border: 1.5px dashed var(--hilite); border-radius: 12px; padding: 10px 12px; }
    .url { font-size: 12.5px; color: var(--primary-hover); word-break: break-all; }
  `,
})
export class ConviteAcoes {
  readonly paciente = input.required<Paciente>();
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly link = computed(() => `${location.origin}/convite/${this.paciente().convite ?? ''}`);

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.link());
      this.toast.show('Link copiado.');
    } catch {
      this.toast.show('Não foi possível copiar automaticamente.');
    }
  }

  protected whatsapp(): void {
    const nome = this.paciente().nome.split(' ')[0];
    const msg = `Olá, ${nome}! Aqui é ${this.store.site().nomeExibicao}. Criei o seu acesso no ImgPsi para você acompanhar nossas sessões, pagamentos e recibos: ${this.link()}`;
    const fone = soDigitos(this.paciente().telefone);
    window.open(`https://wa.me/55${fone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }
}
