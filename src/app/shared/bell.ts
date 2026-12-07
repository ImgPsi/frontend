import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Icon } from './icon';

export interface Notificacao {
  titulo: string;
  texto?: string;
  tipo: 'alert' | 'pos' | 'info';
  /** Rota aberta ao tocar no item (opcional). */
  link?: string;
}

/**
 * Sino de notificações: abre uma lista suspensa (não muda de página).
 * Ponto rosa quando há algo que pede atenção.
 */
@Component({
  selector: 'app-bell',
  imports: [Icon],
  host: {
    '(document:click)': 'fora($event)',
    '(document:keydown.escape)': 'aberto.set(false)',
    '(window:resize)': 'aberto.set(false)',
  },
  template: `
    <button type="button" class="icon-btn" (click)="alternar($event)" [attr.aria-expanded]="aberto()" aria-label="Notificações">
      <app-icon nome="sino" [tamanho]="19" />
      @if (temAlerta()) {
        <span class="dot"></span>
      }
    </button>
    @if (aberto()) {
      <div class="painel" role="menu" [style.top.px]="pos().top" [style.right.px]="pos().right">
        <div class="cab">
          <strong>Notificações</strong>
          <span class="muted small">{{ itens().length }}</span>
        </div>
        @for (n of itens(); track $index) {
          <button type="button" class="item" [class.clicavel]="!!n.link" (click)="abrir(n)">
            <span class="ponto" [class]="n.tipo"></span>
            <span class="txt">
              <span class="t">{{ n.titulo }}</span>
              @if (n.texto) {
                <span class="d">{{ n.texto }}</span>
              }
            </span>
          </button>
        } @empty {
          <div class="vazio">Nenhuma notificação por enquanto.</div>
        }
      </div>
    }
  `,
  styles: `
    :host { display: inline-block; }
    .painel {
      position: fixed; z-index: 120; width: min(320px, calc(100vw - 24px)); max-height: 60vh; overflow: auto;
      background: #fff; color: var(--ink); border-radius: 18px; box-shadow: 0 16px 40px rgba(33, 24, 43, .25); padding: 6px;
      animation: abrir .15s ease;
    }
    @keyframes abrir { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    .cab { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px 8px; font-family: var(--font-head); font-size: 15px; }
    .item {
      display: flex; gap: 10px; width: 100%; text-align: left; border: 0; background: none; padding: 10px 12px; border-radius: 12px;
      font: inherit; color: var(--ink); cursor: default;
    }
    .item.clicavel { cursor: pointer; }
    .item.clicavel:hover { background: var(--hilite-t); }
    .ponto { flex: 0 0 8px; height: 8px; border-radius: 50%; margin-top: 6px; background: var(--hilite); }
    .ponto.alert { background: var(--alert); }
    .ponto.pos { background: var(--pos); }
    .txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .t { font-size: 13.5px; font-weight: 600; }
    .d { font-size: 12.5px; color: var(--ink-soft); }
    .vazio { padding: 18px 12px; color: var(--ink-soft); font-size: 13.5px; text-align: center; }
  `,
})
export class Bell {
  readonly itens = input<Notificacao[]>([]);

  private readonly el = inject(ElementRef);
  private readonly router = inject(Router);

  protected readonly aberto = signal(false);
  protected readonly pos = signal({ top: 0, right: 0 });
  protected readonly temAlerta = computed(() => this.itens().some((n) => n.tipo === 'alert'));

  protected alternar(ev: Event): void {
    ev.stopPropagation();
    if (!this.aberto()) {
      const r = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
      this.pos.set({ top: r.bottom + 8, right: Math.max(12, window.innerWidth - r.right) });
    }
    this.aberto.update((v) => !v);
  }

  protected fora(ev: Event): void {
    if (this.aberto() && !(this.el.nativeElement as HTMLElement).contains(ev.target as Node)) this.aberto.set(false);
  }

  protected abrir(n: Notificacao): void {
    if (!n.link) return;
    this.aberto.set(false);
    this.router.navigateByUrl(n.link);
  }
}
