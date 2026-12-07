import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavItem, PillNav } from '../../shared/pill-nav';

@Component({
  selector: 'app-psi-layout',
  imports: [RouterOutlet, PillNav],
  template: `
    <div class="app-shell">
      <router-outlet />
      <app-pill-nav class="no-print" [itens]="itens" />
    </div>
  `,
})
export class PsiLayout {
  protected readonly itens: NavItem[] = [
    { label: 'Painel', link: '/psicologa', exact: true },
    { label: 'Agenda', link: '/psicologa/agenda' },
    { label: 'Pacientes', link: '/psicologa/pacientes' },
    { label: 'Fiscal', link: '/psicologa/fiscal' },
    { label: 'Site', link: '/psicologa/meu-site' },
    { label: 'Config', link: '/psicologa/config' },
  ];
}
