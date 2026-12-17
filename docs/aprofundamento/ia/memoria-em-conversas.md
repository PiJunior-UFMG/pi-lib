# Memória em conversas

Como fazer um assistente lembrar do que foi dito sem que cada mensagem fique mais cara.

## O que é

Um LLM não guarda nada entre uma chamada e outra. Tudo o que ele precisa saber tem de ser enviado de novo, dentro da
**janela de contexto**: o máximo de tokens que cabem em uma chamada, somando entrada e resposta.

**Memória** é a parte do sistema que decide o que do passado entra nessa janela. Ela pode ser:

- **de curto prazo:** o que foi dito na conversa atual;
- **de longo prazo:** fatos guardados fora do modelo e recuperados em outra conversa.

## Quando usar

| Situação | Precisa de memória? |
|---|---|
| Tarefa única: classificar, extrair, resumir um documento | Não |
| Conversa curta, com poucas mensagens | Basta enviar o histórico completo |
| Conversa longa | Sim, com uma das estratégias abaixo |
| Cliente que volta em outro dia | Sim, de longo prazo |

## Três estratégias para a conversa atual

| Estratégia | Ganha | Perde |
|---|---|---|
| Histórico completo | Nenhum detalhe some | Custo cresce a cada mensagem |
| Janela deslizante (só as últimas mensagens) | Custo previsível | Esquece o que foi dito no início |
| Resumo + mensagens recentes | Custo controlado com visão geral | O resumo pode omitir ou distorcer um fato |

Para escolher, defina um **orçamento de tokens** por chamada e teste uma conversa longa: depois de 30 mensagens, o assistente
ainda responde sobre um fato dito na primeira?

Ao usar resumo, defina **quando** ele é atualizado e registre **quais mensagens** ele já cobriu.

## Memória de longo prazo

É uma forma de recuperação, como no [RAG](rag.md): os fatos ficam em um banco e só os relevantes voltam ao prompt.

## Cuidados

- **Cada cliente só acessa a própria memória.** Filtre pelo identificador do cliente na busca, e não no prompt.
- **O cliente pode pedir para apagar** o que foi guardado sobre ele.
- **Resumo é uma versão, não o original.** Condições combinadas com o cliente merecem um campo próprio, fora do resumo.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | Artigo | en | A seção sobre tarefas de longo horizonte. |

Para buscar mais: *context compaction*, *conversation summary memory*, *lost in the middle*.

## Veja também

- [Engenharia de contexto, skills e agentes](../../tools/agentes-skills-llm.md)
- [RAG](rag.md)
