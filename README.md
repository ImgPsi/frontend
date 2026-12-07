# ImgPsi — Frontend

Interface web do **ImgPsi**, plataforma "tudo em um" para psicólogos brasileiros: blog pessoal personalizável, agenda online, pagamento (Pix e cartão), documento fiscal automático (NFS-e ou Receita Saúde) e área clínica (prontuário eletrônico e sala de vídeo).

> Repositório irmão: [ImgPsi/backend](https://github.com/ImgPsi/backend) (Django/Python).
>
> **Status:** MVP navegável com todas as telas e dados simulados. Veja "Rodando localmente" abaixo.

---

## A ideia

O psicólogo hoje junta três ou quatro ferramentas que não conversam entre si: o site (Wix ou um freelancer), a agenda e os pacientes (PsicoManager, Sinappsy…), o Pix cobrado à mão e a parte fiscal resolvida com a prefeitura ou o contador. O ImgPsi junta tudo isso num produto só, com módulos que se ligam e desligam conforme o plano.

### Três "frentes" de interface neste repositório

| Frente | Quem usa | O que tem |
|---|---|---|
| **Blog público** | Qualquer visitante (futuro paciente) | Página do psicólogo com capa, "Sobre mim", abordagem, posts e botão de agendar. Aparência definida pelo próprio psicólogo. |
| **Painel do psicólogo** | Psicólogo (cliente do ImgPsi) | Agenda, pacientes, financeiro, documentos fiscais, prontuário e **"Meu site"**: personalização de cores, fontes, imagem de capa, textos e posts. |
| **Área do paciente** | Paciente do psicólogo | Próxima sessão, agendar, pagar, valores e notas fiscais/recibos. |

O ImgPsi **não é um app de busca de psicólogos**. O paciente chega pelo link que o profissional divulga (ex.: `isabelamaria.imgpsi.com.br`).

### Identidade visual (v1)

| Elemento | Cor |
|---|---|
| Botões principais | `#7C3AED` |
| Hover dos botões | `#5B21B6` |
| Fundo geral | `#FAF9FC` |
| Cards | `#FFFFFF` |
| Destaques e indicadores | `#A78BFA` |
| Links | `#6D28D9` |
| Informações positivas | `#14B8A6` |
| Alertas | `#F0B45A` |
| Notificações | `#EC4899` |
| Textos | `#21182B` |

Elementos de assinatura do layout: faixa roxa com borda curva no topo, menu inferior flutuante escuro em formato de pílula, etiqueta indicando a visão (psicóloga/paciente) e títulos em Poppins. O design não deve imitar o de concorrentes (ex.: psiOne).

> Essa paleta é a do **app**. O **blog** de cada psicólogo usa as cores e fontes que ele escolher em "Meu site".

---

## Status: MVP navegável (sem backend)

Todas as telas já existem e o fluxo funciona de ponta a ponta com **dados simulados**. Nada vai para servidor: o estado fica em memória e é salvo no `localStorage` do navegador, então as edições continuam lá depois de recarregar a página.

| Rota | Tela |
|---|---|
| `/` | Início da demonstração: entrar como psicóloga, como paciente ou ver o blog |
| `/entrar` · `/cadastro` | Login e cadastro da psicóloga (CRP obrigatório) |
| `/site/isabela-maria` | **Blog público** (modelos Sereno e Aurora) e posts em `/site/isabela-maria/post/:id` |
| `/site/:slug/acesso` | Entrada do paciente: aparece ao clicar em "Agendar" no blog (entrar ou criar cadastro) |
| `/convite/:codigo` | Link que a psicóloga envia ao paciente cadastrado por ela, para ele criar a senha |
| `/psicologa` | Painel: sessões do dia, faturamento, cancelamentos, pendências fiscais, próximos atendimentos |
| `/psicologa/agenda` | Agenda: prontuário da sessão, marcar como realizada (só depois do início) e cancelar com motivo obrigatório |
| `/psicologa/sessoes/:id` | Registro da evolução de uma sessão |
| `/psicologa/pacientes` · `/novo` · `/:id` | Lista, cadastro com dados básicos + link de convite, e ficha com os registros (somente leitura) |
| `/psicologa/fiscal` · `/fiscal/:id` | Regime (editável), recibos pendentes e emitidos, documento simulado |
| `/psicologa/meu-site` | **Editor do blog**: modelo, cor (vale também para o app), fonte, textos e posts com imagens |
| `/psicologa/config` | Configurações (engrenagem ao lado do sino): foto, dados pessoais e profissionais, formato, valores, dias e horários, senha, sair |
| `/paciente` | Início do paciente: próxima sessão, cancelamentos, pagamento pendente, valores, recibos |
| `/paciente/agendar` | Calendário do mês + horários livres; também remarca (`?remarcar=ID`) |
| `/paciente/pagar/:id` | Pagamento por Pix (QR ilustrativo) ou cartão (formulário de demonstração) |
| `/paciente/recibos` · `/:id` | Recibos e o documento simulado (Receita Saúde ou NFS-e) para imprimir/salvar em PDF |
| `/paciente/sala/:id` | Sala de vídeo simulada |

**Acessos de demonstração** (não use senhas reais):

| Quem | E-mail | Senha |
|---|---|---|
| Psicóloga | `isabela@exemplo.com` | `demo123` |
| Paciente (Rafael) | `rafael@exemplo.com` | `demo123` |
| Convite pendente (Carlos) | abrir `/convite/convite-carlos` | cria a senha |

**Fluxo para apresentar:** entre como psicóloga → em "Site", mude a cor (o app muda junto), a fonte e publique um post com imagem → abra o blog → "Agendar sessão" → crie um cadastro de paciente → escolha dia e horário → pague com Pix → veja o recibo do paciente → na visão da psicóloga, o recibo aparece em "Fiscal" para transmitir. O botão **"Restaurar dados de demonstração"** (tela inicial ou Configurações) volta tudo ao estado original.

### Instalar como app no celular

O site tem manifesto e ícones de app (`public/manifest.webmanifest`), então abre em tela cheia, sem a barra do navegador:

- **iPhone (Safari):** Compartilhar → "Adicionar à Tela de Início".
- **Android (Chrome):** menu ⋮ → "Instalar app" (ou "Adicionar à tela inicial"). Em alguns aparelhos o próprio Chrome mostra o convite para instalar.

> A foto da Isabela fica em `public/isabela.jpg` e é publicada junto com o site. Troque por outra imagem se ela não tiver autorizado o uso público.

## Rodando localmente

Requisitos: **Node.js 22.12 ou mais novo** (exigência do Angular 22).

```bash
npm install
npm start            # http://localhost:4200
```

Build de produção: `npm run build` (saída em `dist/imgpsi/browser`).

## Deploy grátis na Vercel

1. Em [vercel.com](https://vercel.com), **Add New → Project** e importe o repositório `ImgPsi/frontend`.
2. Deixe as configurações padrão: o `vercel.json` já define o comando de build, a pasta de saída e o redirecionamento das rotas para o `index.html`.
3. **Deploy.** Cada push na `main` publica de novo, e cada pull request ganha um link de prévia.

## Stack

| Camada | Escolha |
|---|---|
| Framework | Angular 22 (componentes standalone, signals, controle de fluxo `@if`/`@for`) |
| Estilo | CSS puro com variáveis (paleta abaixo); sem biblioteca de componentes |
| Fontes | Google Fonts: Poppins (títulos do app), Inter (texto), Crimson Text (opção serifada do blog) |
| Dados | Serviço `Store` com signals + `localStorage` (`src/app/data/store.ts`) |
| Hospedagem | Vercel (plano Hobby, gratuito) |
| Backend (próximo passo) | API Django no Render (repositório `ImgPsi/backend`) |

### Ligando ao backend depois

Hoje as telas só conversam com o `Store`. Quando a API existir, basta trocar os métodos do `Store` (`agendar`, `pagar`, `atualizarSite`…) por chamadas HTTP (`HttpClient`), sem mexer nas telas. Lembrete: no plano gratuito do Render, a API **dorme após 15 minutos sem uso** e leva cerca de 1 minuto para acordar, então vale mostrar um carregamento amigável na primeira chamada.

## Escolhas para o MVP (gratuitas e simples)

| Necessidade | Escolha no MVP |
|---|---|
| Componentes | CSS próprio (já feito); nenhuma biblioteca para instalar |
| Estado | Signals nativos |
| Blog público | Rotas do próprio Angular (`/site/:slug`) |
| Endereço do blog | Caminho (`imgpsi.com.br/site/nome`) em vez de subdomínio |
| Formulários | Campos simples com signals (sem biblioteca) |
| Upload de foto | Lida no navegador e reduzida para caber no `localStorage`; depois vai para o Cloudinary via backend |
| Pix | QR ilustrativo; o real virá do gateway de pagamento |
| Deploy | Vercel Hobby |
| Erros | Sentry (plano Free), quando houver usuários de teste |

## Depois do MVP: opções permanentes e escaláveis

| Tema | Opções |
|---|---|
| SEO do blog | Angular SSR (`@angular/ssr`) na Vercel; ou pré-renderização por psicólogo |
| Subdomínio por psicólogo | Domínio curinga `*.imgpsi.com.br` na Vercel; domínio próprio no plano Completo |
| Componentes | Tailwind + componentes próprios, PrimeNG, Angular Material, Spartan/ui |
| Estado | NgRx SignalStore quando o painel crescer |
| Cliente da API | Gerado do OpenAPI do backend (`ng-openapi-gen` / `openapi-generator`) |
| Agenda avançada | FullCalendar |
| Editor de posts | TipTap (`ngx-tiptap`), ngx-quill |
| Gráficos | Chart.js (`ng2-charts`), ECharts |
| App instalável | PWA (`@angular/pwa`); Capacitor para as lojas |
| Testes | Vitest/Jest + Playwright |

## Estrutura

```
public/                 # favicon e foto padrão do blog
src/
  styles.css            # paleta, faixa roxa, cards, botões, menu em pílula
  app/
    app.routes.ts       # todas as rotas
    data/               # modelos, Store (estado + localStorage), utilitários, toast
    shared/             # faixa do topo, menu, calendário, QR, blog (view + tema), pipes
    pages/
      home/             # escolha da visão
      auth/             # login/cadastro da psicóloga, acesso do paciente, convite
      blog/             # blog público e post
      psi/              # painel, agenda, sessão, pacientes, fiscal, meu site, configurações
      pac/              # início, agendar, pagar, recibos, sala
```

## Roadmap

| Fase | Entrega |
|---|---|
| 0 — Validação | Protótipo clicável do blog e da agenda |
| 1 — MVP | Blog com templates + "Meu site" + agendamento do paciente |
| 2 — Pagamento e fiscal PJ | Checkout Pix/cartão, telas de NFS-e |
| 3 — Fiscal PF e prontuário | Fluxo assistido do Receita Saúde, prontuário |
| 4 — Clínica | Sala de vídeo, domínio próprio, múltiplos profissionais |

## Licença

Veja [LICENSE](LICENSE).
