# Modelo do subagente no terminal

Design curto, ajustado em 2026-12-10 depois do primeiro teste.

## Intenção

No Claude Code, a linha de um subagente mostra `Agent(general-purpose: Escrever plano) Opus 5.5`. No Habblaud o log do
terminal de quem disparou o subagente mostrava só `Agent(general-purpose: Escrever plano)`, e o terminal do próprio
subagente não mostrava o modelo.

## Objetivos

- Terminal de quem disparou: a linha da chamada `Agent(tipo: descrição)` ganha o modelo do subagente no fim.
- Terminal do subagente: a linha acima da caixa de mensagem mostra só o nome do modelo (como o agente principal), também
  depois de ele terminar.

## Não objetivos

- A linha acima da caixa do subagente não repete `Agent(...)` nem mostra a barra `ctx`.
- Nada muda no agente principal nem no campo de texto do subagente (continua desligado).

## Decisões

- O modelo vem do `resolvedModel` que o Claude Code grava em `toolUseResult` no resultado da chamada do Agent
  (`server/sources/terminal.ts`), no campo `model` da entrada `result`. O cliente junta o resultado à chamada pelo
  `toolUseId` e acrescenta o nome curto (`prettyModel`) no título.
- Sem `resolvedModel` (chamada que ainda não voltou ou resultado sem o campo), a linha fica sem modelo.
- Para o terminal do subagente, `modelToShow` passa a valer para `kind === 'sub'`, usando o `model` lido do transcript
  do próprio subagente.

## Abordagens consideradas

1. Modelo no resultado da chamada e o cliente o junta ao título (escolhida): o terminal só acrescenta entradas, e o
   cliente já junta resultado e chamada.
2. Reemitir a entrada da chamada com o modelo: a deduplicação por id impede.
3. Cruzar a chamada com o AgentInfo do subagente no cliente: exige propagar o id da chamada até o subagente.
