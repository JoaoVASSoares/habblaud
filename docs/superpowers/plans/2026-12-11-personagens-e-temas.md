# Personagens prontos e temas extras Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agentes viram heróis, vilões e personagens de Cyberpunk: Edgerunners (70 no elenco) conforme a opção "Personagens", com escolha manual no editor, e o seletor de tema ganha 5 temas novos.

**Architecture:** Cada personagem é um registro de dados (cores, estilos e uma lista de peças `Gear`). As peças são desenhadas dentro de `renderCharacter` com os mesmos deslocamentos do corpo, então animam em todas as poses e vistas. A escolha do personagem (modo, sorteio sem repetição, escolha manual) vive só no cliente, em `client/src/art/characters/`, e entra por `appearanceFromSeed`. Os temas novos generalizam `world/render/seasonal.ts` com uma tabela.

**Tech Stack:** TypeScript, Vitest, canvas 2D / `PixelBuf`, DOM sem framework (`h`, `setText`), `localStorage`.

**Spec:** `docs/superpowers/specs/2026-12-11-personagens-e-temas-design.md`

## Global Constraints

- Não mexer em `shared/world/`, `server/world/`, `AppearanceParts`, `AgentInfo.parts` nem na API do servidor.
- Os temas novos enviados ao World viram `none` (o tipo do World continua `none|christmas|halloween`).
- Sprite 24×34 (`CHAR_W`, `CHAR_H`), âncora (12, 31); a folha de capa pode usar margem, o resto não passa do contorno atual.
- Texto visível por `tr('texto em PT')`; traduções en/es/fr em `shared/locales/`; rodar `npm run i18n:check`.
- `CHANGELOG.md`: toda mudança visível em "Não lançado".
- Sem comentários explicativos no código; contexto vai para `docs/`.
- Commits sem `Co-Authored-By`, em `feat/fork-updates`; `git push fork feat/fork-updates` (sem force) ao fim de cada tarefa.
- Antes de dar tipagem por resolvida: `npx tsc --noEmit` limpo; testes com `npx vitest run <arquivo>`.
- Depois de modificar arquivos, no fim da tarefa 12: `graphify update .`.
- Nomes reais dos personagens; nenhum personagem pode usar `as any`.

## Review Focus

- Mais agentes que personagens no grupo: repete o menos usado, sem lançar erro nem travar.
- `localStorage` indisponível ou com JSON corrompido ou com id de personagem que não existe mais: cai no visual normal, sem exceção.
- Trocar o modo com agentes já na tela: todos atualizam sem recarregar (chaves de cache incluem o personagem).
- Subagente com personagem: mantém o crachá (`lanyard`) e o `look` do preset.
- Preset desenhado em toda pose e vista (`stand`, `walk`, `run`, `sit`, `type`, `sleep`, `drink`, `cheer`... × `down`, `up`, `left`, `right`): nenhum lança erro e nenhum pixel sai da folha.
- Tema novo escolhido com o World ligado: o tema enviado ao World é `none`.

## Estrutura de arquivos

- Criar `client/src/art/characters/types.ts`: `GearKind`, `Gear`, `CharacterGroup`, `CharacterPreset`.
- Criar `client/src/art/characters/registry.ts`: modo, escolhas, sorteio sem repetição, persistência.
- Criar `client/src/art/characters/presets-dc-heroes.ts`, `presets-marvel-heroes.ts`, `presets-dc-villains.ts`, `presets-marvel-villains.ts`, `presets-edgerunners.ts`, `index.ts` (lista única `ALL_PRESETS`, `presetById`).
- Criar `client/src/art/character/gear.ts`: `drawGear` e uma função por `GearKind`.
- Modificar `client/src/art/api.ts` (campo `gear` em `Appearance`), `client/src/art/character/render.ts` (chamar `drawGear`), `client/src/art/character/appearance.ts` (chave e `Same<>`), `client/src/art/index.ts` (`appearanceFromSeed`).
- Modificar `client/src/ui/prefs.ts`, `client/src/ui/settings.ts`, `client/src/ui/character-editor.ts`, `client/src/world/sim/sim.ts`, `client/src/ui/avatar.ts`.
- Referência visual aprovada (não faz parte do build): `docs/superpowers/specs/assets/personagens-mockup.ts` (12 personagens com as coordenadas de cada peça sobre o sprite 24×34, gera `sheet.png`) e `temas-*.png`.
- Criar `scripts/characters-sheet.ts`: gera um PNG com todos os presets (frente, costas, lado) para conferência visual.
- Temas: criar `client/src/art/themeprops.ts`; modificar `client/src/world/api.ts`, `client/src/world/render/seasonal.ts`, `client/src/net/world.ts`.
- Documentação: `docs/` (arquivo novo `Personagens-e-temas.md` na pasta de docs internas existente, ver Tarefa 12).

---

### Task 1: Modelo de dados e registro de personagens

**Files:**
- Create: `client/src/art/characters/types.ts`, `client/src/art/characters/registry.ts`, `client/src/art/characters/index.ts`
- Test: `client/src/art/characters/registry.test.ts`

**Interfaces:**
- Produces:
  - `type GearKind = 'cape' | 'cowl' | 'eyemask' | 'visor' | 'eyeglow' | 'gem' | 'emblem' | 'belt' | 'shoulders' | 'gauntlet' | 'helmet' | 'ears' | 'tiara' | 'headband' | 'antenna' | 'mouthgrid' | 'scar' | 'cyberarm' | 'cybereye' | 'tail' | 'lowermask'` (lista aberta: tarefas de personagens podem acrescentar kinds).
  - `interface Gear { kind: GearKind; c1?: string; c2?: string; c3?: string; variant?: string }`
  - `type CharacterGroup = 'hero' | 'villain' | 'edgerunner'`
  - `interface CharacterPreset { id: string; name: string; group: CharacterGroup; universe: string; look: 'f' | 'm'; base: Omit<Appearance, 'lanyard' | 'gear'>; gear: readonly Gear[] }`
  - `type CharacterMode = 'normal' | 'heroes' | 'villains' | 'both' | 'edgerunners' | 'all'`
  - `registry.setMode(mode: CharacterMode): void`, `registry.getMode(): CharacterMode`
  - `registry.setOverride(seed: number, id: string | null): void`, `registry.getOverride(seed: number): string | undefined`
  - `registry.resolvePreset(seed: number): CharacterPreset | undefined` (override primeiro; senão sorteio do modo; `normal` sem override → `undefined`)
  - `registry.presetSignature(seed: number): string` (`''` quando sem preset; senão o id)
  - `registry.onChange(listener: () => void): () => void`
  - `presetById(id: string): CharacterPreset | undefined`, `ALL_PRESETS: readonly CharacterPreset[]`, `presetsOf(mode: CharacterMode): readonly CharacterPreset[]`
- Consumes: `Appearance` de `client/src/art/api.ts`.

- [ ] **Step 1: Testes que falham** em `registry.test.ts`, com uma lista de 3 presets de teste injetada por `registry.setCatalog(list)` (função só para teste, exportada): modo `heroes` com 3 seeds distintos devolve 3 presets diferentes; 4º seed repete o menos usado e não lança; mesmo seed devolve o mesmo preset depois de `registry.reload()`; `setOverride(seed, 'x')` vence o sorteio; override com id inexistente é ignorado; `localStorage` com `'{lixo'` não lança e cai em `normal`; `onChange` dispara em `setMode` e `setOverride`.
- [ ] **Step 2: Rodar `npx vitest run client/src/art/characters/registry.test.ts`.** Esperado: FAIL (módulo inexistente).
- [ ] **Step 3: Implementar `types.ts` e `registry.ts`.** Persistência em `localStorage['habblaud:characters']` como `{ mode, overrides, assigned }` com no máximo 500 entradas em cada mapa (descarta as mais antigas); sorteio: candidatos do grupo do modo ordenados por `hash32(seed ^ índice)` (de `shared/hash.ts`), escolhe o de menor contagem em `assigned`, desempate pela ordem do hash. Mapa vazio de presets (esta tarefa) → `ALL_PRESETS = []`.
- [ ] **Step 4: Rodar o teste.** Esperado: PASS.
- [ ] **Step 5: Commit** `feat: registro de personagens prontos (modo, sorteio sem repetição, escolha manual)`.

### Task 2: Peças desenhadas no renderizador e integração com a aparência

**Files:**
- Create: `client/src/art/character/gear.ts`, `scripts/characters-sheet.ts`
- Modify: `client/src/art/api.ts` (campo `gear?: readonly Gear[]` em `Appearance`), `client/src/art/character/render.ts` (chamadas a `drawGear`), `client/src/art/character/appearance.ts` (`appearanceKey` inclui o gear; `Same<>` passa a comparar `Omit<Appearance, 'gear'>`), `client/src/art/index.ts`, `client/src/world/sim/sim.ts` (`lookSig` e as 3 chamadas de `appearanceFromSeed`), `client/src/ui/avatar.ts` (chave e assinatura), `client/src/art/index.ts:99` (chave do cache de retrato)
- Test: `client/src/art/character/gear.test.ts`

**Interfaces:**
- Consumes: `resolvePreset`, `presetSignature` (Task 1); `Dc` e `Rig` de `render.ts`.
- Produces:
  - `drawGear(dc: Dc, layer: 'back' | 'front'): void` em `gear.ts`.
  - `appearanceFromSeed(seed, opts)` devolve a aparência do preset quando `resolvePreset(seed)` existe: `{ ...preset.base, lanyard: opts.sub ? <crachá do sorteio normal> : null, gear: preset.gear, look: preset.look }`; senão o sorteio atual (com `parts` aplicadas por cima, inclusive sobre o preset).
  - Chaves de cache e `lookSig` incluem `presetSignature(seed)`.

- [ ] **Step 1: Testes que falham** em `gear.test.ts`: para um preset de teste com `cape` + `emblem` + `gem` + `visor`, `renderCharacter` não lança em todas as combinações `dir ∈ {down, up, left, right}` × `pose ∈ Object.keys(POSE_FRAMES)` × `frame ∈ [0, POSE_FRAMES[pose])`; nenhum pixel opaco fora de `[0,24)×[0,34)` (a folha da capa usa a margem que a Task 2 definir: se precisar, aumentar `CHAR_W`/`CHAR_H` é proibido, então a capa é desenhada só até a borda); aparência com `gear` gera chave de cache diferente da sem `gear`; `appearanceFromSeed` com preset mantém `lanyard` de subagente.
- [ ] **Step 2: Rodar `npx vitest run client/src/art/character/gear.test.ts`.** Esperado: FAIL.
- [ ] **Step 3: Implementar `drawGear` e as peças `cape`, `cowl`, `eyemask`, `visor`, `eyeglow`, `gem`, `emblem` (variantes `diamond`, `bat`, `star`, `circle`, `bolt`, `spider`, `skull`), `belt`, `shoulders`.** As coordenadas da frente vêm do protótipo aprovado (cabeça: linhas 6–17, colunas 6–17; olhos em (9,13–14) e (14,13–14); tronco linhas 18–23, colunas 6–17; cintura linha 24; pernas 24–28); somar `r.ub`/`r.hd`/`r.lean` como as outras peças. `cape` na camada `back` (antes do tronco), as demais em `front` (depois do acessório). Costas (`up`) e lado (`left`): cape visível inteira atrás; peças de rosto não aparecem de costas; no lado só o lado visível.
- [ ] **Step 4: Ligar em `render.ts`** (`drawGear(dc, 'back')` logo após `drawHair(dc, 'back')`, e `drawGear(dc, 'front')` depois de `drawAccessory`) e em `appearance.ts`, `index.ts`, `sim.ts`, `avatar.ts`.
- [ ] **Step 5: Escrever `scripts/characters-sheet.ts`** (usa `tsx`, `renderCharacter`, PNG via `zlib`; recebe um caminho de saída e escreve a folha com todos os presets em frente, costas e lado, escala 6). Rodar com um preset de teste para conferir; ler a imagem.
- [ ] **Step 6: Rodar `npx vitest run client/src/art` e `npx tsc --noEmit`.** Esperado: PASS, saída limpa.
- [ ] **Step 7: Commit** `feat: peças de personagem desenhadas no renderizador`.

### Task 3: Opção "Personagens" em Configurações

**Files:**
- Modify: `client/src/ui/prefs.ts`, `client/src/ui/settings.ts`, `shared/locales/en.ts`, `shared/locales/es.ts`, `shared/locales/fr.ts`
- Test: `client/src/ui/prefs.test.ts`

**Interfaces:**
- Consumes: `registry.setMode`, `registry.getMode`, `CharacterMode` (Task 1).
- Produces: `UiPrefs.characters: CharacterMode` (padrão `'normal'`); `parsePrefs` valida com `oneOf(o.characters, [...], 'normal')`.

- [ ] **Step 1: Teste que falha** em `prefs.test.ts`: `parsePrefs({ characters: 'heroes' }).characters === 'heroes'`; valor inválido (`'xyz'`, `42`) → `'normal'`; ausente → `'normal'`.
- [ ] **Step 2: Rodar `npx vitest run client/src/ui/prefs.test.ts`.** Esperado: FAIL.
- [ ] **Step 3: Implementar** o campo em `prefs.ts` e uma linha `segmented` "Personagens" em `settings.ts` abaixo do tema (rótulos: Normal, Heróis, Vilões, Heróis e vilões, Edgerunners, Todos; dica: "Normal: visual sorteado como sempre. Os outros modos transformam cada agente num personagem pronto, sem repetir enquanto houver personagem livre. No editor do personagem dá para escolher à mão."). O `onChange` chama `registry.setMode`; ao carregar prefs, também.
- [ ] **Step 4: Traduções** en/es/fr; rodar `npm run i18n:check`, `npx vitest run client/src/ui`, `npx tsc --noEmit`.
- [ ] **Step 5: Commit** `feat: opção Personagens nas configurações`.

### Task 4: "Personagens prontos" no editor do personagem

**Files:**
- Modify: `client/src/ui/character-editor.ts`, `client/src/ui/character-model.ts`, `client/src/ui/styles.css`, `shared/locales/{en,es,fr}.ts`
- Test: `client/src/ui/character-model.test.ts`

**Interfaces:**
- Consumes: `ALL_PRESETS`, `registry.setOverride/getOverride`, `presetsOf`.
- Produces: `groupPresets(list: readonly CharacterPreset[], query: string): { title: string; items: CharacterPreset[] }[]` em `character-model.ts` (grupos Heróis, Vilões, Edgerunners; busca sem acento e sem diferenciar caixa pelo nome).

- [ ] **Step 1: Testes que falham**: `groupPresets` agrupa e ordena por nome; `groupPresets(list, 'ironman')`/`'homem de ferro'` acha pelo nome; busca vazia devolve tudo; grupo sem resultado some.
- [ ] **Step 2: Rodar `npx vitest run client/src/ui/character-model.test.ts`.** Esperado: FAIL.
- [ ] **Step 3: Implementar** o botão "Personagens prontos" no editor (grade de miniaturas desenhadas por `characterSprite` em tamanho 2, com busca) e "Voltar ao sorteado" (`setOverride(seed, null)`). Escolher chama `setOverride(seed, id)`.
- [ ] **Step 4: Rodar `npm run i18n:check`, `npx vitest run client/src/ui`, `npx tsc --noEmit`; conferir no navegador (`npm run demo`) abrindo o editor.**
- [ ] **Step 5: Commit** `feat: personagens prontos no editor do personagem`.

### Task 5: Heróis DC (11)

**Files:**
- Create: `client/src/art/characters/presets-dc-heroes.ts`
- Modify: `client/src/art/characters/index.ts`, `client/src/art/character/gear.ts` (kinds que faltarem: `ears`, `tiara`, `wings` como variante de `helmet`, `lowermask`, `headband`)
- Test: `client/src/art/characters/presets.test.ts`

**Interfaces:**
- Produces: `DC_HEROES: readonly CharacterPreset[]` com ids estáveis: `superman`, `batman`, `wonder-woman`, `flash`, `aquaman`, `green-lantern`, `robin`, `batgirl`, `supergirl`, `shazam`, `cyborg`.

- [ ] **Step 1: Teste que falha** em `presets.test.ts` (compartilhado por todos os lotes): para cada preset de `ALL_PRESETS`, ids únicos; `look` ∈ {f,m}; todas as cores `#rrggbb`; `group` coerente; renderiza em todas as poses/vistas sem lançar e sem pixel fora da folha. Esperado: FAIL (os 11 ausentes: teste de contagem `presetsOf('heroes').filter(p => p.universe === 'DC').length === 11`).
- [ ] **Step 2: Implementar os 11 presets** (referência visual: mockup aprovado para Super-Homem, Batman, Mulher-Maravilha; os demais seguem a mesma linguagem: 2–4 cores fortes + 2–3 peças). Rodar `npx tsx scripts/characters-sheet.ts <saida.png>` e ler a imagem; ajustar até serem reconhecíveis em frente, costas e lado.
- [ ] **Step 3: Rodar `npx vitest run client/src/art`, `npx tsc --noEmit`.** Esperado: PASS.
- [ ] **Step 4: Commit** `feat: heróis da DC como personagens prontos`.

### Task 6: Heróis Marvel e outros (19)

Mesmo formato da Task 5, arquivo `presets-marvel-heroes.ts`, `MARVEL_HEROES`, contagem esperada 19, ids: `spider-man`, `iron-man`, `captain-america`, `hulk`, `vision`, `thor`, `black-widow`, `hawkeye`, `black-panther`, `doctor-strange`, `wolverine`, `cyclops`, `storm`, `captain-marvel`, `ant-man`, `scarlet-witch`, `daredevil`, `deadpool`, `star-lord`. Hulk: corpo normal, pele verde, ombros largos por peça `shoulders`. Inclui os kinds que faltarem (`antenna`, `gauntlet`, `cybereye`...).

- [ ] **Step 1: Estender `presets.test.ts`** com a contagem (19) e os ids; FAIL.
- [ ] **Step 2: Implementar os 19, conferir a folha de contato, corrigir.**
- [ ] **Step 3: `npx vitest run client/src/art` e `npx tsc --noEmit`: PASS.**
- [ ] **Step 4: Commit** `feat: heróis da Marvel como personagens prontos`.

### Task 7: Vilões DC (11)

`presets-dc-villains.ts`, `DC_VILLAINS`, contagem 11, ids: `joker`, `harley-quinn`, `catwoman`, `penguin`, `bane`, `two-face`, `riddler`, `lex-luthor`, `darkseid`, `sinestro`, `deathstroke`. Duas-Caras: metade do rosto com a variante `scar`. Mesmo ciclo de teste, folha, commit `feat: vilões da DC como personagens prontos`.

- [ ] **Step 1:** estender o teste (11, ids); FAIL. **Step 2:** implementar e conferir a folha. **Step 3:** `npx vitest run client/src/art` e `npx tsc --noEmit`. **Step 4:** commit.

### Task 8: Vilões Marvel e outros (13)

`presets-marvel-villains.ts`, `MARVEL_VILLAINS`, contagem 13, ids: `ultron`, `thanos`, `magneto`, `loki`, `venom`, `green-goblin`, `doctor-doom`, `red-skull`, `doctor-octopus`, `kingpin`, `mystique`, `sandman`, `vulture`. Doutor Octopus: peça `tail` (tentáculos nas costas). Ultron, Thanos e Magneto seguem o mockup aprovado.

- [ ] **Step 1:** estender o teste (13, ids); FAIL. **Step 2:** implementar e conferir a folha. **Step 3:** `npx vitest run client/src/art` e `npx tsc --noEmit`. **Step 4:** commit `feat: vilões da Marvel como personagens prontos`.

### Task 9: Cyberpunk: Edgerunners (16)

`presets-edgerunners.ts`, `EDGERUNNERS`, grupo `edgerunner`, contagem 16, ids: `david-martinez`, `lucy`, `maine`, `rebecca`, `pilar`, `kiwi`, `dorio`, `falco`, `faraday`, `adam-smasher`, `gloria`, `meredith-stout`, `weak-kingsley`, `d`, `roman-carax`, `talia-yang`. Peças próprias: `cyberarm`, `cybereye`, `mouthgrid`, `scar`. Os 4 da 2ª temporada vêm da descrição pública (Weak Kingsley: veterano edgerunner; D: netrunner do clã Snake; Roman Carax e Talia Yang) e ficam marcados no arquivo de docs como "a conferir".

- [ ] **Step 1:** estender o teste (16, ids, grupo); FAIL. **Step 2:** implementar e conferir a folha. **Step 3:** `npx vitest run client/src/art` e `npx tsc --noEmit`. **Step 4:** commit `feat: personagens de Cyberpunk Edgerunners`.

### Task 10: Estrutura dos temas extras

**Files:**
- Modify: `client/src/world/api.ts`, `client/src/ui/prefs.ts`, `client/src/ui/settings.ts`, `client/src/net/world.ts`, `client/src/world/render/seasonal.ts`, `shared/locales/{en,es,fr}.ts`
- Create: `client/src/art/themeprops.ts`
- Test: `client/src/world/api.test.ts` (ou o teste existente de `seasonalThemeFor`), `client/src/ui/prefs.test.ts`

**Interfaces:**
- Produces: `SeasonalTheme = 'none' | 'christmas' | 'halloween' | 'heroes' | 'cyber' | 'retro' | 'beach' | 'junina'`; `seasonalThemeFor` devolve o tema pedido quando não é `auto`; `worldThemeOf(t: SeasonalTheme): 'none' | 'christmas' | 'halloween'` (novos → `'none'`) usada em `net/world.ts`.

- [ ] **Step 1: Testes que falham**: `seasonalThemeFor('cyber', new Date())` devolve `'cyber'`; `seasonalThemeFor('auto', <outubro>)` continua `'halloween'`; `worldThemeOf('beach') === 'none'` e `worldThemeOf('christmas') === 'christmas'`; `parsePrefs({ theme: 'junina' }).theme === 'junina'`; tema desconhecido → `'auto'`.
- [ ] **Step 2: Rodar os testes.** Esperado: FAIL.
- [ ] **Step 3: Implementar** os tipos, `prefs.ts`, o seletor (rótulos: Super-heróis, Ciberpunk, Retrô 8-bit, Praia, Festa Junina; segmented com 9 opções: se não couber, trocar por `select`), `worldThemeOf` em `net/world.ts`, e a tabela `EXTRA` em `seasonal.ts` já com as funções `seasonalFurniture`, `seasonalRugColor`, `seasonalWallStyle`, `decorateSeasonalRug`, `decorateSeasonalWall` (`decorateExtraWall`), `decorateElevator` e `drawSeasonalLights` tratando os temas novos como no protótipo aprovado (valores da tabela `EXTRA` abaixo; imagens de referência em `docs/superpowers/specs/assets/temas-*.png`).
- [ ] **Step 4: Rodar `npm run i18n:check`, `npx vitest run client/src`, `npx tsc --noEmit`.**
- [ ] **Step 5: Commit** `feat: estrutura dos temas extras do escritório`.

Tabela `EXTRA` aprovada no protótipo (`rug`, `accent`, `wall` + `wallMix`, `trim`, planta alta, planta pequena):

| Tema | rug | accent | wall / mix | trim | alta | pequena |
|---|---|---|---|---|---|---|
| heroes | `#27407a` | `#f6d23c` | `#c9d6f2` / 0.28 | `#b32a34` | statue | shield |
| cyber | `#2f2160` | `#ff4fd8` | `#4a3f86` / 0.55 | `#17c6d9` | neontree | hologram |
| retro | `#2e4aa8` | `#fbf236` | `#8fb4ff` / 0.4 | `#5a2d8a` | arcade | heart8 |
| beach | `#2fa3b8` | `#f6e3b4` | `#f6e3b4` / 0.5 | `#2fa3b8` | parasol | beachball |
| junina | `#b8412d` | `#f2c94c` | `#ffe2a0` / 0.4 | `#8a4a24` | bonfire | corn |

Só a primeira `plant_tall` de cada área vira a planta alta do tema (hash do id igual à seed, como no Natal); toda `plant_small` vira a pequena. Decoração de parede: heroes = bandeirolas azul e vermelha com emblema dourado a cada 20 px; cyber = duas linhas de neon (magenta e ciano, `shadowBlur` 4) e réguas verticais; retro = ícones de 8-bit (estrela, coração, alienígena) a cada 14 px; beach = faixa de ondas azul-turquesa e sol dourado a cada 60 px; junina = bandeirinhas coloridas (`#e04a4a #f2c94c #4caf50 #3a86e0 #ff8a3d`) numa corda em curva.

### Task 11: Arte dos 5 temas

**Files:**
- Create/Modify: `client/src/art/themeprops.ts`, `client/src/world/render/seasonal.ts`, `client/src/art/seasonal.ts` (registrar os props novos)
- Test: `client/src/art/themeprops.test.ts`

**Interfaces:**
- Produces: `renderThemeProp(kind: ThemeProp): BufSprite | null` com `ThemeProp = 'statue' | 'shield' | 'neontree' | 'hologram' | 'arcade' | 'heart8' | 'parasol' | 'beachball' | 'bonfire' | 'corn'`.

- [ ] **Step 1: Teste que falha**: cada `ThemeProp` devolve um `BufSprite` 40×64 com pelo menos 100 pixels opacos e âncora `(20, 60)`; kind desconhecido → `null`.
- [ ] **Step 2: Rodar `npx vitest run client/src/art/themeprops.test.ts`.** Esperado: FAIL.
- [ ] **Step 3: Implementar os 10 props** (mockup aprovado) e as melhorias da spec: Ciberpunk com piso e parede escuros e brilho de neon; fogueira e bandeirinhas maiores na Junina; mais ícones e piso xadrez no Retrô.
- [ ] **Step 4: Conferir no navegador** (`npm run demo`, cada tema, de dia e de noite) com capturas; ajustar.
- [ ] **Step 5: Rodar `npx vitest run client/src` e `npx tsc --noEmit`.**
- [ ] **Step 6: Commit** `feat: arte dos temas Super-heróis, Ciberpunk, Retrô, Praia e Junina`.

### Task 12: Documentação, changelog e revisão final

**Files:**
- Create: arquivo em `docs/` (pasta de docs internas existente do Habblaud; se não houver pasta formal para este fluxo, criar `docs/Personagens-e-temas.md`) cobrindo: como o personagem é escolhido (modo, sorteio sem repetição, escolha manual, onde fica salvo), lista de `GearKind`, como acrescentar um personagem ou tema, decisões que não vão em comentário (margem da capa, por que nada vai ao World), e a lista "a conferir" dos 4 personagens da 2ª temporada.
- Modify: `CHANGELOG.md` ("Não lançado"), `README` se listar recursos.

- [ ] **Step 1: Escrever a doc e o changelog.**
- [ ] **Step 2: Rodar a suíte inteira:** `npm test` (ou `npx vitest run`), `npm run i18n:check`, `npx tsc --noEmit`. Esperado: tudo verde.
- [ ] **Step 3: Revisão do branch inteiro por um revisor independente.** Correções do que for real.
- [ ] **Step 4: `graphify update .`; commit `docs: personagens prontos e temas extras`; `git push fork feat/fork-updates`.**
