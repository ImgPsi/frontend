import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { BlogView } from '../../shared/blog-view';

@Component({
  selector: 'app-blog',
  imports: [BlogView, RouterLink],
  template: `
    <div class="demo-ribbon">
      Blog público (demonstração) ·
      <a routerLink="/psicologa/meu-site">editar em "Meu site"</a> ·
      <a routerLink="/">voltar ao início</a>
    </div>
    @if (encontrado()) {
      @if (!store.site().publicado) {
        <div class="rascunho">Este blog está em rascunho: só você está vendo esta página.</div>
      }
      <app-blog-view [site]="store.site()" />
    } @else {
      <div class="empty" style="padding:80px 20px">
        <p>Não encontramos esse endereço.</p>
        <a [routerLink]="['/site', store.site().slug]">Ir para o blog da {{ store.site().nome }}</a>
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
  protected readonly store = inject(Store);
  protected readonly encontrado = computed(() => this.slug() === this.store.site().slug);
}
