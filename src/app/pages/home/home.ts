import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Tela inicial: explica o produto para a psicóloga/psicólogo (cliente pagante).
 * Não é feita para o paciente — ele chega pelo link do blog (`/site/:slug`),
 * nunca por aqui. Sem acesso de demonstração: quem quiser conhecer o app entra
 * por "Entrar" (credenciais de demo) ou "Criar minha conta".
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
      </main>
    </div>
  `,
  styles: `
    .home { padding-bottom: 40px; }
    .hero { padding-top: 36px; padding-bottom: 46px; }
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

    /* a faixa roxa (.band) não tem a borda curva "mordida" por um card logo abaixo como no
       painel da psicóloga — sem recuperar a margem negativa de .content aqui, o título
       "O que o ImgPsi faz por você" ficava em cima do roxo da faixa, ilegível */
    .content { margin-top: 0; }
    .explica { margin-top: 28px; }
    .features { display: grid; gap: 10px; margin-top: 10px; }
    .feature { display: flex; gap: 12px; align-items: flex-start; }
    .feature .ico { width: 30px; height: 30px; font-size: 14px; background: var(--hilite-t); flex: 0 0 auto; }
    .feature strong { display: block; font-size: 14.5px; }
    .feature p { margin: 3px 0 0; }

    @media (min-width: 860px) {
      /* tela inicial é a única página de "vitrine" (pública, sem navegação de app) —
         deixa de ficar emoldurada como as demais telas e ocupa a largura toda do navegador */
      .home.app-shell { max-width: none; box-shadow: none; }

      .hero h1 { max-width: 480px; font-size: 36px; }
      .hero .sub { max-width: 480px; font-size: 14.5px; }
      .hero-cta { grid-auto-flow: column; max-width: 420px; }
      .features { grid-template-columns: repeat(2, 1fr); }
    }
  `,
})
export class Home {
  private readonly router = inject(Router);

  protected ir(url: string): void {
    this.router.navigateByUrl(url);
  }
}
