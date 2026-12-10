# Recolher salas e filtro por sala — Plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: usar superpowers:subagent-driven-development (recomendada) ou superpowers:executing-plans, tarefa por tarefa. Os passos usam checkbox (`- [ ]`).

**Objetivo:** na lista de salas da barra lateral, poder recolher cada sala e filtrar por sala (chip por sala, criado sozinho para sala nova).

**Arquitetura:** duas preferências novas no navegador (`hiddenRooms`, `collapsedRooms`) seguindo o molde de `hiddenAccounts`; helpers puros em `ui/roomfold.ts`; `groupRooms` aprende a esconder salas; `ui/sidebar.ts` ganha a fileira de chips, a seta de recolher e o botão "Recolher todas / Expandir todas". Escritório, feed e avisos não mudam.

**Stack:** TypeScript, DOM puro (`h`, `KeyedList`), Vitest, `tr()` com `shared/locales/`.

**Spec:** `docs/superpowers/specs/2026-12-09-recolher-e-filtro-de-salas-design.md`

## Restrições globais

- Todo texto visível passa por `tr('texto em PT')`, com tradução em `shared/locales/{en,es,fr}.ts` (`npm run i18n:check` limpo).
- Toda mudança visível entra em "Não lançado" do `CHANGELOG.md`.
- Sem comentários explicativos no código (regra do usuário); sem `as any`; `npx tsc --noEmit` limpo antes de dar por pronto.
- Commit sem `Co-Authored-By`. Rodar `graphify update .` ao final.
- Teto de 200 ids em `hiddenRooms` e em `collapsedRooms`.
- Filtro de conta e `hiddenAccounts` ficam intactos.

## Foco da revisão

- Sala oculta que é a sala selecionada (clique no escritório): a seleção continua válida e a lista não quebra.
- Todas as salas ocultas pelo filtro: aparece o estado vazio com botão para limpar os dois filtros.
- Preferência antiga sem os campos novos (`sanitizePrefs({})`): cai em `[]`.
- Ids repetidos ou não-string em `hiddenRooms`/`collapsedRooms` guardados: são descartados.
- Busca ativa com sala recolhida: a sala aparece expandida.

---

### Tarefa 1: Preferências e helpers puros

**Arquivos:**
- Modificar: `client/src/ui/prefs.ts` (interface `UiPrefs`, `DEFAULT_PREFS`, `sanitizePrefs`)
- Criar: `client/src/ui/roomfold.ts`
- Testar: `client/src/ui/prefs.test.ts`, `client/src/ui/roomfold.test.ts`

**Interfaces:**
- Produz: `UiPrefs.hiddenRooms: string[]`, `UiPrefs.collapsedRooms: string[]` (padrão `[]`);
  `toggleId(list: readonly string[], id: string): string[]` (adiciona ou remove; ao passar de 200 descarta os mais antigos);
  `isCollapsed(collapsed: ReadonlySet<string>, roomId: string, searching: boolean): boolean` (falso se `searching`).

- [ ] **Passo 1: testes que falham.** Em `prefs.test.ts`: `sanitizePrefs({ hiddenRooms: ['a', 3, 'a'], collapsedRooms: ['b'] })` dá `hiddenRooms` `['a']` e `collapsedRooms` `['b']`; `sanitizePrefs({})` dá os dois `[]`; 300 ids viram 200. Em `roomfold.test.ts`: `toggleId(['a'], 'b')` = `['a','b']`; `toggleId(['a','b'], 'a')` = `['b']`; `isCollapsed(new Set(['a']), 'a', false)` = true; com `searching` true = false; `toggleId` com 200 ids e um novo mantém 200 e o novo é o último.
- [ ] **Passo 2:** `npx vitest run client/src/ui/prefs.test.ts client/src/ui/roomfold.test.ts` — esperado: FALHA.
- [ ] **Passo 3:** adicionar os campos em `UiPrefs`/`DEFAULT_PREFS`; em `sanitizePrefs`, uma função `idList(raw: unknown): string[]` que filtra strings não vazias, remove repetidos e fica com os 200 últimos. Criar `roomfold.ts` com `toggleId` e `isCollapsed`.
- [ ] **Passo 4:** os mesmos testes — esperado: PASSAM.
- [ ] **Passo 5:** `git add client/src/ui/prefs.ts client/src/ui/prefs.test.ts client/src/ui/roomfold.ts client/src/ui/roomfold.test.ts && git commit -m "feat(client): preferências de salas ocultas e recolhidas"`.

### Tarefa 2: `groupRooms` esconde salas filtradas

**Arquivos:**
- Modificar: `client/src/ui/model.ts` (`AgentFilter`, `groupRooms`)
- Testar: `client/src/ui/model.test.ts`

**Interfaces:**
- Consome: nada da tarefa 1.
- Produz: `AgentFilter.hiddenRooms?: ReadonlySet<string>`; `groupRooms` omite salas cujo `room.id` está nele e conta `hiddenRooms.size > 0` como filtro ativo.

- [ ] **Passo 1: teste que falha** em `model.test.ts`: com duas salas, `groupRooms(snap, { query: '', hiddenAccounts: new Set(), hiddenRooms: new Set([idDaSala1]) })` devolve só a sala 2; sala 1 oculta e sem `hiddenRooms` volta a aparecer; sala sem agentes visíveis fica omitida porque o filtro está ativo.
- [ ] **Passo 2:** `npx vitest run client/src/ui/model.test.ts` — esperado: FALHA.
- [ ] **Passo 3:** no laço de salas, `continue` se `hiddenRooms.has(room.id)`; incluir `hiddenRooms.size > 0` em `filtering`.
- [ ] **Passo 4:** mesmo comando — esperado: PASSA, inclusive os testes antigos.
- [ ] **Passo 5:** commit `feat(client): groupRooms esconde salas filtradas`.

### Tarefa 3: Fileira de chips "Filtrar por sala"

**Arquivos:**
- Modificar: `client/src/ui/sidebar.ts` (construtor, `render`, novo `toggleRoomFilter(id: string): void`, texto do estado vazio e do botão limpar), `client/src/ui/styles.css` (junto de `.ui-acc-filters`)

**Interfaces:**
- Consome: `UiPrefs.hiddenRooms`, `toggleId` (tarefa 1); `AgentFilter.hiddenRooms` (tarefa 2).
- Produz: classes `.ui-room-filters`, `.ui-room-filter`, `.ui-room-filter.is-off`.

- [ ] **Passo 1:** criar o grupo `roomFilters` (`role="group"`, `aria-label` "Filtrar por sala") abaixo de `this.filters`, com um `KeyedList<RoomInfo, HTMLButtonElement>` chaveado por `room.id`. Cada chip mostra o nome da sala e a cor do tema (`roomTheme(seed).accent`); `aria-pressed` = sala não oculta; título "Ocultar a sala {0} na lista" / "Mostrar a sala {0} na lista". Aparece só com mais de uma sala em `snap.rooms`.
- [ ] **Passo 2:** em `render`, passar `hiddenRooms: new Set(this.ctx.prefs.hiddenRooms)` a `groupRooms`; incluir `hiddenRooms.length > 0` em `filtering`; o botão de limpar do estado vazio zera `hiddenAccounts` e `hiddenRooms` com um só `updatePrefs`; o texto vazio vira "Nenhum agente nas contas e salas selecionadas." quando o filtro é só de contas/salas.
- [ ] **Passo 3 (CSS):** `.ui-room-filters` quebra em linhas, `max-height` de ~3 linhas com `overflow-y: auto`, mesmo visual de `.ui-acc-filter` (`.is-off` apagado).
- [ ] **Passo 4:** `npx tsc --noEmit` limpo; verificar no navegador (modo demo: `npm run dev -- --demo`): sala nova ganha chip ligado, clicar some com a sala, feed e escritório não mudam.
- [ ] **Passo 5:** commit `feat(client): filtro por sala na barra lateral`.

### Tarefa 4: Recolher salas

**Arquivos:**
- Modificar: `client/src/ui/sidebar.ts` (`createRoom`, `updateRoom`, `render`, novo `toggleCollapse(id: string): void` e `setAllCollapsed(collapsed: boolean): void`), `client/src/ui/styles.css`, `client/src/ui/icons.ts` se faltar ícone de seta

**Interfaces:**
- Consome: `UiPrefs.collapsedRooms`, `toggleId`, `isCollapsed` (tarefa 1).
- Produz: `.ui-room__fold` (botão da seta, `aria-expanded`), `.ui-room.is-collapsed` (esconde `.ui-nodes`), botão `.ui-fold-all`.

- [ ] **Passo 1:** botão `ui-room__fold` à esquerda do cabeçalho, fora do `button` de seleção (irmão dentro de um contêiner), com `aria-expanded`, título "Recolher a sala" / "Expandir a sala"; clique chama `toggleCollapse` e não seleciona a sala.
- [ ] **Passo 2:** em `updateRoom`, `section.classList.toggle('is-collapsed', isCollapsed(new Set(prefs.collapsedRooms), g.room.id, this.query.trim().length > 0))` e atualizar `aria-expanded`; o cabeçalho continua com nome, contagem e contas.
- [ ] **Passo 3:** botão "Recolher todas" / "Expandir todas" ao lado dos filtros: `setAllCollapsed(true)` grava os ids de `this.shownRooms`; `false` zera `collapsedRooms`. O rótulo alterna conforme todas as salas mostradas estão recolhidas ou não.
- [ ] **Passo 4:** em `render`, quando a seleção muda para um agente (`sel.type === 'agent'`), remover do `collapsedRooms` o `roomId` desse agente antes de rolar até ele; seleção de sala não expande.
- [ ] **Passo 5:** `npx tsc --noEmit` limpo; no navegador: recolher/expandir, estado persiste ao recarregar, busca mostra salas expandidas, clicar numa personagem de sala recolhida expande a sala.
- [ ] **Passo 6:** commit `feat(client): recolher salas na barra lateral`.

### Tarefa 5: Textos, changelog e fechamento

**Arquivos:**
- Modificar: `shared/locales/en.ts`, `es.ts`, `fr.ts`, `CHANGELOG.md`

- [ ] **Passo 1:** traduzir todo texto novo (rótulos de grupo, títulos dos chips e da seta, "Recolher todas", "Expandir todas", estado vazio) nos três idiomas; `npm run i18n:check` sem faltas.
- [ ] **Passo 2:** entrada em "Adicionado" de "Não lançado": recolher salas e filtro por sala na barra lateral.
- [ ] **Passo 3:** `npx tsc --noEmit`, `npm test` e `npm run i18n:check` limpos; `graphify update .`.
- [ ] **Passo 4:** commit `feat(client): textos e changelog do filtro e recolher salas`.
