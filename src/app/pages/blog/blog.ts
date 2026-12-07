import { Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { BlogView } from '../../shared/blog-view';

@Component({
  selector: 'app-blog',
  imports: [BlogView],
  template: `
    @if (psi(); as p) {
      @if (souEu()) {
        <div class="demo-ribbon no-print">
          Você está vendo o seu blog como o paciente vê ·
          <button type="button" class="link-btn" (click)="router.navigateByUrl('/psicologa/meu-site')">Voltar para "Meu site"</button>
        </div>
      }
      @if (!p.site.publicado) {
        <div class="rascunho">Este blog está em rascunho: só você está vendo esta página.</div>
      }
      <app-blog-view [psi]="p" />
    } @else {
      <div class="empty" style="padding: 80px 20px">
        <p>Não encontramos esse endereço.</p>
        <button type="button" class="btn" (click)="router.navigateByUrl('/')">Ir para o início</button>
      </div>
    }
  `,
  styles: `
    :host { display: block; background: #FCFBFD; min-height: 100vh; }
    .rascunho { background: var(--alert-t); text-align: center; font-size: 13px; padding: 8px; }
  `,
})
export class Blog {
  readonly slug = input<string>('');
  private readonly store = inject(Store);
  protected readonly router = inject(Router);

  protected readonly psi = computed(() => this.store.psiPorSlug(this.slug()));
  protected readonly souEu = computed(() => {
    const l = this.store.login();
    return l?.tipo === 'psicologa' && l.psiId === this.psi()?.id;
  });

  constructor() {
    effect(() => {
      const p = this.psi();
      if (p) this.store.focar(p.id);
    });
  }
}
