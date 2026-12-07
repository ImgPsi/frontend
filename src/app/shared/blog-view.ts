import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Psicologa } from '../data/models';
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
  readonly psi = input.required<Psicologa>();
  /** Na prévia os links ficam desativados e a barra fixa some. */
  readonly preview = input<boolean>(false);

  protected readonly site = computed(() => this.psi().site);
  protected readonly perfil = computed(() => this.psi().perfil);
  protected readonly atend = computed(() => this.psi().atendimento);
  protected readonly tema = computed(() => temaBlog(this.site()));
  protected readonly formatoTexto = computed(() => {
    const cidade = this.site().cidade;
    switch (this.atend().modalidade) {
      case 'online':
        return 'Atendimento online';
      case 'presencial':
        return cidade ? `Atendimento presencial · ${cidade}` : 'Atendimento presencial';
      default:
        return cidade ? `${cidade} · online e presencial` : 'Online e presencial';
    }
  });

  /** Rola até a seção sem usar "#âncora" (que, com <base href>, voltaria para a home). */
  protected irPara(id: string, ev: Event): void {
    ev.preventDefault();
    if (this.preview()) return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
