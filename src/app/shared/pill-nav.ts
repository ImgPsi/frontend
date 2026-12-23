import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface NavItem {
  label: string;
  link: string;
  exact?: boolean;
}

/** Menu inferior flutuante escuro em formato de pílula. */
@Component({
  selector: 'app-pill-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="pill-nav">
      <span class="pill-nav-brand"><span class="logo-mark">i</span> ImgPsi</span>
      @for (item of itens(); track item.link) {
        <a [routerLink]="item.link" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.exact ?? false }">{{ item.label }}</a>
      }
    </nav>
  `,
})
export class PillNav {
  readonly itens = input.required<NavItem[]>();
}
