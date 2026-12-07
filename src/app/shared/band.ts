import { Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';

/** Faixa roxa do topo (elemento de assinatura do ImgPsi). */
@Component({
  selector: 'app-band',
  template: `
    <header class="band">
      <div class="band-top">
        @if (voltar()) {
          <button class="back-btn" type="button" (click)="location.back()" aria-label="Voltar">&#8249;</button>
        }
        <span class="view-tag">{{ visao() }}</span>
        <span class="grow"></span>
        <ng-content select="[acoes]" />
      </div>
      <ng-content select="[topo]" />
      <h1>{{ titulo() }}</h1>
      @if (subtitulo()) {
        <p class="sub">{{ subtitulo() }}</p>
      }
      <ng-content />
    </header>
  `,
})
export class Band {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>('');
  readonly visao = input<string>('VISÃO DA PSICÓLOGA');
  readonly voltar = input<boolean>(false);
  protected readonly location = inject(Location);
}
