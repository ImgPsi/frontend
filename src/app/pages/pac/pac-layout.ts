import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NavItem, PillNav } from '../../shared/pill-nav';

@Component({
  selector: 'app-pac-layout',
  imports: [RouterOutlet, RouterLink, PillNav],
  template: `
    <div class="app-shell app-shell-nav">
      <app-pill-nav [itens]="itens" />
      <div class="demo-ribbon">Demonstração do MVP · dados fictícios salvos só neste navegador · <a routerLink="/">trocar visão</a></div>
      <router-outlet />
    </div>
  `,
})
export class PacLayout {
  protected readonly itens: NavItem[] = [
    { label: 'Início', link: '/paciente', exact: true },
    { label: 'Agendar', link: '/paciente/agendar' },
    { label: 'Pagar', link: '/paciente/pagar' },
    { label: 'Recibos', link: '/paciente/recibos' },
  ];
}
