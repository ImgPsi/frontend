import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NavItem, PillNav } from '../../shared/pill-nav';

@Component({
  selector: 'app-psi-layout',
  imports: [RouterOutlet, RouterLink, PillNav],
  template: `
    <div class="app-shell">
      <div class="demo-ribbon">Demonstração do MVP · dados fictícios salvos só neste navegador · <a routerLink="/">trocar visão</a></div>
      <router-outlet />
      <app-pill-nav [itens]="itens" />
    </div>
  `,
})
export class PsiLayout {
  protected readonly itens: NavItem[] = [
    { label: 'Painel', link: '/psicologa', exact: true },
    { label: 'Agenda', link: '/psicologa/agenda' },
    { label: 'Pacientes', link: '/psicologa/pacientes' },
    { label: 'Fiscal', link: '/psicologa/fiscal' },
    { label: 'Meu site', link: '/psicologa/meu-site' },
  ];
}
