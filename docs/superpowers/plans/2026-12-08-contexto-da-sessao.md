# Barra de contexto da sessão — Plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: usar superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar este plano tarefa a tarefa. Os passos usam checkbox (`- [ ]`).

**Goal:** mostrar, acima da caixa de mensagem do agente, uma barra `ctx [█████░░░] 62% · 124k/200k` com o quanto da janela de contexto da sessão já foi usado.

**Architecture:** o tap (`scripts/statusline-tap.mjs`) e o mod (`mod/habblaud`) gravam um registro por sessão em `<usageDir>/context/<sessionId>.json`. O servidor lê essa pasta, e o `Office` põe `AgentInfo.context` em cada agente principal do Claude Code. Sem registro da sessão, ele estima pelo uso da última resposta no transcript. O `composer.ts` desenha a barra a partir desse campo.

**Tech Stack:** TypeScript (servidor, cliente, `shared/`), Node `.mjs` puro no tap, plugin do Claude Code (`mod/habblaud`), vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-contexto-da-sessao-design.md`

## Global Constraints

- Todo texto visível passa por `tr('texto em PT')` e entra em `shared/locales/` (`npm run i18n:check` limpo).
- Mudança visível entra em "Não lançado" no `CHANGELOG.md`.
- Sem comentários explicativos no código (regra do usuário): o porquê vai para o spec; só 1 linha quando o trecho ficaria ilegível.
- Privacidade do tap: só números e identificadores no registro, nada de conteúdo do JSON da status line.
- Nada em `shared/world/` nem `server/world/` muda, e `context` não vai ao Habblaud World (ver Task 3).
- Só Claude Code; Codex, Grok e OpenCode ficam sem `context`.
- Cores e blocos iguais aos do `statusline-command.sh` do usuário: 8 blocos, `filled = floor((pct*8 + 50)/100)` limitado a 8; verde abaixo de 50, amarelo abaixo de 80, vermelho a partir de 80; aviso `/compact` a partir de 80.
- Rodar `npx tsc --noEmit` (via `npm run typecheck`) antes de dar tipagem como resolvida; rodar `graphify update .` depois de modificar arquivos, se existir `graphify-out/`.

## Review Focus

- Sessão com `used_percentage` ausente, `null` ou fora de 0–100: sem barra ou valor limitado a 0–100, nunca `NaN%`.
- Registro velho de uma sessão encerrada (arquivo parado): ignorado depois de 10 min e apagado depois de 24 h, para a pasta não crescer sem fim.
- Arquivo meio escrito (o `$.fs.write` do mod não é atômico): ignorado, vale o último bom.
- Depois de `/compact` ou `/clear` a porcentagem cai: a barra acompanha, sem guardar o maior valor.
- Modelo com janela de 1M sem registro exato: estimativa marcada `~`, nunca apresentada como exata.

---

### Task 1: Tipo `ContextInfo` e cálculos puros

**Files:**
- Create: `shared/context.ts`, `shared/context.test.ts`
- Modify: `shared/types.ts` (campo `context?: ContextInfo` em `AgentInfo`; `contextTokens?: number` em `AgentStats`)

**Interfaces:**
- Produces, em `shared/types.ts`: `interface ContextInfo { percent: number; tokens?: number; window?: number; source: 'exact' | 'estimated' }`.
- Produces, em `shared/context.ts`:
  - `contextLevel(percent: number): 'ok' | 'warn' | 'high'` (< 50, < 80, ≥ 80).
  - `contextBlocks(percent: number): number` (0–8, fórmula das Global Constraints).
  - `formatTokens(n: number): string` (`124_000` → `124k`, `1_000_000` → `1M`, `900` → `900`).
  - `contextWindowOf(model: string | undefined): number` (200_000 por padrão; 1_000_000 se o id do modelo contiver `[1m]`).
  - `estimateContext(tokens: number, model: string | undefined): ContextInfo` (`source: 'estimated'`, `percent` limitado a 0–100).

- [ ] **Step 1: Escrever `shared/context.test.ts`** com: `contextLevel(49.9)==='ok'`, `(50)==='warn'`, `(79.9)==='warn'`, `(80)==='high'`; `contextBlocks(0)===0`, `(62)===5`, `(100)===8`, `(150)===8`; `formatTokens(124_000)==='124k'`, `(1_000_000)==='1M'`, `(900)==='900'`; `contextWindowOf('claude-opus-4[1m]')===1_000_000` e `contextWindowOf(undefined)===200_000`; `estimateContext(124_000, undefined)` dá `{percent: 62, tokens: 124_000, window: 200_000, source: 'estimated'}` e `estimateContext(9e9, undefined).percent===100`.
- [ ] **Step 2: Rodar** `npx vitest run shared/context.test.ts`. Esperado: FAIL (módulo não existe).
- [ ] **Step 3: Implementar** `shared/context.ts` e os dois campos em `shared/types.ts`.
- [ ] **Step 4: Rodar** o mesmo teste. Esperado: PASS.
- [ ] **Step 5: Commit** (`feat: tipo e cálculos do contexto da sessão`), sem `Co-Authored-By`.

### Task 2: Leitor dos registros de contexto no servidor

**Files:**
- Create: `server/accounts/context.ts`, `server/accounts/context.test.ts`

**Interfaces:**
- Consumes: `ContextInfo` (Task 1).
- Produces: `parseContextFile(raw: string, now: number): { sessionId: string; info: ContextInfo; fetchedAt: number } | undefined` e `class ContextReader { constructor(dir: string); read(now: number): ReadonlyMap<string, ContextInfo> }`, onde `dir` é `<usageDir>/context`.
- Formato do arquivo: `{"sessionId": "...", "percent": 62, "tokens": 124000, "window": 200000, "fetchedAt": 1790000000000}`.

- [ ] **Step 1: Escrever `context.test.ts`** (padrão de `server/accounts/statusline.test.ts`, usando `tempDir` de `server/test/fixtures`): registro válido vira `source: 'exact'`; `percent` 150 vira 100 e `-3` vira 0; `percent: null` ou texto → `undefined`; JSON cortado → `undefined`; registro com `fetchedAt` mais de 10 min antes de `now` é omitido do mapa; arquivo com mais de 24 h é apagado da pasta; pasta inexistente → mapa vazio; arquivo maior que 64 KiB é ignorado.
- [ ] **Step 2: Rodar** `npx vitest run server/accounts/context.test.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar** `context.ts` no estilo de `StatuslineUsageReader` (cache por tamanho e mtime, `MAX_FILE_BYTES = 64 * 1024`, chave do mapa = `sessionId`).
- [ ] **Step 4: Rodar** o teste. Esperado: PASS.
- [ ] **Step 5: Commit** (`feat(server): leitor do contexto por sessão`).

### Task 3: O Office põe `context` nos agentes (exato, com reserva do transcript)

**Files:**
- Modify: `server/model/office.ts` (`OfficeDeps.context?: () => ReadonlyMap<string, ContextInfo>`; `build()` perto da linha 1065), `server/sources/transcript.ts` (`usage()`, linha ~460), `server/index.ts` (criar o `ContextReader` com `join(config.usageDir, 'context')` e passar `context` ao `Office`)
- Test: `server/model/office.test.ts` (ou o arquivo de teste do Office que já existir), `server/sources/transcript.test.ts`

**Interfaces:**
- Consumes: `ContextReader.read`, `estimateContext`.
- Produces: `AgentInfo.context` preenchido só em agentes `kind === 'main'`, `provider` ausente ou `'claude'`, com status diferente de `offline`/`done`.

- [ ] **Step 1: Escrever os testes.** Transcript: uma resposta com `usage {input_tokens: 10, cache_read_input_tokens: 90_000, cache_creation_input_tokens: 5_000}` deixa `stats.contextTokens === 95_010`; uma segunda resposta menor (depois de `/compact`) o diminui, e `tokensIn` continua acumulando. Office: com registro da sessão, `agent.context` é o do registro (`exact`); sem registro e com `stats.contextTokens`, é `estimateContext(...)` (`estimated`); sub-agente e agente do Codex não recebem `context`; o snapshot do Habblaud World não ganha o campo (conferir `server/world/` só por leitura).
- [ ] **Step 2: Rodar** os testes novos. Esperado: FAIL.
- [ ] **Step 3: Implementar** `stats.contextTokens` em `usage()` (valor da resposta mais recente, não o delta) e o preenchimento de `context` em `Office.build()` por `sessionId`.
- [ ] **Step 4: Rodar** `npx vitest run server` e `npm run typecheck`. Esperado: PASS e saída limpa.
- [ ] **Step 5: Commit** (`feat(server): contexto da sessão no AgentInfo`).

### Task 4: Captura no tap da status line

**Files:**
- Modify: `scripts/statusline-tap.mjs` (`tap()` hoje retorna cedo sem `rate_limits`)
- Test: `server/test/statusline.test.ts`

**Interfaces:**
- Produces: `contextRecord(input: unknown, now: number): { sessionId: string; percent: number; tokens?: number; window?: number; fetchedAt: number } | undefined` e `writeContext(rec, dir, now): boolean`, que grava `<usageDir>/context/<sessionId>.json` de forma atômica (tmp + rename, modo 600), sem regravar o mesmo valor em menos de 10 s.
- O JSON da status line traz `session_id` e `context_window.{used_percentage, context_window_size, current_usage}`; `tokens` vem de `current_usage` (`input_tokens + cache_creation_input_tokens + cache_read_input_tokens`) quando existir, senão de `percent × window / 100`.

- [ ] **Step 1: Capturar um payload real:** rodar uma sessão do Claude Code e confirmar os nomes dos campos acima (por exemplo trocando temporariamente o comando por `tee` num arquivo em `/tmp/claude-1000/s/807411647129/scratchpad`). Se algum nome diferir, ajustar este passo e o teste antes de seguir. Apagar o payload depois.
- [ ] **Step 2: Escrever os testes** em `server/test/statusline.test.ts`: payload válido gera o registro com os campos acima e nada mais do stdin; sem `session_id` ou sem `used_percentage` → `undefined`; `used_percentage` como texto numérico é aceito; `tap()` com payload só de contexto (sem `rate_limits`) grava o arquivo de contexto e não o da conta; payload com os dois grava os dois.
- [ ] **Step 3: Rodar** `npx vitest run server/test/statusline.test.ts`. Esperado: FAIL.
- [ ] **Step 4: Implementar** `contextRecord` e `writeContext`, e ajustar `tap()` para tentar os dois registros de forma independente (continua sem lançar).
- [ ] **Step 5: Rodar** o teste e `npm run typecheck`. Esperado: PASS.
- [ ] **Step 6: Commit** (`feat(tap): grava o contexto por sessão`).

### Task 5: Captura no mod do Claude Code

**Files:**
- Modify: `mod/habblaud/hooks/register.ts` (`session.start` e `session.measure`, linhas ~380-404)
- Test: `mod/habblaud/tests/habblaud.test.ts` (a fixture `CONTEXT = { window: 200_000, tokens: 1_000, percent: 0.5 }` já existe)

**Interfaces:**
- Produces: `contextRecord(context: { window: number; tokens: number }, sessionId: string, now: number): ContextRecord | undefined` (percent = `tokens / window × 100`, limitado a 0–100) e `writeContext($, context)`, que grava em `${usageDir}/context/${sessionId}.json` com `$.fs.write`, mesmo intervalo mínimo de regravação do uso.
- O `percent` de `$.session.usage().context` não é usado: o cálculo é por `tokens` e `window`, porque a fixture traz `0.5` (fração) para 1 000/200 000.

- [ ] **Step 1: Escrever os testes:** no `session.start` e no `session.measure` com `changed: ['context']`, é gravado `context/sess-1.json` com `percent: 0.5` (1 000 de 200 000); `window` 0 ou `tokens` negativo → nada gravado; `$.fs.write` negado não derruba o hook (padrão do teste `writeFails`).
- [ ] **Step 2: Rodar** `npx vitest run mod/habblaud`. Esperado: FAIL.
- [ ] **Step 3: Implementar** `contextRecord`/`writeContext` e chamá-los nos dois hooks, cada um no próprio `try/catch` silencioso.
- [ ] **Step 4: Rodar** o teste. Esperado: PASS.
- [ ] **Step 5: Commit** (`feat(mod): grava o contexto da sessão`).

### Task 6: Barra no composer

**Files:**
- Modify: `client/src/ui/composer.ts` (montagem em ~linha 107; `render()` em ~linha 211), `client/src/ui/composer-model.ts`, `client/src/ui/styles.css`
- Test: `client/src/ui/composer-model.test.ts`

**Interfaces:**
- Consumes: `ContextInfo`, `contextLevel`, `contextBlocks`, `formatTokens`.
- Produces, em `composer-model.ts`: `contextLabel(c: ContextInfo): { bar: string; text: string; level: 'ok' | 'warn' | 'high'; hint?: string }`. `bar` tem 8 caracteres (`█` e `░`); `text` é `62% · 124k/200k` (estimado: `~62% · ~124k/200k`; sem `tokens`/`window`, só a porcentagem); `hint` é `tr('considere /compact')` a partir de 80%.

- [ ] **Step 1: Escrever os testes** de `contextLabel`: exata a 62% com tokens e janela; estimada com `~`; 80% traz `hint`, 79% não; sem `tokens` mostra só `62%`.
- [ ] **Step 2: Rodar** `npx vitest run client/src/ui/composer-model.test.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar** `contextLabel` e o elemento `<p class="ui-msg__context">` (rótulo `ctx`), colocado entre os anexos e a linha de digitação nas duas variantes (`drawer` e `terminal`). `render()` o atualiza e o esconde quando `agent?.context` não existe; a classe de cor segue `level` (verde, amarelo, vermelho do tema existente em `styles.css`). Usar `aria-label` com o texto completo.
- [ ] **Step 4: Adicionar as strings novas** (`ctx`, `considere /compact`, o `aria-label`) em `shared/locales/` e rodar `npm run i18n:check`. Esperado: limpo.
- [ ] **Step 5: Verificar no navegador:** `npm run dev`, abrir o escritório com `?mock=1` e com uma sessão real, conferir a barra nas duas variantes, a troca de agente e o desaparecimento sem dado. Relatar o que foi visto.
- [ ] **Step 6: Commit** (`feat(client): barra de contexto acima da caixa de mensagem`).

### Task 7: Documentação e fechamento

**Files:**
- Modify: `CHANGELOG.md` (seção "Não lançado"), `README.md` e `mod/README.md` onde o tap e o mod forem descritos
- Create: seção "Decisões" em `docs/superpowers/specs/2026-12-08-contexto-da-sessao-design.md`

- [ ] **Step 1:** entrada em "Não lançado" no `CHANGELOG.md` (barra de contexto, de onde vem o valor, quando aparece `~`), no estilo das entradas vizinhas.
- [ ] **Step 2:** registrar no spec o que foi decidido na implementação (formato do arquivo, limpeza de 24 h, ignorar após 10 min, janela por modelo, o `percent` do mod não é usado), em vez de comentários no código.
- [ ] **Step 3: Rodar** `npm run typecheck`, `npm test` e `npm run i18n:check`. Esperado: tudo limpo.
- [ ] **Step 4:** `graphify update .` se o projeto tiver `graphify-out/`.
- [ ] **Step 5: Commit** (`docs: contexto da sessão`).
