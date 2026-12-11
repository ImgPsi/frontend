# Changelog — ImgPsi Frontend

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). Toda alteração relevante entra aqui — ver regra de documentação obrigatória no `CLAUDE.md`.

## [Não lançado]

### Adicionado
- Fase 1 — Login e autenticação: frontend passa a falar com o backend Django real para autenticação.
  - `src/environments/environment.ts`/`environment.prod.ts` com `apiUrl`.
  - `TokenStorage` (guarda o JWT, deriva `login` do token) e `AuthApi` (chamadas HTTP de autenticação).
  - Interceptor HTTP (`authInterceptor`) que anexa o access token e tenta um refresh automático num 401.
  - `Store`: `entrarPsicologa`, `cadastrarPsicologa`, `entrarPaciente`, `cadastrarPaciente`, `ativarConvite`, `trocarSenha` e `conviteInfo` agora chamam a API de verdade (viraram `async`, mesmo nome e parâmetros). `entrarDemo` passou a logar de verdade com as credenciais de demonstração.
  - Registros locais de demonstração (psicóloga/paciente) são "reivindicados" pelo id real do backend no primeiro login/cadastro, em vez de duplicados — preserva a agenda/pacientes simulados da Isabela.
  - Estado de carregamento em `/entrar` e `/site/:slug/acesso`, avisando que a primeira chamada pode demorar (Render gratuito "dorme").
- `CLAUDE.md` com regras, convenções e processo de documentação do projeto.
- `docs/FASES.md` com o roteiro de fases de implementação, começando pelo login.
- `docs/fases/01-login.md` com o plano técnico detalhado da Fase 1, atualizado para refletir o que foi implementado.
- `docs/decisions/template.md` para registrar decisões arquiteturais (ADR).

- `environment.prod.ts` atualizado com a URL real do backend em produção (`https://imgpsi.onrender.com/api`).

### Pendente
- Deploy do frontend na Vercel.
- Teste manual ponta a ponta num navegador de verdade contra o backend em produção, inclusive em viewport mobile.

## [0.1.0] — MVP navegável (antes deste changelog)

### Adicionado
- Todas as telas do MVP (blog público, painel da psicóloga, área do paciente) com dados simulados em `Store` + `localStorage`, sem backend.
