import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Toast {
  readonly mensagem = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  show(msg: string, ms = 2800): void {
    this.mensagem.set(msg);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.mensagem.set(null), ms);
  }
}
