import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { temaBlog } from '../../shared/blog-theme';
import { DiaMesPipe } from '../../shared/pipes';

@Component({
  selector: 'app-blog-post',
  imports: [RouterLink, DiaMesPipe],
  template: `
    @if (psi(); as ps) {
      <div class="pagina" [attr.style]="tema()">
        <header class="topo">
          <a class="marca" [routerLink]="['/site', ps.site.slug]">{{ ps.site.nomeExibicao }}</a>
          <a [routerLink]="['/site', ps.site.slug]">&#8249; todos os posts</a>
        </header>
        @if (post(); as p) {
          <article>
            <span class="data">{{ p.data | diaMes }} · {{ p.minutos }} min de leitura</span>
            <h1>{{ p.titulo }}</h1>
            @if (p.imagens.length) {
              <img class="capa" [src]="p.imagens[0]" alt="" />
            }
            @for (par of paragrafos(); track $index) {
              <p>{{ par }}</p>
            }
            @if (p.imagens.length > 1) {
              <div class="galeria">
                @for (img of p.imagens.slice(1); track $index) {
                  <img [src]="img" alt="" />
                }
              </div>
            }
            <div class="autora">
              @if (ps.perfil.foto) {
                <img [src]="ps.perfil.foto" alt="" width="48" height="48" />
              }
              <div>
                <strong>{{ ps.site.nomeExibicao }}</strong>
                <span>{{ ps.site.abordagemTitulo }} · CRP {{ ps.perfil.crp }}</span>
              </div>
            </div>
            <a class="cta" [routerLink]="['/site', ps.site.slug, 'acesso']">Agendar uma sessão</a>
          </article>
        } @else {
          <p class="vazio">Post não encontrado.</p>
        }
      </div>
    }
  `,
  styles: `
    .pagina { min-height: 100vh; background: #FCFBFD; padding-bottom: 60px; }
    .topo { max-width: 720px; margin: 0 auto; padding: 20px 22px; display: flex; justify-content: space-between; align-items: center; }
    .marca { font-family: var(--font-title); font-weight: var(--title-weight); font-size: 22px; color: #21182B; }
    .topo a:not(.marca) { color: var(--c-dark); }
    article { max-width: 680px; margin: 0 auto; padding: 10px 22px; }
    .data { color: var(--c); font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .4px; }
    h1 { font-family: var(--font-title); font-weight: var(--title-weight); font-size: clamp(30px, 6vw, 42px); line-height: 1.12; margin: 10px 0 22px; }
    .capa { width: 100%; max-height: 420px; object-fit: cover; border-radius: 18px; margin-bottom: 18px; }
    .galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; margin: 18px 0; }
    .galeria img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; }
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
  private readonly store = inject(Store);
  protected readonly psi = computed(() => this.store.psiPorSlug(this.slug()));
  protected readonly tema = computed(() => {
    const p = this.psi();
    return p ? temaBlog(p.site) : '';
  });
  protected readonly post = computed(() => this.psi()?.site.posts.find((p) => p.id === this.postId()));
  protected readonly paragrafos = computed(() =>
    (this.post()?.texto ?? '').split(/\n+/).map((t) => t.trim()).filter((t) => t.length > 0),
  );
}
