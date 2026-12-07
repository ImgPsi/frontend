import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from './data/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    @if (toast.mensagem(); as msg) {
      <div class="toast" role="status">{{ msg }}</div>
    }
  `,
})
export class App {
  protected readonly toast = inject(Toast);
}
