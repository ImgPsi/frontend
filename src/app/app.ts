import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from './data/store';
import { aplicarTemaApp } from './data/theme';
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
  private readonly store = inject(Store);

  constructor() {
    effect(() => aplicarTemaApp(this.store.site().corPrincipal));
  }
}
