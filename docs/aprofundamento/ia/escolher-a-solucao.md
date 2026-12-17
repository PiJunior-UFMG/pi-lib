# Como escolher a solução

Como decidir se um projeto precisa de IA e, se precisar, de quanta.

## Comece pelo degrau mais baixo

Cada degrau resolve mais casos e traz mais custo, mais variação e mais manutenção. Suba só quando o anterior não der conta.

| Degrau | Use quando | Exemplo |
|---|---|---|
| 1. Código comum | A regra cabe em um "se... então" | Somar vendas de planilhas iguais |
| 2. Uma chamada ao modelo | A entrada é texto livre e a tarefa é uma só | Classificar uma mensagem |
| 3. Pipeline | Há várias etapas, sempre na mesma ordem | Ler documentos e gerar um relatório |
| 4. [RAG](rag.md) | A resposta está em uma base grande ou que muda | Tirar dúvidas sobre um catálogo |
| 5. [Fluxo com agentes](agentes.md) | O caminho depende da conversa, com etapas conhecidas | Conduzir uma compra por mensagem |
| 6. [Agente autônomo](agentes.md) | Não dá para prever os passos, e errar no meio é aceitável | Pesquisa aberta na internet |

Os degraus se combinam. Um mesmo projeto pode ter um pipeline que prepara a base e um fluxo que conversa com o usuário.
[Operação](operacao-de-automacoes.md) e [avaliação](avaliacao-de-sistemas-com-llm.md) valem para todos.

## Perguntas para a primeira conversa com o cliente

| Tema | Pergunta | O que a resposta muda |
|---|---|---|
| Entrada | Você pode me mostrar dez exemplos reais, incluindo os estranhos? | Código ou modelo; necessidade de limpeza ou OCR |
| Saída | Quem usa o resultado, e para decidir o quê? | Formato e nível de precisão |
| Erro | O que acontece se sair errado? Quem percebe? | Necessidade de revisão humana |
| Volume | Quantos por dia? Em picos? | Custo, fila e tempo de resposta |
| Gatilho | O que inicia o trabalho: uma pessoa, um horário, uma mensagem? | Script, agendamento ou serviço sempre ligado |
| Hoje | Como é feito agora, e quanto tempo leva? | Linha de base para provar o ganho |
| Dados | Há dados pessoais ou sigilosos? Podem sair da empresa? | Escolha do provedor, ou modelo local |
| Depois | Quem vai cuidar disso quando o projeto acabar? | Simplicidade da solução e manual |

## Sinais no pedido do cliente

| Se você ouvir | Investigue | Conceito |
|---|---|---|
| "Cada um escreve de um jeito" | Quais campos precisam sair do texto? | Extração estruturada |
| "Está tudo no manual" | O manual cabe no prompt? Muda sempre? | Contexto direto ou [RAG](rag.md) |
| "Não pode inventar" | Dá para mostrar a fonte de cada resposta? | Evidência e abstenção |
| "Ele tem que lembrar de mim" | Lembrar o quê, e por quanto tempo? | [Memória](memoria-em-conversas.md) e privacidade |
| "Que faça sozinho" | Quais ações têm volta e quais não têm? | [Autonomia e confirmação](agentes.md) |
| "Toda segunda de manhã" | E se falhar na segunda? | [Agendamento e retomada](operacao-de-automacoes.md) |
| "Nunca pode errar" | É uma conta? Então precisa ser código | Limites do modelo |

## Antes de propor, confira

- Sei dizer em uma frase o que entra e o que sai.
- Testei o modelo em exemplos reais antes de prometer um resultado.
- Para cada decisão, sei se quem decide é código, modelo ou pessoa.
- Sei qual é o pior erro e como alguém vai percebê-lo.
- Estimei o custo com o volume informado.
- Considerei uma versão mais simples e sei por que ela não basta.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) | Guia prático | en | "Before Machine Learning": quando não usar. |
| [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) | Artigo | en | "When (and when not) to use agents". |
| [Architectural Decision Records](https://adr.github.io/) | Referência | en | Como registrar a escolha e o motivo. |
