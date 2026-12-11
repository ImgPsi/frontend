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

Não existe "depois fazemos a versão mobile". O app é um único Angular responsivo, instalável como PWA (`public/manifest.webmanifest`). Toda tela nova ou alterada precisa ser validada em dois breakpoints antes de ser considerada pronta:

- Desktop (o padrão de qualquer navegador).
- Mobile (≤ 420px de largura) — é o caso mais comum para o paciente, que normalmente chega por um link de WhatsApp no celular.

Um app nativo empacotado (Capacitor) só é avaliado na Fase 11 do roadmap, e mesmo assim reaproveitaria a mesma API — não é um projeto paralelo.

## Stack e estrutura

| Camada | Escolha |
|---|---|
| Framework | Angular 22 — componentes standalone, signals, `@if`/`@for` (controle de fluxo nativo) |
| Estilo | CSS puro com variáveis (paleta em `styles.css`); sem biblioteca de componentes |
| Estado | `Store` (signals) em `src/app/data/store.ts`, hoje também responsável por persistir no `localStorage` |
| Backend | Nenhum ainda — ver `docs/FASES.md`. Quando existir, consumido via `HttpClient`, sem trocar a interface pública do `Store` |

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

## Roadmap e próximos passos

O roadmap de fases completo está em `docs/FASES.md`; o plano técnico detalhado da fase em andamento fica em `docs/fases/NN-nome.md` (hoje, `docs/fases/01-login.md`). Antes de começar trabalho novo, confira ali qual fase está ativa — não adiante funcionalidade de uma fase futura sem que a base da fase atual (ex.: autenticação real) já exista, mesmo que pareça mais rápido simular mais uma coisa.
