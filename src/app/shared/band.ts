import { Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { Icon } from './icon';

/** Faixa roxa do topo (elemento de assinatura do ImgPsi). */
@Component({
  selector: 'app-band',
  imports: [Icon],
  template: `
    <header class="band">
      <div class="band-top">
        @if (voltarPara() || voltar()) {
          <button class="back-btn" type="button" (click)="voltarAgora()" aria-label="Voltar">
            <app-icon nome="voltar" [tamanho]="22" />
          </button>
        }
        <span class="view-tag">{{ visao() }}</span>
        <span class="grow"></span>
        <ng-content select="[acoes]" />
      </div>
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
  /** Volta para a página anterior do navegador. */
  readonly voltar = input<boolean>(false);
  /** Volta para uma rota fixa (ex.: '/psicologa'). Tem prioridade sobre "voltar". */
  readonly voltarPara = input<string>('');

  private readonly location = inject(Location);
  private readonly router = inject(Router);

  protected voltarAgora(): void {
    const destino = this.voltarPara();
    if (destino) this.router.navigateByUrl(destino);
    else this.location.back();
  }
}
