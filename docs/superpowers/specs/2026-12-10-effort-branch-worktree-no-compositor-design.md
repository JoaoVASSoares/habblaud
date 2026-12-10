# Effort, branch e worktree no compositor

Design curto, aprovado em 2026-12-10.

## Intenção

A linha acima da caixa de mensagem do agente principal mostra `Modelo · ctx [███░░░░░] 32%`. Quem usa vários agentes e
worktrees ao mesmo tempo precisa ver, sem abrir o terminal, em que effort a sessão roda, em que branch ela trabalha e
se isso acontece num worktree ou no repositório principal.

## Objetivos

- A linha passa a `Modelo · ctx [███░░░░░] 32% · effort medium · ⎇ branch · worktree` (ou `repo` quando não é worktree).
- Campo sem dado não aparece (sem tap, sem effort; fora de git, sem branch nem worktree).
- Vale para o agente principal vivo, o mesmo critério da barra de contexto.

## Não objetivos

- Subagentes e agentes do Codex não ganham os campos novos.
- Nada do que é novo entra no que o Habblaud envia ao Habblaud World. `shared/world/` e `server/world/` não mudam.
- O tap continua gravando só o necessário: o `effort` é o único campo novo do JSON da statusline.

## Decisões

- **Effort:** `scripts/statusline-tap.mjs` grava `effort` (valor de `effort.level`) no `context/<sessão>.json`.
  `server/accounts/context.ts` lê o campo e o entrega em `ContextInfo.effort`, que já chega ao cliente junto do contexto. Sem o tap instalado, não há effort.
- **Branch:** já existe em `AgentInfo.gitBranch` (lido do transcript); só falta o cliente mostrá-lo.
- **Worktree:** o servidor sobe a partir da pasta do projeto até achar `.git`; se for arquivo (e não pasta), é worktree.
  Não executa `git`. O resultado fica em cache por pasta. Vira `AgentInfo.worktree` (`true` ou `false`; ausente se não
  achou `.git`).
- **Cliente:** `composer-model.ts` monta os rótulos novos; `composer.ts` os acrescenta à linha de contexto. Texto visível
  por `tr()`, com traduções em `shared/locales/`.

## Abordagens consideradas

1. Campos novos no `AgentInfo`, preenchidos pelo servidor (escolhida): segue o caminho do contexto e do `gitBranch`.
2. Cliente descobrir branch e worktree sozinho: o navegador não lê o disco.
3. Rodar `git` no servidor: dá o mesmo resultado, mas cria processo por agente a cada ciclo.

## Contexto de 1M

A janela de 1M já é tratada: com o tap, o percentual vem do próprio Claude Code e a janela mostrada é a efetiva de 400k
(`effectiveWindow`). Sem o tap, a estimativa usa 400k se o modelo tem `[1m]` ou se os tokens passam de 200k. Esta
mudança não altera esse cálculo.

## Para o plano

- Testes: `scripts` do tap, `server/accounts/context.test.ts`, detecção de worktree, `composer-model` do cliente.
- `npm run i18n:check` e entrada em "Não lançado" no `CHANGELOG.md`.
