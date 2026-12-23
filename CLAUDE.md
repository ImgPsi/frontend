# CLAUDE.md — ImgPsi Frontend

Contexto para qualquer sessão (humana ou agente) trabalhando neste repositório. Leia isto antes de mudar código.

## O produto, em uma frase

SaaS brasileiro para psicólogos: blog pessoal personalizável + agendamento + pagamento (Pix/cartão) + documento fiscal automático (NFS-e para CNPJ, Receita Saúde para CPF) + área clínica (prontuário LGPD + sala de vídeo). Visão completa: `README.md` deste repositório e o repositório irmão `ImgPsi/backend`.

Duas pontas de usuário, nunca confundir:
- **Psicóloga** (cliente pagante): administra agenda, pacientes, financeiro, fiscal e personaliza o próprio blog.
- **Paciente da psicóloga**: vê horários, paga, acompanha recibos. Chega pelo link do blog — isto **não é** um app de busca de psicólogos.

## Estado atual

MVP navegável, **sem backend**: todas as telas existem e funcionam com dados simulados (`Store` + `localStorage`). A partir da Fase 1 (login), telas vão sendo ligadas à API real do repositório `ImgPsi/backend`, uma de cada vez — ver `docs/FASES.md`. Não assuma que uma tela já fala com um servidor real sem checar a fase correspondente.

## Regra obrigatória: documentar toda alteração

Nenhuma mudança de comportamento (não estilo/formatação) é considerada terminada sem:

1. **`CHANGELOG.md` atualizado** (seção `[Não lançado]`, formato Keep a Changelog) — o quê mudou e por quê, em uma linha.
2. **`docs/fases/NN-nome.md` da fase correspondente atualizado** — se a mudança pertence a uma fase do roadmap, marque o progresso ou feche os critérios de pronto. Se a mudança não se encaixa em nenhuma fase listada em `docs/FASES.md`, pare e decida se é um ajuste pequeno (documente só no CHANGELOG) ou se merece entrar no roadmap como fase/sub-item novo.
3. **Este `CLAUDE.md` atualizado**, se a mudança introduz uma convenção nova (um padrão de nome, uma forma nova de estruturar componente, uma lib nova) — a próxima pessoa/sessão não deve precisar ler o diff todo para descobrir a regra.
4. **ADR em `docs/decisions/`** (use `docs/decisions/template.md`) para decisão difícil de reverter: troca de biblioteca de estado, de estratégia de autenticação, de provedor de upload de imagem, etc. Decisão fácil de reverter não precisa de ADR.
5. **Mensagem de commit** no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), curta e no imperativo.

Comentário no código não substitui isso — comentário explica o *porquê* local; os documentos acima registram o *quê* e o *quando* para quem não estava na conversa.

## Web e mobile: não são fases separadas

Não existe "depois fazemos a versão mobile". O app é um único Angular responsivo, instalável como PWA (`public/manifest.webmanifest`). Toda tela nova ou alterada precisa ser validada em três larguras antes de ser considerada pronta:

- Mobile (≤ 420px de largura) — é o caso mais comum para o paciente, que normalmente chega por um link de WhatsApp no celular. Moldura de celular (`.app-shell`), menu inferior em pílula flutuante.
- Web/tablet (≥ 860px) — o menu em pílula vira uma barra de navegação fixa no topo (`position: sticky`); conteúdo ganha uma coluna de leitura mais larga (`.content`).
- Desktop amplo (≥ 1180px) — ver seção "Layout desktop (sidebar)" abaixo.

Um app nativo empacotado (Capacitor) só é avaliado na Fase 11 do roadmap, e mesmo assim reaproveitaria a mesma API — não é um projeto paralelo.

## Layout desktop (sidebar, >= 1180px)

A partir de 1180px de largura, `psi-layout`/`pac-layout` deixam de usar a barra de navegação fixa no topo (herdada do breakpoint de 860px) e passam a usar uma **barra lateral fixa**: é o jeito de uma tela grande aproveitar a largura disponível em vez de só esticar uma coluna central (ver `docs/` — motivação veio de feedback de que a versão web "não aproveitava o espaço"). Regras:

- O recuo lateral (`padding-left: 248px`) é aplicado pela classe `app-shell-nav` (em `psi-layout`/`pac-layout`), **não** em `.app-shell` diretamente — a Home pública (`pages/home/home.ts`) também usa `.app-shell`, mas não tem sidebar, e não deve ganhar esse recuo.
- `shared/pill-nav.ts` já contém um cabeçalho de marca (`.pill-nav-brand`, oculto fora desse breakpoint via CSS) — qualquer novo item de menu some automaticamente na barra lateral; não precisa de markup extra por página.
- `.dash-grid` (duas colunas, 1.6fr/1fr) e `.cols-2`/`.cols-3` (grades simples) existem em `styles.css` para telas que quiserem usar a largura extra como grade de cards em vez de coluna única — opcionais, nenhuma tela usa ainda. Ao aplicar, lembre que abaixo de 1180px essas classes não têm efeito (viram bloco normal, empilhado) — não depender delas para a ordem do conteúdo no mobile.
- Não adicionar uma segunda implementação de sidebar por página — é responsabilidade do layout (`psi-layout`/`pac-layout`), não de cada tela.

## Validação de formulários

Todo formulário (novo e os que forem revisados) segue o mesmo padrão — não inventar uma variação por tela:

- **Erro de formato de um campo específico** (obrigatório vazio, e-mail/CPF/CRP/telefone inválido, senhas não conferem) fica **embaixo do próprio input**: `<label class="field" [class.invalid]="tentou() && erroX()">` ao redor do campo + `@if (tentou() && erroX()) { <p class="field-error">{{ erroX() }}</p> }` logo depois do input. Cada campo tem seu próprio `computed()` de erro (`erroNome`, `erroEmail` etc.) — não usar uma lista única de strings (`erros()`) misturando tudo, como era antes.
- **Erro de regra de negócio** (duplicidade — "CPF já cadastrado", "e-mail já utilizado" — ou erro vindo do backend) **não** é erro de campo: vai num `<div class="alert-banner">` (ou `.alert-banner.info` para avisos não-bloqueantes) no **topo do formulário**, antes dos campos. Nunca misturar os dois tipos no mesmo lugar.
- Um sinal `tentou` (`signal(false)`) controla quando os erros começam a aparecer — nunca mostrar erro antes da primeira tentativa de envio. No `submit`, sempre: `tentou.set(true)`; se inválido, **não** chama a API/`Store` e foca o primeiro campo inválido (`viewChild` + `.nativeElement.focus()` — ver `focarPrimeiroInvalido()` em `cadastro.ts`/`novo-paciente.ts` como referência).
- Botão de envio mostra `<span class="spinner"></span>` (ou `.spinner.dark` sobre fundo claro) enquanto `carregando()` — já existe em `styles.css`, não reinventar com emoji/texto piscando.
- Isto cobre hoje `/entrar`, `/cadastro` e `/psicologa/pacientes/novo` como referência. Repetir o padrão ao revisar os demais formulários (`config`, `meu-site`, `prontuário`, `sessão` etc.) — ainda não convertidos.

## Stack e estrutura

| Camada | Escolha |
|---|---|
| Framework | Angular 22 — componentes standalone, signals, `@if`/`@for` (controle de fluxo nativo) |
| Estilo | CSS puro com variáveis (paleta em `styles.css`); sem biblioteca de componentes |
| Estado | `Store` (signals) em `src/app/data/store.ts`, hoje também responsável por persistir no `localStorage` |
| Backend | Nenhum ainda — ver `docs/FASES.md`. Quando existir, consumido via `HttpClient`, sem trocar a interface pública do `Store` |
| Cache de dado de API | `criarRecursoRemoto()` em `src/app/data/recurso-remoto.ts` — ver seção própria abaixo. Toda tela que a partir da Fase 2+ passar a buscar dado de negócio numa API usa isso, para não repetir o problema de recarregar/piscar loading só por causa de navegação |

```
public/                 # favicon, foto padrão do blog, manifest PWA
src/
  styles.css            # paleta, faixa roxa, cards, botões, menu em pílula
  app/
    app.routes.ts        # todas as rotas
    data/                # modelos, Store, utilitários, toast
    shared/               # topo, menu, calendário, QR, blog (view + tema), pipes
    pages/
      home/               # escolha da visão (demonstração)
      auth/                # login/cadastro da psicóloga, acesso do paciente, convite
      blog/                 # blog público e post
      psi/                  # painel da psicóloga
      pac/                  # área do paciente
```

## Convenções

- **Idioma**: nomes de rota, model, variável e texto de interface em **português** (é como o código já está — `Psicologa`, `Paciente`, `entrar`, `agendar`). Não misturar com inglês a meio caminho.
- **Componentes standalone**, template inline para componentes pequenos (padrão já usado em `pages/auth/entrar.ts`); extrair `.html`/`.css` separados só quando o template crescer (ver `pages/psi/meu-site.*` como referência de quando separar).
- **Signals** para estado local e para o que vem do `Store` — não introduzir outra forma de gerenciar estado (NgRx etc.) sem um ADR justificando.
- **Guards funcionais** (`CanActivateFn`), como em `data/guards.ts` — não voltar para guards baseados em classe.
- Nunca commitar senha, token ou dado real de paciente — nem nos dados de demonstração. As credenciais de demo (`isabela@exemplo.com` / `demo123`) existem só para apresentação e devem continuar óbvias como tal.
- Paleta e identidade visual do **app** ficam em `styles.css`; não confundir com a personalização de cor/fonte que cada psicóloga escolhe para o **próprio blog** (`SiteConfig`, tela "Meu site") — são duas coisas independentes.

## Cache de dados de API (telas ligadas a partir da Fase 2+)

Hoje só a Fase 1 (login) fala com o backend; por isso ainda **não existe** nenhuma tela buscando pacientes/agenda/site etc. numa API — isso é o que a Fase 2 em diante vai fazer, uma tela de cada vez (ver `docs/FASES.md`). Para que essa transição não reintroduza o problema clássico de SPA — tela recarregando dado que já tinha, ou mostrando loading de novo só porque o usuário navegou pra fora e voltou — toda busca de dado de negócio numa API **deve** usar `criarRecursoRemoto()` (`src/app/data/recurso-remoto.ts`) em vez de um `HttpClient`/`ngOnInit` cru:

- `recurso.dados()` — último valor carregado (fica disponível entre navegações; a tela não refaz a requisição só por ter sido remontada).
- `recurso.carregando()` — só fica `true` durante uma requisição de verdade; não liga de novo ao reaproveitar cache.
- `recurso.erro()` — mensagem de erro, se a última tentativa falhou (não é apagada por um sucesso anterior — ver o código).
- `recurso.carregar()` — chamado no `constructor`/efeito da tela (fire-and-forget); busca só se ainda não tem dado em cache, e deduplica chamadas concorrentes (duas telas pedindo o mesmo recurso ao mesmo tempo não viram duas requisições).
- `recurso.invalidar()` — chame depois de uma operação que altera esse dado (criar/editar/excluir), inclusive se a mudança foi feita por **outra** tela/fluxo que também usa o mesmo recurso. Não busca na hora; só marca para a próxima `carregar()` buscar de novo.
- `recurso.definir(valor)` — quando a própria tela já recebeu o valor novo (ex.: resposta de um POST de edição) e não faz sentido buscar de novo o que acabamos de receber.

Um recurso por domínio de dado (ex.: um para pacientes, outro para a agenda), normalmente guardado como propriedade do `Store` do mesmo jeito que os `computed()` de hoje — a tela continua só lendo um signal, como sempre leu.

## Confirmação de e-mail (Fase 1 — ver ADR 0001 do backend)

Cadastro de psicóloga, autocadastro de paciente e ativação de convite **nunca logam na hora**: o backend manda um e-mail de confirmação e só libera o acesso quando o link é clicado (ver `docs/decisions/0001-confirmacao-de-email-obrigatoria.md` no repositório `backend`). Isso molda o `Store`:

- `cadastrarPsicologa`/`cadastrarPaciente`/`ativarConvite` retornam `ResultadoCadastro` (`{ ok: true; verificado: false; email }` no caminho normal — mostre `<app-confirme-email [email]="..." />`; `{ ok: true; verificado: true }` só na reativação de um convite de conta que já era confirmada; `{ ok: false; erro }` em erro) em vez de logar/navegar direto.
- `entrarPsicologa`/`entrarPaciente` retornam `ResultadoLogin` (`'ok' | 'nao_verificado' | 'erro'`) — `'nao_verificado'` é um login com senha certa mas e-mail ainda não confirmado; mostre o mesmo `<app-confirme-email>` em vez do erro genérico.
- `verificarEmail(uid, token)` é chamado pela tela `/verificar-email/:uid/:token` (`pages/auth/verificar-email.ts`) — é o link que o e-mail abre; confirma e já loga.
- `reenviarVerificacao(email)` é o botão "não recebi" do `<app-confirme-email>` (componente em `shared/confirme-email.ts`) — sempre "sucede" do ponto de vista da tela, porque o backend nunca revela se o e-mail existe (evita vazar quem tem conta).

Qualquer tela nova que crie conta ou precise de login segue esse mesmo contrato — não reintroduzir um retorno `boolean` simples pra login/cadastro.

## Roadmap e próximos passos

O roadmap de fases completo está em `docs/FASES.md`; o plano técnico detalhado da fase em andamento fica em `docs/fases/NN-nome.md` (hoje, `docs/fases/01-login.md`). Antes de começar trabalho novo, confira ali qual fase está ativa — não adiante funcionalidade de uma fase futura sem que a base da fase atual (ex.: autenticação real) já exista, mesmo que pareça mais rápido simular mais uma coisa.
