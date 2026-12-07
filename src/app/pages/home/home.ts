import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <div class="app-shell home">
      <header class="band hero">
        <div class="logo"><span class="mark">i</span> ImgPsi</div>
        <h1>Seu consultório inteiro em um só lugar</h1>
        <p class="sub">Blog personalizável, agenda, pagamento e nota fiscal para psicólogos.</p>
      </header>

      <main class="content stack">
        <a class="card opcao" routerLink="/psicologa">
          <img class="avatar" [src]="store.site().foto" alt="" width="52" height="52" />
          <div class="grow">
            <span class="eyebrow">Visão da psicóloga</span>
            <strong>Entrar como {{ store.site().nome }}</strong>
            <span class="muted small">Agenda, pacientes, fiscal e personalização do blog</span>
          </div>
          <span class="seta">&#8250;</span>
        </a>

        <a class="card opcao" routerLink="/paciente">
          <span class="initials" style="width:52px;height:52px;font-size:18px">RA</span>
          <div class="grow">
            <span class="eyebrow">Visão do paciente</span>
            <strong>Entrar como Rafael</strong>
            <span class="muted small">Próxima sessão, agendar, pagar e recibos</span>
          </div>
          <span class="seta">&#8250;</span>
        </a>

        <a class="card opcao" [routerLink]="['/site', store.site().slug]">
          <span class="initials blog" style="width:52px;height:52px;font-size:20px">Aa</span>
          <div class="grow">
            <span class="eyebrow">Página pública</span>
            <strong>Ver o blog da {{ store.site().nome.split(' ')[0] }}</strong>
            <span class="muted small">O que o paciente vê pelo link divulgado</span>
          </div>
          <span class="seta">&#8250;</span>
        </a>

        <div class="notice info small">
          <span class="ico primary">i</span>
          <span>MVP sem backend: os dados são fictícios e ficam salvos apenas neste navegador.</span>
        </div>
        <button type="button" class="btn ghost block" (click)="restaurar()">Restaurar dados de demonstração</button>
      </main>
    </div>
  `,
  styles: `
    .home { padding-bottom: 40px; }
    .hero { padding-top: 36px; padding-bottom: 80px; }
    .hero h1 { font-size: 30px; line-height: 1.15; margin-top: 26px; max-width: 320px; }
    .logo { font-family: var(--font-head); font-weight: 700; font-size: 20px; display: flex; align-items: center; gap: 8px; }
    .mark {
      width: 30px; height: 30px; border-radius: 9px; background: #fff; color: var(--primary);
      display: grid; place-items: center; font-family: 'Crimson Text', serif; font-style: italic; font-size: 22px;
    }
    .opcao { display: flex; align-items: center; gap: 14px; color: var(--ink); text-decoration: none; }
    .opcao:hover { text-decoration: none; box-shadow: 0 8px 26px rgba(124, 58, 237, .18); }
    .opcao strong { display: block; font-size: 15.5px; margin: 2px 0; }
    .opcao .eyebrow, .opcao .small { display: block; }
    .seta { font-size: 26px; color: var(--hilite); }
    .blog { font-family: 'Crimson Text', serif; font-style: italic; }
  `,
})
export class Home {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected restaurar(): void {
    this.store.restaurarDemo();
    this.toast.show('Dados de demonstração restaurados.');
  }
}
