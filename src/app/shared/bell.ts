import { Component, input, output } from '@angular/core';
import { Icon } from './icon';

/** Sino de notificações: círculo roxo-escuro, sino branco e ponto rosa quando há novidade. */
@Component({
  selector: 'app-bell',
  imports: [Icon],
  template: `
    <button type="button" class="icon-btn" (click)="clicar.emit()" [attr.aria-label]="alerta() ? 'Notificações (há novidades)' : 'Notificações'">
      <app-icon nome="sino" [tamanho]="19" />
      @if (alerta()) {
        <span class="dot"></span>
      }
    </button>
  `,
})
export class Bell {
  readonly alerta = input<boolean>(false);
  readonly clicar = output<void>();
}
