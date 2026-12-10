# Effort, branch e worktree no compositor — plano de implementação

> **Para quem executa:** use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans. Os passos usam caixas `- [ ]`.

**Objetivo:** a linha acima da caixa de mensagem do agente principal passa a mostrar `effort`, a branch e se a sessão está num worktree.

**Arquitetura:** o `effort` entra no arquivo de contexto que o tap já grava e viaja dentro de `ContextInfo`; a branch já existe em `AgentInfo.gitBranch`; o worktree é detectado no servidor lendo o `.git` e vira `AgentInfo.worktree`. O cliente só monta os rótulos.

**Tecnologias:** TypeScript, Node sem dependências de runtime, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-effort-branch-worktree-no-compositor-design.md`. Ajuste em relação ao spec: o `effort` fica em `ContextInfo.effort` (não em `AgentInfo.effort`), porque assim usa o caminho do contexto sem plumbing novo.

## Restrições globais

- Nada muda em `shared/world/` nem em `server/world/`; os campos novos não entram no que vai ao Habblaud World.
- O tap grava só `sessionId, percent, tokens, window, fetchedAt` e agora `effort`; nenhum outro campo do JSON da statusline.
- Todo texto visível passa por `tr('texto em PT')`, com tradução em `shared/locales/{en,es,fr}.ts`; `npm run i18n:check` limpo.
- Entrada em "Não lançado" › "Adicionado" do `CHANGELOG.md`.
- Sem comentários explicativos no código; o porquê vai para o spec.
- Commits sem `Co-Authored-By`, e só quando o usuário pedir.

## Foco de revisão

- Sessão sem tap: sem `effort`, a linha continua como hoje.
- `effort` vazio, nulo ou de tipo errado no JSON: ignorado.
- Pasta fora de git, ou que não existe mais: `worktree` ausente, sem erro.
- `.git` como arquivo (worktree) e como pasta (repo): `true` e `false`.
- Agente `done`/`offline`, subagente e Codex: sem os campos novos.

---

### Task 1: effort no tap e no leitor de contexto

**Arquivos:**
- Modificar: `scripts/statusline-tap.mjs` (`contextRecord`, `writeContext`)
- Modificar: `server/accounts/context.ts` (`parseContextFile`)
- Modificar: `shared/types.ts` (`ContextInfo`)
- Testar: `server/test/statusline.test.ts`, `server/accounts/context.test.ts`

**Interfaces:**
- Produz: `ContextInfo.effort?: string`; `contextRecord(input, now)` devolve também `effort?: string`.

- [ ] **Passo 1: testes que falham**
  - `statusline.test.ts`: `contextRecord: grava o effort quando vem em effort.level` (entrada com `effort: { level: 'high' }` → registro com `effort: 'high'`); `contextRecord: ignora effort vazio ou de tipo errado` (`{ level: '' }`, `{ level: 5 }`, `effort: 'high'` → sem a chave `effort`). Os testes existentes de `toEqual` continuam valendo (sem `effort` na entrada, sem a chave).
  - `context.test.ts`: `parseContextFile lê effort` (`"effort":"medium"` → `info.effort === 'medium'`) e `ignora effort que não é texto`.
- [ ] **Passo 2:** `npx vitest run server/test/statusline.test.ts server/accounts/context.test.ts` — esperado: os 4 novos falham.
- [ ] **Passo 3:** implementar. No tap, `effort` entra no registro só se `input.effort?.level` for string não vazia (aparada, até 16 caracteres); em `writeContext`, a comparação de "nada mudou" inclui `effort`. No `parseContextFile`, `info.effort` recebe o texto aparado quando válido. Em `shared/types.ts`, `effort?: string` em `ContextInfo`.
- [ ] **Passo 4:** repetir o comando do passo 2 — esperado: tudo verde.

### Task 2: detecção de worktree no servidor

**Arquivos:**
- Criar: `server/sources/worktree.ts`, `server/sources/worktree.test.ts`
- Modificar: `shared/types.ts` (`AgentInfo.worktree?: boolean`)
- Modificar: `server/model/office.ts` (laço de snapshot, perto da linha 1078)

**Interfaces:**
- Produz: `isWorktree(dir: string): boolean | undefined` — sobe de `dir` até achar `.git`; `true` se for arquivo, `false` se for pasta, `undefined` se não achar ou der erro. Não executa `git`.
- Produz: `AgentInfo.worktree?: boolean`.

- [ ] **Passo 1: testes que falham** em `worktree.test.ts` (usar `tempDir` de `server/test/fixtures`): `pasta com .git como pasta → false`, `.git como arquivo → true`, `subpasta do projeto sobe até o .git`, `sem .git em nenhum ancestral → undefined`, `pasta inexistente → undefined`.
- [ ] **Passo 2:** `npx vitest run server/sources/worktree.test.ts` — esperado: falha por módulo ausente.
- [ ] **Passo 3:** implementar `isWorktree` com `statSync`; parar no diretório raiz.
- [ ] **Passo 4:** `office.ts`: no laço que já trata `a.provider` claude de agente principal vivo, preencher `a.worktree` com `isWorktree(this.roomPath(a.roomId))` quando o resultado não for `undefined`. Cache por caminho num `Map<string, { at: number; value: boolean | undefined }>` com validade de 30 s, para não varrer o disco a cada snapshot. Teste em `server/model/office.test.ts` (ou o arquivo de testes do office já existente): `agente principal claude vivo recebe worktree`, `subagente, Codex e agente done não recebem`.
- [ ] **Passo 5:** `npx vitest run server/sources/worktree.test.ts server/model` — esperado: verde.

### Task 3: rótulos e linha do compositor

**Arquivos:**
- Modificar: `client/src/ui/composer-model.ts`, `client/src/ui/composer.ts` (`syncContext`, linha 262 e 491)
- Modificar: `shared/locales/en.ts`, `es.ts`, `fr.ts`
- Testar: `client/src/ui/composer-model.test.ts`

**Interfaces:**
- Consome: `ContextInfo.effort`, `AgentInfo.gitBranch`, `AgentInfo.worktree`.
- Produz: `agentExtras(agent: AgentInfo | undefined): string[]` em `composer-model.ts` — só para agente principal vivo; devolve na ordem `effort <nível>`, `⎇ <branch>`, e `worktree` ou `repo`; item sem dado é omitido; `worktree` e `repo` só aparecem quando `worktree` não é `undefined`.

- [ ] **Passo 1: testes que falham** em `composer-model.test.ts`: `agentExtras: principal vivo com tudo → ['effort high', '⎇ feat/x', 'worktree']`, `repo principal → termina em 'repo'`, `sem effort, sem branch e sem worktree → []`, `subagente, offline e done → []`, `branch longa é cortada em 32 caracteres com …`.
- [ ] **Passo 2:** `npx vitest run client/src/ui/composer-model.test.ts` — esperado: falha por função ausente.
- [ ] **Passo 3:** implementar `agentExtras` usando `isLiveMain` e `tr()`: `tr('effort {0}', [nível])`, `tr('worktree')`, `tr('repo')`. Em `composer.ts`, `syncContext` recebe `extras: string[]`; a linha vira `modelo · ctx … · extra1 · extra2`, e a linha fica oculta só se não houver modelo, contexto nem extras; o `aria-label` inclui os extras.
- [ ] **Passo 4:** adicionar as três chaves (`effort {0}`, `worktree`, `repo`) aos três arquivos de locale; `npm run i18n:check` — esperado: limpo.
- [ ] **Passo 5:** `npx vitest run client/src/ui` — esperado: verde.

### Task 4: changelog e verificação final

**Arquivos:**
- Modificar: `CHANGELOG.md` (seção `[Não lançado]` › `### Adicionado`)

- [ ] **Passo 1:** entrada: "**Effort, branch e worktree acima da caixa de mensagem.** A linha do agente principal mostra o effort da sessão (com o tap de statusline instalado), a branch e se ele trabalha num worktree ou no repositório principal."
- [ ] **Passo 2:** `npm run typecheck && npm test && npm run i18n:check` — esperado: tudo limpo.
- [ ] **Passo 3:** `npm run build`; reiniciar o servidor do Habblaud e conferir a linha no navegador (effort só aparece depois de `npm run usage:install`).
- [ ] **Passo 4:** `graphify update .` no Habblaud ao encerrar.
