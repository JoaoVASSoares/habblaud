# Linha do subagente no compositor (tipo, descrição e modelo)

Design curto, aprovado em conversa em 2026-12-10.

## Intenção

No Claude Code, a linha de um subagente mostra `Agent(general-purpose: Implementar Task 1 (1b schema e códigos))` e o
modelo dele (`Opus 5.5`). No Habblaud o terminal/gaveta de um subagente não mostra nada disso: a linha acima do campo de
texto (`ui-msg__context`) só aparece para agente principal ativo, e o tipo cru do subagente (`general-purpose`) não chega
ao cliente. O objetivo é saber de relance o que cada subagente é e qual modelo ele usa.

## Objetivos

- Para subagente ativo, a linha acima do campo de texto mostra `Agent(tipo: descrição) Modelo`.
- Sem tipo, mostra `Agent(descrição) Modelo`. Sem descrição, `Agent(tipo) Modelo`.
- O modelo vai no final, formatado com o mesmo `prettyModel` do agente principal.
- Descrição longa é cortada com reticências; o texto completo fica no `title` e no `aria-label`.

## Não objetivos

- O campo de texto do subagente continua desligado ("Subagentes não recebem mensagens").
- Nada muda na linha do agente principal (modelo + `ctx`).
- A barra `ctx [███]` não aparece para subagente: o contexto dele não é rastreado.

## Abordagens consideradas

1. **Reaproveitar a linha `ui-msg__context` do compositor** (escolhida): o espaço já existe, na posição que o usuário
   pediu, e o agente principal já mostra o modelo ali.
2. Cabeçalho novo na gaveta/terminal do subagente: mais um elemento de interface para manter e fora da posição pedida.
3. Só aumentar o `hovertip`: não resolve, o usuário quer ver no terminal, não ao passar o mouse.

## Decisões

- Formato igual ao do Claude Code: `tipo: descrição` quando há tipo.
- Posição: logo acima do campo de texto, igual ao agente principal.
- O servidor já guarda o tipo (`SubInput.subagentType`, `watcher.ts`) mas só o usa para nomear o personagem; o `role`
  do `AgentInfo` é um rótulo derivado. Passar o tipo cru ao cliente como `subagentType?: string` em `AgentInfo`
  (`shared/types.ts`), preenchido em `Office.addSub`.
- `modelToShow` e `contextToShow` continuam só para agente principal; um helper novo (`subagentLine`) monta o texto da
  linha do subagente, e o compositor escolhe entre os dois.

## Fica para quem implementar

- Confirmar com um subagente real que o `model` dele é preenchido pelo transcript; se não for, usar o do pai como reserva.
- Limite de caracteres da descrição e estilo CSS do corte.
- Textos novos via `tr()` com as traduções em `shared/locales/` (`npm run i18n:check`).
- Entrada em "Não lançado" no `CHANGELOG.md` e testes de `composer-model`.
