import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavItem, PillNav } from '../../shared/pill-nav';

@Component({
  selector: 'app-psi-layout',
  imports: [RouterOutlet, PillNav],
  template: `
    <div class="app-shell app-shell-nav">
      <app-pill-nav class="no-print" [itens]="itens" />
      <router-outlet />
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
