import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

@Component({
  selector: 'app-home',
  template: `
    <div class="app-shell home">
      <header class="band hero">
        <div class="logo-claro"><span class="mark">i</span> ImgPsi</div>
        <h1>Seu consultório inteiro em um só lugar</h1>
        <p class="sub">Blog personalizável, agenda, pagamento e nota fiscal para psicólogos.</p>
      </header>

      <main class="content stack">
        <button type="button" class="card-btn opcao" (click)="ir('/entrar')">
          <img class="avatar" [src]="demo().perfil.foto" alt="" width="52" height="52" />
          <div class="grow">
            <span class="eyebrow">Visão da psicóloga</span>
            <strong>Entrar como {{ demo().site.nomeExibicao }}</strong>
            <span class="muted small">Login da psicóloga · agenda, pacientes, fiscal e blog</span>
          </div>
          <span class="seta">&#8250;</span>
        </button>

        <button type="button" class="card-btn opcao" (click)="entrarPaciente()">
          <span class="initials" style="width: 52px; height: 52px; font-size: 18px">RA</span>
          <div class="grow">
            <span class="eyebrow">Visão do paciente</span>
            <strong>Entrar como Rafael</strong>
            <span class="muted small">Próxima sessão, agendar, pagar e recibos</span>
          </div>
          <span class="seta">&#8250;</span>
        </button>

        <button type="button" class="card-btn opcao" (click)="ir('/site/' + demo().site.slug)">
          <span class="initials blog" style="width: 52px; height: 52px; font-size: 20px">Aa</span>
          <div class="grow">
            <span class="eyebrow">Página pública</span>
            <strong>Ver o blog da {{ demo().site.nomeExibicao.split(' ')[0] }}</strong>
            <span class="muted small">O que o paciente vê pelo link divulgado</span>
          </div>
          <span class="seta">&#8250;</span>
        </button>

        <button type="button" class="btn outline block" (click)="ir('/cadastro')">Sou psicóloga e quero criar minha conta</button>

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
    .logo-claro { font-family: var(--font-head); font-weight: 700; font-size: 20px; display: flex; align-items: center; gap: 8px; }
    .mark {
      width: 30px; height: 30px; border-radius: 9px; background: #fff; color: var(--primary);
      display: grid; place-items: center; font-family: 'Crimson Text', serif; font-style: italic; font-size: 22px;
    }
    .opcao { gap: 14px; }
    .opcao:first-child { margin-top: 0; }
    .opcao strong { display: block; font-size: 15.5px; margin: 2px 0; }
    .opcao .eyebrow, .opcao .small { display: block; }
    .seta { font-size: 26px; color: var(--hilite); }
    .blog { font-family: 'Crimson Text', serif; font-style: italic; }
  `,
})
export class Home {
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  protected readonly demo = computed(() => this.store.psiPorSlug('isabela-maria') ?? this.store.psi());

  protected ir(url: string): void {
    this.router.navigateByUrl(url);
  }

  protected async entrarPaciente(): Promise<void> {
    if (await this.store.entrarDemo('paciente')) {
      this.router.navigateByUrl('/paciente');
    } else {
      this.toast.show('Não foi possível entrar com a conta de demonstração agora.');
    }
  }

  protected restaurar(): void {
    this.store.restaurarDemo();
    this.toast.show('Dados de demonstração restaurados.');
  }
}
