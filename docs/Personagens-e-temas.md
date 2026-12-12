# Personagens prontos e temas extras

Registro do que foi feito, das decisões que não são óbvias no código e do que ainda precisa de conferência. O desenho original está em `docs/superpowers/specs/2026-12-11-personagens-e-temas-design.md`.

## 1. Visão geral

- 70 personagens prontos (heróis, vilões e Edgerunners) e 5 temas extras de escritório (Super-heróis, Ciberpunk, Retrô 8-bit, Praia, Festa Junina).
- Tudo roda no cliente e fica neste navegador. Nada disso é enviado ao Habblaud World.
- Motivo: o servidor do World valida as `parts` contra uma lista fechada de chaves e compartilha o sorteio por seed. Por isso `AppearanceParts`, `AgentInfo.parts` e a API do servidor não mudaram. O personagem pronto entra só em `Appearance.gear` (campo opcional, só do cliente).
- `worldThemeOf` (`client/src/world/api.ts`) converte os temas novos em `'none'` em tudo que vai ao World. O tipo de tema do World continua `none | christmas | halloween`.
- A cena da cidade do World, os cartões de jogadores, o avatar do jogador nas configurações do World e a cena Visita usam o sorteio simples, `appearanceFromSeedPlain` e `avatarCanvasPlain` (`client/src/art/index.ts`), que não consultam nem gravam o registro de personagens. Na Visita, `createWorld(..., { visit: true })` entrega ao `Sim` uma arte com `appearanceFromSeed` apontando para o sorteio simples e não chama `registry.setActiveSeeds`, para os seeds do prédio visitado não mexerem na contagem do escritório. `appearanceFromSeed` (com preset) é o usado pelo escritório local, pela barra lateral, pelo editor e pelo avatar.

## 2. Como o personagem é escolhido

### Modos

Preferência `characters` (`client/src/ui/prefs.ts`, padrão `normal`), em Configurações › Aparência › Personagens. A tela mostra uma caixa por grupo, que se liga e desliga ("Normal" desmarca todas); cada combinação é um modo, e `toggleGroup`/`modeOfGroups` fazem a conversão. Grupos de cada modo (`MODE_GROUPS` em `client/src/art/characters/types.ts`):

| Modo | Grupos |
|---|---|
| `normal` | nenhum (sorteio de sempre) |
| `heroes` | `hero` |
| `villains` | `villain` |
| `both` | `hero`, `villain` |
| `edgerunners` | `edgerunner` |
| `heroes-edgerunners` | `hero`, `edgerunner` |
| `villains-edgerunners` | `villain`, `edgerunner` |
| `all` | `hero`, `villain`, `edgerunner` |

### Sorteio sem repetição

`registry.resolvePreset(seed)` (`client/src/art/characters/registry.ts`):

1. Se há escolha manual (override) para o seed e o id existe no catálogo, ela vale em qualquer modo.
2. Em `normal`, devolve `undefined` (aparência sorteada de sempre).
3. Se o seed já tem um personagem sorteado que ainda é candidato do modo, reaproveita.
4. Senão, ordena os candidatos por `hash32(String((seed ^ índice) >>> 0))` e escolhe o de menor uso; o empate é decidido pela ordem do hash. O resultado é gravado.

Só contam no uso os seeds ativos (`registry.setActiveSeeds`, chamado a cada snapshot em `client/src/world/index.ts` com os agentes do snapshot completo). Sem isso, seeds antigos guardados em `assigned` fariam o "sem repetição" piorar com o tempo. Com mais agentes que personagens, repete.

### Escolha manual

- No editor do personagem, "Personagens prontos" abre o seletor (`client/src/ui/character-picker.ts`: busca por nome, filtro por grupo, miniaturas desenhadas pelo renderizador do escritório quando entram na área visível, tamanho fixo de 68x96). O botão some se o catálogo estiver vazio.
- Escolher fica pendente na sessão do editor (`pending`): a prévia usa `registry.resolvePreset(seed, pending)` e nada é gravado. `registry.setOverride(seed, id)` só roda quando o Salvar dá certo. "Voltar ao sorteado" também fica pendente (`null`) e limpa o override ao salvar.
- Cancelar (ou fechar o editor) descarta a escolha. Escolher o mesmo personagem de novo refaz a base e descarta edições ainda não salvas.
- "Voltar ao sorteio" (reset do agente) também limpa o override do seed do agente e o do editor.
- As peças editadas à mão continuam valendo por cima do personagem (`withParts`).
- Subagente mantém o crachá: o preset entra com `lanyard` do sorteio puro quando `sub` é verdadeiro.

### Onde fica guardado

- `localStorage['habblaud:characters']` = `{ mode, overrides, assigned }`.
- `overrides` e `assigned` são listas de pares `[seed, id]`, não objetos: um objeto JS reordena chaves inteiras e perderia a ordem de inserção, que define quem sai primeiro no teto de 500 entradas por mapa (`MAX_ENTRIES`). Quem é regravado ou reaproveitado (`resolvePreset` com sorteio já feito) vira o mais novo. No teto, sai o mais antigo que não está entre os seeds ativos (`setActiveSeeds`); só se todos estiverem ativos sai o mais antigo.
- O modo também está na preferência `characters`; `ui/index.ts` chama `registry.setMode(prefs.characters)` ao iniciar e a cada mudança de preferências.
- JSON inválido ou modo desconhecido volta para `normal`. `localStorage` indisponível deixa o estado só em memória.

### Atualização na tela

`registry.onChange` (dispara só em mudança real de modo ou override) chama `world.refreshLooks()` e `invalidate()` em `client/src/ui/index.ts`. `refreshLooks` chama `Sim.refreshAppearances()`, que refaz a aparência de todos os personagens do escritório. Os avatares da interface se atualizam porque suas chaves de cache incluem `registry.presetSignature(seed)` (id do preset, ou vazio). A mesma assinatura entra nas chaves de `avatarCanvas`, `ui/avatar.ts` e `lookSig` do `sim.ts`. `presetSignature` pode sortear e gravar no `localStorage` na primeira chamada.

## 3. Peças (gear)

`Gear = { kind, c1?, c2?, c3?, variant? }`, lista em `CharacterPreset.gear` e em `Appearance.gear`. Os pintores ficam em `client/src/art/character/gear.ts` (`PAINTERS`) e usam as mesmas compensações do corpo (`ub`, `hd`, `lean`), então acompanham todas as poses e as vistas frente, costas e lado. `gearKey` entra em `appearanceKey`, então mudar peça ou cor muda a chave de cache.

### Camadas

`drawGear(dc, layer)` é chamado em `renderCharacter` (`client/src/art/character/render.ts`) em 5 camadas, não nas 2 do plano inicial (`back`/`front`):

| Camada | Quando é desenhada | Para quê |
|---|---|---|
| `back` | antes de tudo, junto do cabelo de trás | capa e cauda em vista de frente e de lado |
| `torso` | logo após o tronco | emblema e cinto ficam sob os braços; com 2 camadas eles cobriam as mãos de frente |
| `body` | após os braços, antes da cabeça | capa e cauda em vista de costas: ficam sobre o tronco e sob a cabeça |
| `front` | após cabeça, rosto, cabelo e acessório | máscaras, capuz, capacete, olhos, boca, orelhas, tiara etc. |
| `top` | no fim | ombreiras, manoplas e braço ciborgue, por cima dos braços |

Cada pintor escolhe a camada pela vista (`layer(view)`): `cape` e `tail` vão para `body` quando a vista é `up`.

### Peças disponíveis (`GearKind`, 21)

| Peça | Camada | Parâmetros e variantes |
|---|---|---|
| `cape` | back (up: body) | c1 cor, c2 forro; variante `wings` desenha asas |
| `cowl` | front | c1; variante `ears` (orelhas pontudas) |
| `eyemask` | front | c1 |
| `visor` | front | c1 armação, c2 vidro |
| `eyeglow` | front | c1 brilho, c2 órbita; variante `wide` |
| `gem` | front | c1 (joia na testa) |
| `emblem` | torso | c1 desenho, c2 fundo; variantes `diamond bat star circle bolt spider skull chevron hourglass question letter` (padrão `circle`) |
| `belt` | torso | c1, c2 fivela |
| `shoulders` | top | c1, c2 realce; variante `big` |
| `gauntlet` | top | c1, c2 punho; variantes `bracer claws stones l r` |
| `cyberarm` | top | c1 metal, c2 luz; variantes `l r` |
| `cybereye` | front | c1 brilho, c2 metal; variante `half` (meia placa), `l` e demais caem no olho único |
| `helmet` | front | c1, c2 detalhe; variantes `dome horns crest wings bigwings tophat` |
| `ears` | front | c1, c2 interior; variantes `bat cat bunny` |
| `tiara` | front | c1 ouro, c2 joia |
| `headband` | front | c1 |
| `antenna` | front | c1, c2 ponta |
| `mouthgrid` | front | c1, c2; variante `fangs` |
| `scar` | front | c1, c2; variantes `smile`, `ridges`; sem variante é rosto cortado pela metade |
| `tail` | back (up: body) | c1, c2 ponta; tentáculos que acompanham o balanço |
| `lowermask` | front | c1; variante `plain` (sem fenda) |

O nome planejado `mask-lower` virou `lowermask`.

### Regras de desenho que não são óbvias

- A capa é desenhada dentro dos 24x34 do sprite, sem margem. `CHAR_W` não mudou, porque a largura do sprite entra em ancoragem, colisão e cache.
- Peça em `top` não pode cobrir a cabeça de costas: `gauntlet` e `cyberarm` ignoram pontos com `y < 18` na vista `up`. A capa de costas começa em `18 + hd`.
- Personagem careca precisa de `hair == skin`. Em `bald`, a faixa da nuca é desenhada na cor do cabelo; com cor diferente aparece uma faixa cinza de costas. Os 18 carecas seguem essa regra.
- `PixBuf.set` descarta pixel fora da folha sem erro. Por isso peça que passa de 24x34 é cortada em silêncio; `PRESET-03b` só garante que cada peça muda ao menos um pixel, não que ela cabe inteira. Conferir pela folha de contato.
- `PAINTERS` é `Record<GearKind, GearPainter>`: o compilador exige um pintor para todo `GearKind`.

## 4. Como acrescentar

### Um personagem

1. Em `client/src/art/characters/presets-<grupo>.ts` (`dc-heroes`, `marvel-heroes`, `dc-villains`, `marvel-villains`, `edgerunners`), acrescentar uma entrada com `makePreset({ id, name, group, universe, look, base, gear })` (`preset-kit.ts`; `base` parcial completa com `DEFAULT_BASE`). Id em minúsculas com hífen.
2. Se precisar de peça ou variante nova: acrescentar o `GearKind` em `types.ts`, o pintor em `PAINTERS` (`gear.ts`) e a peça em `ALL_KINDS` de `gear.test.ts`. Reutilizar peças existentes sempre que der.
3. Atualizar `client/src/art/characters/presets.test.ts`: a lista de ids do grupo (`PRESET-04` a `PRESET-09`) e a contagem total (`PRESET-10`, hoje `70`). `PRESET-05` exige que cada personagem tenha base e peças próprias.
4. Gerar a folha de contato e olhar frente, costas e lado: `npx tsx scripts/characters-sheet.ts <caminho absoluto>/folha.png`.
5. Rodar `npx tsc --noEmit` e `npx vitest run client/src/art`. Nomes próprios não entram em `tr()`.
6. Se o personagem muda o que o usuário vê, atualizar "Não lançado" no `CHANGELOG.md`.

### Um tema

1. Acrescentar o id em `ExtraTheme` e em `OFFICE_THEMES` (`client/src/world/api.ts`). `worldThemeOf` já devolve `'none'` para qualquer um que não seja Natal ou Halloween.
2. Acrescentar a linha em `EXTRA` (`client/src/world/render/seasonal.ts`) e os ramos da decoração de parede e do piso, se houver.
3. Se os objetos são novos: pintor em `client/src/art/themeprops.ts` e o nome em `THEME_PROPS`. `tall` e `small` da tabela escolhem os objetos que substituem a planta alta e a pequena.
4. Opção no seletor de `client/src/ui/settings.ts` com `tr('...')` e traduções em `shared/locales/{en,es,fr}.ts`; conferir com `npm run i18n:check`.
5. Testes em `themeprops.test.ts` e conferência no navegador de dia e de noite.

## 5. Temas extras

Tabela `EXTRA` como está no código (`seasonal.ts`):

| Tema | Tapete | Filete do tapete | Parede | Mistura da parede | Friso | Planta alta | Planta pequena |
|---|---|---|---|---|---|---|---|
| Super-heróis (`heroes`) | `#27407a` | `#f6d23c` | `#c9d6f2` | 0.28 | `#b32a34` | `statue` | `shield` |
| Ciberpunk (`cyber`) | `#2f2160` | `#ff4fd8` | `#1f1846` | 0.78 | `#17c6d9` | `neontree` | `hologram` |
| Retrô 8-bit (`retro`) | `#2e4aa8` | `#fbf236` | `#8fb4ff` | 0.4 | `#5a2d8a` | `arcade` | `heart8` |
| Praia (`beach`) | `#2fa3b8` | `#f6e3b4` | `#f6e3b4` | 0.5 | `#2fa3b8` | `parasol` | `beachball` |
| Festa Junina (`junina`) | `#b8412d` | `#f2c94c` | `#ffe2a0` | 0.4 | `#8a4a24` | `bonfire` | `corn` |

- A parede do Ciberpunk foi escurecida na Task 11: `#1f1846` / 0.78 em vez dos `#4a3f86` / 0.55 aprovados no protótipo. O piso e a parede ficam escuros para o neon se destacar.
- Parede: `mix(base original, wall, wallMix)`; parede de vidro não muda. As paredes de madeira e tijolo continuam com o desenho de madeira ou tijolo (feito pelo módulo de arte sobre a cor base); no Ciberpunk só a faixa de neon as cobre.
- Tapete: cor base `rug` e filete `accent` (recuo de 4px em tapete a partir de 25x16, 2px nos menores).
- Piso (`decorateSeasonalFloor`, chamada em `render/scene.ts` logo após o tom do piso e antes dos tapetes, então é cacheado com o piso):
  - Ciberpunk: piso multiplicado por `#3c3478` e grade ciano a cada 16px (alfa 0.16).
  - Retrô: xadrez de células de 16px multiplicadas por `#6f7fe0` (alfa 0.4).
  - O tratamento vale para a área inteira, banheiros e corredor incluídos, como o tapete e a parede.
- Brilho de neon (`drawNeonGlow`, chamado por `drawSeasonalLights` no Ciberpunk): faixa aditiva (`lighter`) magenta e ciano ao longo das linhas de neon da face da parede, sem cobrir vãos de porta, com intensidade proporcional à luz da sala.
- Enfeites no alto da parede: bandeirolas e brasões (Super-heróis), linhas de neon e réguas (Ciberpunk), ícones de 7x7 a cada 12px (Retrô: estrela, coração, alienígena, fantasma, espada), onda e sol (Praia), corda com bandeirinhas (Junina).
- Os 10 objetos (`THEME_PROPS`): `statue`, `shield`, `neontree`, `hologram`, `arcade`, `heart8`, `parasol`, `beachball`, `bonfire`, `corn`. `hologram` e `bonfire` têm uma camada translúcida (`GLOWS`) pintada depois do contorno, para o halo não ganhar borda escura.
- A fogueira é estática: o sistema de objetos não tem animação. Ela pode ficar atrás de uma divisória de vidro, onde estava a planta alta (a posição não mudou).
- Sem fantasias por tema.
- "Automático" não muda: só Halloween e Natal por data.
- Seletor: `segmented` com `ui-seg--grid3` em `settings.ts`; as setas do teclado andam só para os lados. A dica abaixo do seletor ainda descreve só Automático e Nenhum.
- `client/src/ui/world/settings-world.ts`: `syncTheme` agora compara e envia `worldThemeChoiceOf(pref)` em vez de `pref`. Antes, o `'none'` do prédio era visto como diferente do tema local (ex.: `heroes`) e sobrescrevia a escolha do usuário. Efeito colateral com o World vinculado: escolher um tema extra manda `'none'` ao prédio, no lugar do tema que ele tinha. `shared/world/` e `server/world/` não foram tocados.

## 6. A conferir e limitações

### Conferir

- Os 4 personagens da 2ª temporada de Edgerunners (Weak Kingsley, D, Roman Carax, Talia Yang) são palpites a partir da descrição pública. Roman Carax foi simplificado depois: rosto aberto e sobretudo, sem máscara nem capa.

### Ficaram de fora do polimento

- Arlequina e Mística: cabelo bicolor (rosa e preto; duas cores). Não há pintor de cabelo em duas cores; a Arlequina tem maria-chiquinhas rosa.
- Demolidor: a letra D no emblema continua um círculo.
- Batman: sem a faixa branca nos olhos.
- Doutor Octopus: a cauda é cortada quando ele está sentado (ponta em `y >= 33`). O balanço é um proxy da diferença de altura das mãos (`handY(armB) - handY(armA)`, limitado a -1..1), não do ciclo de caminhada. Sentado só tem cobertura de teste (`GEAR-02`, `seated: true`) e das folhas, não foi visto no app com sessão real.
- Holograma: redesenhado como disco emissor com cone translúcido e orbe; foi conferido no navegador, mas continua arte em pixel pequena.
- Piso de madeira: no Ciberpunk, o lounge (piso de madeira) fica muito escuro.

### Menores adiados nas revisões

- `presetSignature` tem efeito colateral de gravação (sorteia e grava no `localStorage`); uma assinatura só de leitura seria mais limpa.
- `GEAR-01` e `PRESET-03` (limites da folha): vazios na prática, porque `PixBuf` recorta; `PRESET-03` não renderiza com `seated: true`.
- Importação circular entre `gear.ts` e `render.ts` (`HX` e `HY` poderiam ir para um módulo comum).
- Capa de costas: o topo usa só o deslocamento da cabeça quando o personagem dorme (cosmético).
- `PRESET-02` com a lista de grupos escrita no teste; variantes de `gauntlet` e `cyberarm` misturam lado (`l`, `r`) e estilo; bandeira `far` sem uso em `drawGauntlet`; constante `rows` desnecessária em `drawHelmet`; variantes e vista de costas de várias peças sem teste.
- `refreshAppearances` refaz todos os personagens sem pular os que não mudaram (poderia usar `lookSig`); `setMode` roda a cada `updatePrefs` (sem efeito se o modo é igual); sem teste da ligação `onChange` e `refreshAppearances`.
- Seletor: sem teste de DOM; escolher o mesmo personagem descarta edições não salvas.
- `GEAR-11` e `GEAR-12` com asserções fracas; `eyeglow` `wide` com dupla negação.
- Antena do Homem-Formiga pouco visível (corrigida no polimento com ponta amarela).
- Temas: `decorateExtraWall` exportada mas só de uso interno; asserção não nula em `prop()`; `drawNeonGlow` cria gradientes a cada quadro (poderia ser cacheado); teste do centro de `heart8` usa `toBeCloseTo(20, 0)`, frágil (usar tolerância 1).
