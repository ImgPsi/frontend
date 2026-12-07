import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { temaBlog } from '../../shared/blog-theme';
import { DiaMesPipe } from '../../shared/pipes';

@Component({
  selector: 'app-blog-post',
  imports: [RouterLink, DiaMesPipe],
  template: `
    <div class="pagina" [attr.style]="tema()">
      <header class="topo">
        <a class="marca" [routerLink]="['/site', store.site().slug]">{{ store.site().nome }}</a>
        <a [routerLink]="['/site', store.site().slug]">&#8249; todos os posts</a>
      </header>
      @if (post(); as p) {
        <article>
          <span class="data">{{ p.data | diaMes }} · {{ p.minutos }} min de leitura</span>
          <h1>{{ p.titulo }}</h1>
          @for (par of paragrafos(); track $index) {
            <p>{{ par }}</p>
          }
          <div class="autora">
            <img [src]="store.site().foto" alt="" width="48" height="48" />
            <div>
              <strong>{{ store.site().nome }}</strong>
              <span>{{ store.site().abordagemTitulo }} · {{ store.site().crp }}</span>
            </div>
          </div>
          <a class="cta" routerLink="/paciente/agendar">Agendar uma sessão</a>
        </article>
      } @else {
        <p class="vazio">Post não encontrado.</p>
      }
    </div>
  `,
  styles: `
    .pagina { min-height: 100vh; background: #FCFBFD; padding-bottom: 60px; }
    .topo { max-width: 720px; margin: 0 auto; padding: 20px 22px; display: flex; justify-content: space-between; align-items: center; }
    .marca { font-family: var(--font-title); font-weight: var(--title-weight); font-size: 22px; color: #21182B; }
    .topo a:not(.marca) { color: var(--c-dark); }
    article { max-width: 680px; margin: 0 auto; padding: 10px 22px; }
    .data { color: var(--c); font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; }
    h1 { font-family: var(--font-title); font-weight: var(--title-weight); font-size: clamp(30px, 6vw, 42px); line-height: 1.12; margin: 10px 0 22px; }
    p { font-size: 17px; line-height: 1.75; color: #3D3449; }
    .autora { display: flex; gap: 12px; align-items: center; margin: 34px 0 22px; padding: 16px; border-radius: 16px; background: var(--c-soft); }
    .autora img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; object-position: 50% 38%; }
    .autora strong { display: block; }
    .autora span { font-size: 13px; color: #6B6078; }
    .cta { display: inline-block; background: var(--c); color: #fff; padding: 13px 24px; border-radius: 999px; font-weight: 700; }
    .cta:hover { background: var(--c-dark); text-decoration: none; }
    .vazio { text-align: center; padding: 60px; }
  `,
})
export class BlogPost {
  readonly slug = input<string>('');
  readonly postId = input<string>('');
  protected readonly store = inject(Store);
  protected readonly tema = computed(() => temaBlog(this.store.site()));
  protected readonly post = computed(() => this.store.site().posts.find((p) => p.id === this.postId()));
  protected readonly paragrafos = computed(() =>
    (this.post()?.texto ?? '').split(/\n+/).map((t) => t.trim()).filter((t) => t.length > 0),
  );
}
