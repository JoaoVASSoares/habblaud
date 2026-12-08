# Barra de contexto da sessão acima da caixa de mensagem

Tamanho: mudança pequena (um campo no servidor, uma barra no composer).

## Intenção

Quem usa o Claude Code pelo Habblaud não vê o quanto da janela de contexto cada sessão já ocupou. Sem isso, não dá para
decidir a tempo entre `/compact` e `/clear`. A barra mostra o valor logo acima do campo onde se digita a mensagem para o
agente, no estilo da status line do Claude Code.

## Objetivos

- Barra `ctx [█████░░░] 62% · 124k/200k` acima do campo de mensagem do agente selecionado.
- Mesma lógica de cores e de blocos da status line do usuário: verde abaixo de 50%, amarelo abaixo de 80%, vermelho a
  partir de 80%, 8 blocos. Perto do limite, aviso "considere /compact".
- Valor exato quando houver, estimado (`~`) quando não houver.

## Não objetivos

- Codex, Grok, OpenCode: fora desta entrega. O campo novo é opcional, então eles simplesmente não mostram a barra.
- Histórico do contexto ao longo da sessão, gráfico, alertas sonoros ou push.
- Executar `/compact` ou `/clear` pelo Habblaud.

## Antiobjetivos

- Gravar mais do JSON da status line do que o necessário: continua valendo a regra de privacidade do tap (só números e
  identificadores, nada de conteúdo).
- Mostrar um percentual estimado como se fosse exato.

## Restrições

- O tap atual grava só `rate_limits`, um arquivo por conta. Contexto é por sessão: precisa de registro por `session_id`.
- O transcript do Claude Code não informa o tamanho da janela; ele só serve de reserva, com a janela deduzida pelo
  modelo (200k por padrão).
- Todo texto visível passa por `tr(...)` e entra em `shared/locales/` (`npm run i18n:check`); a mudança entra em
  "Não lançado" no `CHANGELOG.md`.
- Sem comentários explicativos no código: as decisões ficam nesta doc e na doc interna do projeto.

## Abordagens consideradas

1. Só transcript: simples e independe de configuração, mas a janela é adivinhada (modelo de 1M fica errado).
2. Só status line: exato, mas depende de o tap ou do mod estar ativo e não cobre sessão sem ele.
3. Status line como fonte principal e transcript como reserva (escolhida pelo usuário): exata quando possível e sempre
   com algum valor.

## Design

- **Captura:** o tap (`scripts/statusline-tap.mjs`) e o mod (`mod/habblaud`) passam a gravar, por sessão, um registro
  `{sessionId, usedPercentage, windowSize?, fetchedAt}` a partir de `context_window` do JSON da status line. Antes de
  implementar, confirmar se `$.session.usage()` do mod entrega o contexto; se não, o mod fica de fora e vale só o tap.
- **Servidor:** novo leitor de registros de contexto (no estilo de `server/accounts/statusline.ts`) e novo campo
  opcional em `AgentInfo` (percentual, tokens usados, tamanho da janela, origem `exata` ou `estimada`). Reserva:
  `transcript.ts` guarda o uso da última resposta (`input + cache_read + cache_creation`), separado do `tokensIn`
  acumulado.
- **Cliente:** barra em `client/src/ui/composer.ts`, atualizada quando o agente muda. Sem dado, a barra não aparece.
- **Dados verdadeiros:** nada disso toca `shared/world/` nem `server/world/`; o campo novo não é enviado ao Habblaud
  World.

## A critério de quem implementar

- Formato exato do arquivo de registro e política de limpeza de sessões antigas.
- Limiar do aviso "considere /compact" (proposta: 80%).
- Mapa de modelo para tamanho de janela na reserva.
- Testes: seguir o padrão dos `*.test.ts` vizinhos.

## Decisões da implementação

- Arquivo de contexto: `<pasta de uso>/context/<sessionId>.json` com `sessionId`, `percent`, `tokens`, `window` e
  `fetchedAt`. O tap só aceita `session_id` com letras, números, `_` e `-` (até 128), para o nome do arquivo nunca sair
  da pasta.
- O servidor ignora registro parado há mais de 10 minutos, apaga arquivo com mais de 24 horas e relê a pasta a cada 5 s;
  a mudança só gera atualização para a página quando o conteúdo muda.
- Base do percentual: numa sessão com janela de 1M, o Claude Code calcula `used_percentage` sobre ~400k (medido em
  três sessões reais: 246 866 tokens = 62%, 128 724 = 32%, 321 539 = 80%). O Habblaud trata janela de 1M como 400k no
  leitor do servidor, no mod e na estimativa; a barra mostra `62% · 247k/400k`, igual à status line.
- O mod calcula a porcentagem por `tokens ÷ base`: o `percent` de `$.session.usage().context` não é usado.
- Reserva pelo transcript: `stats.contextTokens` guarda o uso da resposta mais recente (não o acumulado). A janela é
  200k; acima de 200k tokens, ou com `[1m]` no id do modelo, a base é 400k.
- A barra aparece para todo agente principal vivo que tenha dado de contexto, inclusive com a caixa em modo dica (plugin de mensagens não conectado); sem dado, fica escondida. Vista no terminal ao vivo de uma sessão real.
- O modo demo ganhou contexto derivado de `hash32` e dos tokens acumulados, sem consumir o sorteio.
- Os nomes `session_id`, `context_window.used_percentage`, `context_window_size` e `current_usage` foram conferidos com
  o tap instalado numa sessão real.
