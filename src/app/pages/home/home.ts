import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';

/**
 * Tela inicial: explica o produto para a psicóloga/psicólogo (cliente pagante).
 * Não é feita para o paciente — ele chega pelo link do blog (`/site/:slug`),
 * nunca por aqui. O acesso de demonstração fica numa seção secundária, no fim.
 */
@Component({
  selector: 'app-home',
  template: `
    <div class="app-shell home">
      <header class="band hero">
        <div class="logo-claro"><span class="mark">i</span> ImgPsi</div>
        <h1>Seu consultório inteiro em um só lugar</h1>
        <p class="sub">A plataforma para psicólogas e psicólogos administrarem o próprio consultório: site, agenda, pagamento e nota fiscal — sem planilha nem sistema avulso.</p>
        <div class="hero-cta">
          <button type="button" class="btn light block" (click)="ir('/cadastro')">Criar minha conta</button>
          <button type="button" class="btn ghost-light block" (click)="ir('/entrar')">Já tenho conta · Entrar</button>
        </div>
      </header>

      <main class="content stack">
        <section class="explica">
          <h2 class="section-title">O que o ImgPsi faz por você</h2>
          <div class="features">
            <div class="feature card flat">
              <span class="ico primary">i</span>
              <div>
                <strong>Blog pessoal personalizável</strong>
                <p class="muted small">Seu site, com sua cor, sua fonte e o seu jeito de atender — um blog pessoal, não uma rede de busca de psicólogos.</p>
              </div>
            </div>
            <div class="feature card flat">
              <span class="ico primary">i</span>
              <div>
                <strong>Agendamento online</strong>
                <p class="muted small">O paciente vê os seus horários livres e marca sozinho, sem ida e volta de mensagem.</p>
              </div>
            </div>
            <div class="feature card flat">
              <span class="ico primary">i</span>
              <div>
                <strong>Pagamento</strong>
                <p class="muted small">Pix, cartão e cobrança antecipada — o paciente paga direto pelo link da sessão.</p>
              </div>
            </div>
            <div class="feature card flat">
              <span class="ico primary">i</span>
              <div>
                <strong>Documento fiscal automático</strong>
                <p class="muted small">NFS-e para quem atende por CNPJ e apoio ao Receita Saúde para quem atende por CPF.</p>
              </div>
            </div>
            <div class="feature card flat">
              <span class="ico primary">i</span>
              <div>
                <strong>Área clínica</strong>
                <p class="muted small">Prontuário com criptografia (LGPD) e sala de vídeo para o atendimento online.</p>
              </div>
            </div>
          </div>
        </section>

        <section class="demo-area">
          <h2 class="section-title small-title">Modo demonstração</h2>
          <p class="muted small">Quer ver o app funcionando antes de criar a sua conta? Os dados abaixo são fictícios.</p>

          <button type="button" class="card-btn opcao" (click)="ir('/entrar')">
            <img class="avatar" [src]="demo().perfil.foto" alt="" width="40" height="40" style="width: 40px; height: 40px" />
            <div class="grow">
              <span class="muted small">Entrar como {{ demo().site.nomeExibicao }} (psicóloga)</span>
            </div>
            <span class="seta">&#8250;</span>
          </button>

          <button type="button" class="card-btn opcao" (click)="entrarPaciente()">
            <span class="initials" style="width: 40px; height: 40px; font-size: 14px">RA</span>
            <div class="grow">
              <span class="muted small">Ver como o paciente usa o app</span>
            </div>
            <span class="seta">&#8250;</span>
          </button>

          <button type="button" class="card-btn opcao" (click)="ir('/site/' + demo().site.slug)">
            <span class="initials blog" style="width: 40px; height: 40px; font-size: 16px">Aa</span>
            <div class="grow">
              <span class="muted small">Ver a página pública (blog)</span>
            </div>
            <span class="seta">&#8250;</span>
          </button>

          <div class="notice info small">
            <span class="ico primary">i</span>
            <span>MVP sem backend: os dados são fictícios e ficam salvos apenas neste navegador.</span>
          </div>
          <button type="button" class="btn ghost block" (click)="restaurar()">Restaurar dados de demonstração</button>
        </section>
      </main>
    </div>
  `,
  styles: `
    .home { padding-bottom: 40px; }
    .hero { padding-top: 36px; padding-bottom: 86px; }
    .hero h1 { font-family: var(--font-head); font-weight: 700; font-size: 30px; line-height: 1.15; margin-top: 22px; max-width: 360px; }
    .hero .sub { margin-top: 6px; max-width: 380px; font-size: 13.5px; color: rgba(255, 255, 255, .85); }
    .hero-cta { margin-top: 24px; display: grid; gap: 10px; max-width: 320px; }
    .logo-claro { font-family: var(--font-head); font-weight: 700; font-size: 20px; display: flex; align-items: center; gap: 8px; }
    .mark {
      width: 30px; height: 30px; border-radius: 9px; background: #fff; color: var(--primary);
      display: grid; place-items: center; font-family: 'Crimson Text', serif; font-style: italic; font-size: 22px;
    }
    .btn.light { background: #fff; color: var(--primary-hover); }
    .btn.light:hover { background: var(--hilite-t); }
    .btn.ghost-light { background: color-mix(in srgb, #fff 14%, transparent); color: #fff; }
    .btn.ghost-light:hover { background: color-mix(in srgb, #fff 22%, transparent); }

    .explica { margin-top: 8px; }
    .features { display: grid; gap: 10px; margin-top: 10px; }
    .feature { display: flex; gap: 12px; align-items: flex-start; }
    .feature .ico { width: 30px; height: 30px; font-size: 14px; background: var(--hilite-t); flex: 0 0 auto; }
    .feature strong { display: block; font-size: 14.5px; }
    .feature p { margin: 3px 0 0; }

    .demo-area { margin-top: 30px; padding-top: 18px; border-top: 1px dashed var(--line); }
    .small-title { margin-top: 0; }
    .opcao { gap: 12px; }
    .seta { font-size: 22px; color: var(--hilite); }
    .blog { font-family: 'Crimson Text', serif; font-style: italic; }

    @media (min-width: 860px) {
      .hero h1 { max-width: 480px; font-size: 36px; }
      .hero .sub { max-width: 480px; font-size: 14.5px; }
      .hero-cta { grid-auto-flow: column; max-width: 420px; }
      .features { grid-template-columns: repeat(2, 1fr); }
    }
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
