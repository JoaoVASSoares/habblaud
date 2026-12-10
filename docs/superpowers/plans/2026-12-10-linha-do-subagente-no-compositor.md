# Linha do subagente no compositor Implementation Plan

> **Substituído:** o desenho mudou depois do primeiro teste. Vale o design em `docs/superpowers/specs/2026-12-10-linha-do-subagente-no-compositor-design.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mostrar, acima do campo de texto de um subagente ativo, a linha `Agent(tipo: descrição) Modelo`, como o Claude Code.

**Architecture:** O servidor passa a expor o tipo cru do subagente em `AgentInfo.subagentType`. O cliente ganha um helper puro (`subagentLine`) que monta o texto a partir de `subagentType`, `title` e `model`, e o `Composer` o desenha na linha `ui-msg__context`, que hoje só existe para agente principal.

**Tech Stack:** TypeScript, Vitest, DOM sem framework (`h`, `setText`, `setAttr`).

**Spec:** `docs/superpowers/specs/2026-12-10-linha-do-subagente-no-compositor-design.md`

## Global Constraints

- Formato: `Agent(tipo: descrição) Modelo`; sem tipo `Agent(descrição) Modelo`; sem descrição `Agent(tipo) Modelo`; sem nenhum dos dois, `Agent Modelo`.
- O modelo vai no final, formatado por `prettyModel` (`client/src/ui/format.ts`), igual ao agente principal ("Opus 5.5").
- Descrição cortada em 80 caracteres com `…`; o texto completo vai no `title` e no `aria-label`.
- A barra `ctx [███]` não aparece para subagente. O campo de texto do subagente continua desligado.
- Nada muda na linha do agente principal (`modelToShow` e `contextToShow` continuam só para agente principal vivo).
- `Agent(` é o nome da ferramenta do Claude Code, fica literal (sem `tr()`); não há texto novo para traduzir, mas rodar `npm run i18n:check`.
- Não mexer em `shared/world/` nem `server/world/`.
- Sem comentários explicativos no código; commits sem `Co-Authored-By`.
- Depois de modificar arquivos, rodar `graphify update .` na raiz do projeto.
- Antes de dar tipagem por resolvida: `npx tsc --noEmit` limpo (e `npm run typecheck`).

## Review Focus

- Subagente sem tipo e sem descrição: a linha mostra só `Agent` + modelo, sem parênteses vazios.
- Descrição com quebra de linha ou espaços repetidos: vira uma linha só, com espaços simples.
- Descrição maior que 80 caracteres: cortada com `…`, texto completo no `title`.
- Subagente sem `model` ainda: a linha mostra `Agent(...)` sem modelo e sem separador sobrando.
- Subagente `done` ou `offline`, ou agente principal: o helper devolve `undefined` (a linha do principal não muda).
- Voltar de um subagente para o principal na mesma caixa: o `title` do elemento não pode ficar com o texto do subagente.

---

### Task 1: Tipo do subagente em `AgentInfo`

**Files:**
- Modify: `shared/types.ts` (interface `AgentInfo`, perto de `role`/`title`)
- Modify: `server/model/office.ts` (`addSub`, onde `info.title` é preenchido)
- Modify: `shared/demo/simulator.ts` (criação do subagente do demo, ~linha 700)
- Test: `server/model/office.test.ts`

**Interfaces:**
- Produces: `AgentInfo.subagentType?: string` — tipo cru informado na chamada do Agent (`"general-purpose"`, `"Explore"`); ausente quando a chamada não indicou tipo.

- [ ] **Step 1: Write the failing test** em `server/model/office.test.ts`, num `describe('tipo do subagente no AgentInfo')` usando `makeOffice`:
  - `it('guarda o tipo cru do subagente')`: `addSub('s1:a', 'general-purpose')`; `expect(office.get('s1:a')!.subagentType).toBe('general-purpose')`.
  - `it('sem tipo, o campo não existe')`: `addSub('s1:b')`; `expect(office.get('s1:b')!.subagentType).toBeUndefined()`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run server/model/office.test.ts -t "tipo do subagente no AgentInfo"`
Expected: FAIL (`subagentType` indefinido / erro de tipo).

- [ ] **Step 3: Implement** `subagentType?: string` em `AgentInfo` (`shared/types.ts`) com docblock de uma linha no padrão do arquivo; em `Office.addSub`, `if (p.subagentType) info.subagentType = p.subagentType;` ao lado de `info.title`. No simulador do demo, preencher `subagentType` com o mesmo valor de `role` quando o pai não é Codex.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run server/model/office.test.ts shared/demo && npm run typecheck`
Expected: PASS e typecheck limpo.

- [ ] **Step 5: Commit**

```bash
git add shared/types.ts server/model/office.ts shared/demo/simulator.ts server/model/office.test.ts
git commit -m "feat(server): expõe o tipo do subagente em AgentInfo"
```

---

### Task 2: Helper `subagentLine`

**Files:**
- Modify: `client/src/ui/composer-model.ts` (junto de `modelToShow`, ~linha 303; já importa `prettyModel`)
- Test: `client/src/ui/composer-model.test.ts`

**Interfaces:**
- Consumes: `AgentInfo.subagentType`, `AgentInfo.title`, `AgentInfo.model`, `AgentInfo.kind`, `AgentInfo.status`; `prettyModel(model)` de `./format`.
- Produces:
  ```ts
  export const SUBAGENT_TITLE_MAX = 80;
  export interface SubagentLine { label: string; model?: string; full: string }
  export function subagentLine(agent: AgentInfo | undefined): SubagentLine | undefined
  ```
  `label` = `Agent(...)` já cortado; `model` = `prettyModel` ou ausente; `full` = rótulo sem corte + modelo, para `title`/`aria-label`.

- [ ] **Step 1: Write the failing tests** num `describe('subagentLine')` com helper `sub(over)` = `{ kind: 'sub', status: 'working', subagentType: 'general-purpose', title: 'Implementar Task 1 (1b schema e códigos)', model: 'claude-opus-5-5', ...over } as AgentInfo`:
  - tipo + descrição + modelo: `subagentLine(sub())` → `{ label: 'Agent(general-purpose: Implementar Task 1 (1b schema e códigos))', model: 'Opus 5.5', full: 'Agent(general-purpose: Implementar Task 1 (1b schema e códigos)) Opus 5.5' }`.
  - sem tipo: `label` `'Agent(Escrever plano 1b auth aluno)'` com `title` correspondente.
  - só tipo: `label` `'Agent(Explore)'`; nem tipo nem descrição: `label` `'Agent'`.
  - sem `model`: `model` indefinido e `full` igual ao `label`.
  - descrição com `'a\n  b'` vira `'a b'`; descrição de 120 caracteres: `label` termina em `…)` com o trecho cortado em 80 caracteres (incluindo o `…`) e `full` traz a descrição inteira.
  - `undefined` para: agente `undefined`, `kind: 'main'`, `status: 'done'`, `status: 'offline'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run client/src/ui/composer-model.test.ts -t subagentLine`
Expected: FAIL (`subagentLine` não existe).

- [ ] **Step 3: Implement** `subagentLine` como função pura: só vale para `kind === 'sub'` com status fora de `offline`/`done`; normaliza a descrição com `title.replace(/\s+/g, ' ').trim()`; monta o interior `tipo: descrição` / `descrição` / `tipo` / vazio e envolve em `Agent(...)` (sem parênteses quando vazio); corta a descrição em `SUBAGENT_TITLE_MAX` com `…` só no `label`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run client/src/ui/composer-model.test.ts`
Expected: PASS (testes novos e os antigos de `modelToShow`/`contextToShow`).

- [ ] **Step 5: Commit**

```bash
git add client/src/ui/composer-model.ts client/src/ui/composer-model.test.ts
git commit -m "feat(client): monta a linha Agent(tipo: descrição) do subagente"
```

---

### Task 3: Desenhar a linha no `Composer`, CHANGELOG e verificação

**Files:**
- Modify: `client/src/ui/composer.ts` (`render`, linha ~262; novo método `syncSubagent`; `syncContext` ~linha 491)
- Modify: `CHANGELOG.md` (seção `[Não lançado]` › `### Adicionado`)

**Interfaces:**
- Consumes: `subagentLine(agent)` e `SubagentLine` de `./composer-model`.
- Produces: nada para outras tarefas.

- [ ] **Step 1: Wire it** em `render`: `const sub = subagentLine(agent); if (sub) this.syncSubagent(sub); else this.syncContext(modelToShow(agent), contextToShow(agent));`.

- [ ] **Step 2: Implement `private syncSubagent(line: SubagentLine): void`**: mostra `this.context` (`setHidden(..., false)`), `className = 'ui-msg__context is-ok'`, `replaceChildren(line.label, ' ', <span class="ui-msg__model">modelo</span>)` (o span e o espaço só quando há `model`), `setTitle(this.context, line.full)` e `setAttr(this.context, 'aria-label', line.full)`. Em `syncContext`, adicionar `setTitle(this.context, '')` para limpar o tooltip ao voltar para o agente principal.

- [ ] **Step 3: Run checks**

Run: `npx tsc --noEmit && npm run typecheck && npx vitest run client && npm run i18n:check`
Expected: tudo limpo.

- [ ] **Step 4: CHANGELOG** — entrada em "Não lançado" › "Adicionado": o terminal e a gaveta de um subagente mostram, acima da caixa de mensagem, `Agent(tipo: descrição)` e o modelo, como no Claude Code.

- [ ] **Step 5: Verificar na interface** com o Habblaud em modo demo (`?mock=1`): abrir um subagente em andamento e conferir a linha com tipo, descrição e modelo acima do campo desligado; abrir um agente principal e conferir que `Opus ... · ctx [...]` não mudou e que o tooltip do subagente não ficou nele.

- [ ] **Step 6: Commit**

```bash
graphify update .
git add client/src/ui/composer.ts CHANGELOG.md
git commit -m "feat(client): mostra tipo, descrição e modelo do subagente acima da caixa"
```
