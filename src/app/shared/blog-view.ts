import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteConfig } from '../data/models';
import { BrlPipe, DiaMesPipe } from './pipes';
import { temaBlog } from './blog-theme';

/**
 * Blog público da psicóloga. Usado na página /site/:slug e, em miniatura,
 * como prévia ao vivo na tela "Meu site".
 */
@Component({
  selector: 'app-blog-view',
  imports: [RouterLink, BrlPipe, DiaMesPipe],
  templateUrl: './blog-view.html',
  styleUrl: './blog-view.css',
})
export class BlogView {
  readonly site = input.required<SiteConfig>();
  /** Na prévia os links ficam desativados. */
  readonly preview = input<boolean>(false);

  protected readonly tema = computed(() => temaBlog(this.site()));
  protected readonly primeiroNome = computed(() => this.site().nome.split(' ')[0]);

  /** Rola até a seção sem usar "#âncora" (que, com <base href>, voltaria para a home). */
  protected irPara(id: string, ev: Event): void {
    ev.preventDefault();
    if (this.preview()) return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
