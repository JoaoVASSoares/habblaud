# Personagens prontos (heróis, vilões, Edgerunners) e temas extras — Design

## Intenção

O usuário quer um escritório mais divertido: agentes que viram super-heróis, vilões e personagens de Cyberpunk: Edgerunners, e temas de escritório além do Natal e do Halloween. Tudo local (fork pessoal, sem World).

Aprovado em conversa com mockups (12 personagens e 5 temas desenhados sobre o sprite real). Prints dos temas feitos num protótipo descartável.

## Objetivos

- Opção **Personagens** em Configurações → Aparência: `Normal | Heróis | Vilões | Heróis e vilões | Edgerunners | Todos`. Normal = sorteio de hoje.
- Cada agente (principal e subagente) vira um personagem da lista conforme o modo, sem repetir enquanto houver personagem livre. Subagente mantém o crachá.
- Botão **Personagens prontos** no editor do personagem: escolher à mão um personagem para aquele agente (vale em qualquer modo). Peças editadas continuam valendo por cima.
- Elenco inicial de 70 personagens (lista abaixo).
- Temas novos no seletor "Tema do escritório": Super-heróis, Ciberpunk, Retrô 8-bit, Praia, Festa Junina. "Automático" não muda (Natal/Halloween por data).
- Personagem novo depois custa pouco: registro de dados com peças reutilizáveis.

## Não objetivos

- Não mexer em `shared/world/` nem `server/world/`; não remover o World; nada novo vai ao World.
- Sem corpos de outro tamanho (Hulk gigante, Galactus). O sprite continua 24×34.
- Temas não mudam planta do prédio, portas, colisões nem caminhos.
- Sem som, sem efeitos animados próprios (raio dos olhos, chamas) nesta leva.

## Restrições

- Tudo no cliente: nenhuma mudança no formato de `AppearanceParts`, em `AgentInfo.parts` ou na API do servidor (o validador do World tem lista fechada de chaves de `parts`).
- Texto visível por `tr()`, traduções em `shared/locales/` (`npm run i18n:check`); `CHANGELOG.md` em "Não lançado".
- Sem comentários explicativos no código; contexto vai para docs em `docs/`.
- Commits sem `Co-Authored-By`. Trabalho direto em `feat/fork-updates` (convenção do fork).
- Nomes reais dos personagens, como o usuário pediu.

## Abordagens consideradas

1. **Personagens como dados + peças desenhadas dentro do renderizador (escolhida).** Registro `{id, nome, grupo, look, cores/estilos, gear[]}`; as peças (`gear`) são desenhadas em `renderCharacter` com os mesmos deslocamentos do corpo (`ub`, `hd`, `lean`), então animam sozinhas em todas as poses e nas vistas frente/costas/lado.
2. Sprite pronto por personagem: 20 poses × 3 vistas × 70 personagens, e quebra a cada mudança no corpo base. Descartada.
3. Só combinar peças existentes (cor, cabelo, acessório): não faz capa, máscara nem pele metálica. Descartada.

## Desenho

### Modelo de dados

- `client/src/art/characters/` (novo): `types.ts` (`CharacterPreset`, `Gear`), `presets-*.ts` (um arquivo por grupo), `registry.ts`.
- `Gear` = `{ kind: GearKind; c1?: string; c2?: string; c3?: string; variant?: string }`. `GearKind` inicial: `cape`, `cowl`, `eyemask`, `visor`, `eyeglow`, `gem`, `emblem` (variantes: diamond, bat, star, circle, bolt, spider, skull, wing), `belt`, `shoulders`, `gauntlet`, `helmet` (variantes: dome, horns, crest, wings, faceplate), `ears`, `tiara`, `headband`, `antenna`, `mouthgrid`, `scar`, `cyberarm`, `cybereye`, `tail`, `mask-lower`. Lista final fica a cargo do plano, conforme os personagens exigirem.
- `Appearance` ganha campo opcional aditivo `gear?: readonly Gear[]` (o tipo `SeedAppearance` de `shared/world/appearance-flat.ts` não muda; `Same<>` em `art/character/appearance.ts` continua valendo porque o campo novo é só do cliente — o plano trata o ajuste do `Same`).
- `CharacterPreset` = `{ id, name, group: 'hero'|'villain'|'edgerunner', universe, look: 'f'|'m', base: cores e estilos completos de `Appearance`, gear: Gear[] }`.

### Escolha do personagem

- `registry.ts`: `pool` (modo), `overrides` (seed → id, escolha manual) e `assigned` (seed → id, sorteio), persistidos em `localStorage` (`habblaud:characters`), com limite de entradas.
- Sorteio: candidatos do grupo ordenados por hash(seed); escolhe o de menor uso atual (contagem em `assigned`), desempate pela ordem do hash. Estável entre recargas.
- `appearanceFromSeed(seed, opts)` em `art/index.ts` consulta `resolvePreset(seed)`; se houver, devolve a aparência do preset (mantendo `lanyard` de subagente), senão o sorteio atual. Chaves de cache (`appearanceKey`, `avatar.ts`, `sim.ts lookSig`) passam a incluir o id do preset.
- Mudar o modo ou a escolha manual dispara o mesmo caminho de "aparência mudou" que a edição de peças já usa.

### Renderização das peças

- `art/character/gear.ts` (novo): `drawGear(dc, layer: 'back'|'front')`, chamado em `renderCharacter` nos pontos certos (capa antes do tronco; resto depois da cabeça/acessório), nas vistas `down`, `up`, `side`. Posição = coordenadas em pé + `r.ub`/`r.hd`/`r.lean`.
- `cowl`/`helmet` cobrem o cabelo (o preset usa `hairStyle: 'bald'` e a cor de pele da máscara quando a cabeça inteira é coberta; a peça redesenha o rosto visível).
- Teste de regressão: renderizar cada preset em todas as poses e vistas sem lançar erro e sem pixels fora da folha 24×34 (exceto capa, que usa margem); snapshot por hash dos preset-padrão.

### Interface

- `settings.ts`: nova linha "Personagens" (`segmented`) abaixo de "Tema do escritório", com dica curta. Preferência `characters` em `prefs.ts` (`normal|heroes|villains|both|edgerunners|all`).
- `character-editor.ts`: botão "Personagens prontos" abre seletor com miniaturas agrupadas (Heróis, Vilões, Edgerunners) e busca por nome; "Voltar ao sorteado" remove o override.

### Temas extras

- `world/api.ts`: `SeasonalTheme` ganha `heroes | cyber | retro | beach | junina`; `OfficeTheme` e `prefs.ts` aceitam; `settings.ts` lista no seletor.
- `world/render/seasonal.ts`: tabela `EXTRA` (tapete, parede, filete, plantas trocadas, decoração de parede) e `decorateExtraWall`, como no protótipo aprovado. Novos objetos em `art/themeprops.ts` (estátua, escudo, cacto neon, holograma, arcade, coração 8-bit, guarda-sol, bola de praia, fogueira, milho).
- Melhorias sobre o protótipo: Ciberpunk com piso/parede escuros e brilho de neon; fogueira e bandeirinhas maiores na Junina; mais ícones e piso xadrez no Retrô.
- `net/world.ts`, `ui/world/*` (que enviam o tema ao World) não são tocados; o tipo de tema do World continua só `none|christmas|halloween` e os temas novos viram `none` ali.
- Fantasias de personagem por tema (chapéu de palha, óculos de sol, visor): fora desta leva.

## Elenco (70)

**Heróis DC (11):** Super-Homem, Batman, Mulher-Maravilha, Flash, Aquaman, Lanterna Verde, Robin, Batgirl, Supergirl, Shazam, Ciborgue.
**Heróis Marvel e outros (19):** Homem-Aranha, Homem de Ferro, Capitão América, Hulk, Visão, Thor, Viúva Negra, Gavião Arqueiro, Pantera Negra, Doutor Estranho, Wolverine, Ciclope, Tempestade, Capitã Marvel, Homem-Formiga, Feiticeira Escarlate, Demolidor, Deadpool, Senhor das Estrelas.
**Vilões DC (11):** Coringa, Arlequina, Mulher-Gato, Pinguim, Bane, Duas-Caras, Charada, Lex Luthor, Darkseid, Sinestro, Exterminador.
**Vilões Marvel e outros (13):** Ultron, Thanos, Magneto, Loki, Venom, Duende Verde, Doutor Destino, Caveira Vermelha, Doutor Octopus, Rei do Crime, Mística, Sandman, Abutre.
**Cyberpunk: Edgerunners (16):** 1ª temporada: David Martinez, Lucy, Maine, Rebecca, Pilar, Kiwi, Dorio, Falco, Faraday, Adam Smasher, Gloria, Meredith Stout. 2ª temporada (elenco novo, não continua David e Lucy): Weak Kingsley, D, Roman Carax, Talia Yang.

A conferir: os visuais dos 4 da 2ª temporada (Weak Kingsley, D, Roman Carax, Talia Yang) são palpites e devem ser verificados quando a série sair.

Notas: os 4 da 2ª temporada são desenhados a partir da descrição pública (veterano caído, netrunner do clã Snake, etc.); o usuário confere e ajusta depois, pois não há referência visual fechada. Hulk entra no corpo normal (verde, ombros largos). Doutor Octopus: tentáculos como peça nas costas.

## Riscos

- 70 personagens × 3 vistas é trabalho de arte grande; o plano entrega em lotes pequenos e testáveis, cada lote commitado.
- Capa e peças largas passam do contorno 24×34; o renderizador precisa de margem (ou a capa só preenche até a borda).
- Personagem reconhecível em 24×34 depende de poucas cores fortes; alguns (Charada, Duas-Caras) dependem de padrão. Aceitável: o objetivo é "parecido", não fiel.
- Direitos autorais: uso pessoal, local, sem distribuição; o repositório do fork é do usuário.

## Fica para o construtor

Lista final de `GearKind`, paletas exatas de cada personagem, ordem dos lotes, ajuste fino das vistas lateral e de costas, textos das dicas e traduções en/es/fr.
