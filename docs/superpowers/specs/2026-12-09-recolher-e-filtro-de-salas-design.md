# Recolher salas e filtro por sala na barra lateral

## Intenção
A lista de salas da barra lateral fica longa com muitas salas e agentes (ex.: sessões automáticas do claude-mem). O usuário quer reduzir a poluição sem perder nada: recolher salas e filtrar por sala, só na barra lateral.

## Objetivos
- Recolher e expandir cada sala da lista (sem limitar a quantidade de agentes).
- Uma segunda fileira de chips "Filtrar por sala"; sala nova ganha chip ligado sozinha.

## Fora do escopo
- Escritório (pixel art), feed e avisos não mudam. O filtro de conta continua como está.
- Limitar o número de personagens por sala.

## Abordagens
Uma só: o filtro de sala segue o molde do filtro de conta (`hiddenAccounts`), com preferências guardadas no navegador. Alternativas (filtro no escritório, limite de personagens) foram descartadas pelo usuário.

## Desenho
Recolher
- Seta (▸/▾) à esquerda do cabeçalho da sala; o clique no resto do cabeçalho continua selecionando a sala.
- Recolhida: só o cabeçalho (nome, contagem, contas). Estado guardado em `collapsedRooms`.
- Seleção de agente pelo escritório expande a sala dele (decisão do builder, aprovada).
- Com texto na busca, as salas aparecem expandidas (decisão do builder, aprovada).
- Botão "Recolher todas / Expandir todas" ao lado dos filtros (decisão do builder, aprovada).

Filtro por sala
- Fileira "Filtrar por sala" abaixo da de contas, visível só com mais de uma sala; quebra em linhas com altura máxima e rolagem.
- Chip por sala (chave = id da sala); clicar desliga e a sala sai da lista. Sala nova entra ligada.
- `hiddenRooms` guardado por id (até 200), mantido mesmo se a sessão fechar.
- Vale só para a lista da barra lateral.

## A cargo de quem implementa
Estilo visual dos chips e da seta, limites exatos de altura, textos e traduções (en, es, fr), CHANGELOG ("Não lançado") e testes (`model`, `prefs`, sidebar).
