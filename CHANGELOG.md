# Changelog — ImgPsi Frontend

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Toda alteração relevante entra aqui — ver regra de documentação obrigatória no `CLAUDE.md`.

## [Não lançado]

### Adicionado
- Redesign visual e responsividade desktop (primeira leva — ver `CLAUDE.md`, seções "Layout desktop (sidebar)" e "Validação de formulários"):
  - `styles.css`: tokens de profundidade (`--shadow-sm/lg`, `--danger`, `--surface-2`), foco visível (`:focus-visible`) em todo elemento interativo, sistema de validação (`.field.invalid`, `.field-error`, `.alert-banner`), indicadores de carregamento (`.spinner`, `.skeleton`) e um novo breakpoint `>= 1180px`: o menu (antes barra fixa no topo a partir de 860px) vira uma barra lateral fixa (`.pill-nav` em coluna, com cabeçalho de marca `.pill-nav-brand`), e o conteúdo ganha até 1040px de largura — em vez de só esticar uma coluna central, a versão desktop ampla agora aproveita a largura horizontal (ver doc de responsividade). Utilitários `.dash-grid`/`.cols-2`/`.cols-3` disponíveis para telas que quiserem grade em vez de coluna única (ainda não aplicados a nenhuma tela).
  - `shared/pill-nav.ts`: cabeçalho de marca (oculto fora do modo sidebar).
  - `pages/psi/psi-layout.ts`/`pages/pac/pac-layout.ts`: classe `app-shell-nav` para escopar o recuo do conteúdo à sidebar (a Home pública, que também usa `.app-shell` mas não tem menu, não é afetada).
  - Padrão único de validação de formulário aplicado em `/entrar`, `/cadastro` e `/psicologa/pacientes/novo`: erro de formato de campo (obrigatório, e-mail/CPF/CRP inválido etc.) aparece com borda vermelha + mensagem embaixo do próprio input; erro de regra de negócio (ex.: "CPF já cadastrado", erro do servidor) aparece num alerta global no topo do formulário, nunca misturado com os de campo; ao tentar enviar um formulário inválido, o foco vai para o primeiro campo com erro; botões de envio mostram spinner (`.spinner`) durante `carregando()`.
- Fase 1 — Login e autenticação: frontend passa a falar com o backend Django real para autenticação.
  - `src/environments/environment.ts`/`environment.prod.ts` com `apiUrl`.
  - `TokenStorage` (guarda o JWT, deriva `login` do token) e `AuthApi` (chamadas HTTP de autenticação).
  - Interceptor HTTP (`authInterceptor`) que anexa o access token e tenta um refresh automático num 401.
  - `Store`: `entrarPsicologa`, `cadastrarPsicologa`, `entrarPaciente`, `cadastrarPaciente`, `ativarConvite`, `trocarSenha` e `conviteInfo` agora chamam a API de verdade (viraram `async`, mesmo nome e parâmetros). `entrarDemo` passou a logar de verdade com as credenciais de demonstração.
  - Registros locais de demonstração (psicóloga/paciente) são "reivindicados" pelo id real do backend no primeiro login/cadastro, em vez de duplicados — preserva a agenda/pacientes simulados da Isabela.
  - Estado de carregamento em `/entrar` e `/site/:slug/acesso`, avisando que a primeira chamada pode demorar (Render gratuito "dorme").
- Versão web da interface: breakpoint `>= 860px` em `styles.css` tira a moldura de celular (`.app-shell`), o menu inferior em pílula vira uma barra de navegação fixa no topo (`.pill-nav`, reordenada antes do `<router-outlet>` em `psi-layout`/`pac-layout` para funcionar com `position: sticky`) e o conteúdo ganha uma coluna de leitura mais larga. `/entrar` e `/cadastro` ganharam um painel de apresentação ao lado do formulário (`.auth-visual`) nessa largura, em vez de só centralizar a versão mobile.
- Botão "Início" com cara de botão (`.btn-voltar`, borda + fundo) no lugar do link de texto (`.link-btn`) em `/entrar`, `/cadastro` e no acesso do paciente (`/site/:slug/acesso`).
- Tela inicial (`/`, `Home`) reescrita como explicação do produto para a psicóloga/psicólogo (o que é, funcionalidades, "Criar conta"/"Entrar" em destaque); o acesso de demonstração (visão do paciente, blog público, restaurar dados) virou uma seção secundária "Modo demonstração" no fim da página, já que o paciente nunca chega por esta tela.
- Configurações (`/psicologa/config`) reorganizadas em abas (Perfil, Atendimento, Horários, Conta) em vez de uma única página longa.
- `CLAUDE.md` com regras, convenções e processo de documentação do projeto.
- `docs/FASES.md` com o roteiro de fases de implementação, começando pelo login.
- `docs/fases/01-login.md` com o plano técnico detalhado da Fase 1, atualizado para refletir o que foi implementado.
- `docs/decisions/template.md` para registrar decisões arquiteturais (ADR).

- `environment.prod.ts` atualizado com a URL real do backend em produção (`https://imgpsi.onrender.com/api`).
- `src/app/data/recurso-remoto.ts` (`criarRecursoRemoto()`): utilitário de cache/estado de requisição em signals (dados/carregando/erro + dedupe de chamadas concorrentes + `invalidar()`/`definir()`), preparando o padrão que as telas de negócio vão usar a partir da Fase 2 para buscar dado de API sem refazer a requisição nem piscar loading só por causa de navegação entre telas. Investigação: hoje nenhuma tela de negócio fala com API (só o login, Fase 1), então o sintoma relatado (refetch/spinner ao voltar pra uma tela) não reproduz no código atual — isso é trabalho preventivo para a próxima fase, ver `CLAUDE.md`.
- Confirmação de e-mail obrigatória (acompanha o backend — ver ADR 0001 lá): cadastro, autocadastro de paciente e ativação de convite não logam mais na hora; agora mostram o cartão "confirme seu e-mail" (`shared/confirme-email.ts`, componente `ConfirmeEmail`, com botão de reenviar) até o link do e-mail ser clicado.
  - `AuthApi`: `cadastrarPsicologa`/`cadastrarPaciente`/`ativarConvite` mudaram de tipo de retorno (não trazem mais tokens no caminho normal); novos métodos `verificarEmail(uid, token)` e `reenviarVerificacao(email)`.
  - `Store`: `entrarPsicologa`/`entrarPaciente` agora retornam `ResultadoLogin` (`'ok' | 'nao_verificado' | 'erro'`) em vez de `boolean`; `cadastrarPsicologa`/`cadastrarPaciente`/`ativarConvite` agora retornam `ResultadoCadastro` em vez de `string | null`/`boolean`; novos métodos `verificarEmail`/`reenviarVerificacao`. Ver seção própria no `CLAUDE.md`.
  - Nova rota pública `/verificar-email/:uid/:token` (`pages/auth/verificar-email.ts`) — é a página que o link do e-mail abre.
  - Telas atualizadas para o novo contrato: `pages/auth/entrar.ts`, `pages/auth/cadastro.ts`, `pages/auth/acesso-paciente.ts`, `pages/auth/convite.ts`.

### Corrigido
- `.auth-visual` (painel de apresentação roxo de `/entrar` e `/cadastro`) ficava sem nenhum estilo abaixo de `860px`, aparecendo como texto cru acima do formulário no celular; agora só existe no layout de duas colunas do desktop (`display: none` por padrão, `flex` a partir de `860px`).
- Tela inicial (`/`): o título "O que o ImgPsi faz por você" ficava sobre o roxo da faixa (`.band`), ilegível, por herdar a margem negativa de `.content` pensada para os cards do painel da psicóloga; a home agora cancela essa margem.
- Tela inicial (`/`): removida a seção "Modo demonstração" (acesso como psicóloga/paciente de exemplo, blog público, restaurar dados) — o acesso de demonstração continua disponível por `/entrar` com as credenciais de demo.
- Tela inicial (`/`): no desktop, a `.app-shell` ficava limitada a `980px` como as demais telas do app, deixando faixas vazias nas laterais; por ser a única tela de vitrine (pública, sem navegação), passa a ocupar a largura toda do navegador.
- Campo "Nascimento" (`type="date"`) ao lado de outro campo num `.row` (acesso do paciente e cadastro de paciente pela psicóloga): o widget nativo de data tem uma largura mínima que o CSS não consegue encolher, e ele furava a borda do card no celular; a dupla agora quebra linha quando não cabe lado a lado.
- Acesso do paciente (`/site/:slug/acesso`): essa tela não seguia a mesma estrutura de `.auth-top` + `.auth-form-side` de `/entrar` e `/cadastro`, então o layout de duas colunas do desktop (`@media (min-width: 860px)`) jogava o botão "Voltar ao blog" e o card lado a lado soltos, em vez de empilhados e centralizados.

### Pendente
- Deploy do frontend na Vercel.
- Teste manual ponta a ponta num navegador de verdade contra o backend em produção, inclusive em viewport mobile.

## [0.1.0] — MVP navegável (antes deste changelog)

### Adicionado
- Todas as telas do MVP (blog público, painel da psicóloga, área do paciente) com dados simulados em `Store` + `localStorage`, sem backend.
