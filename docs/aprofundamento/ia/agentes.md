# Agentes e orquestração

Como dividir o trabalho entre modelo, código e pessoa quando o sistema toma decisões ao longo do caminho.

## O que é

Um **agente** é um modelo com uma tarefa, acesso a ferramentas e alguma liberdade para decidir o próximo passo. Um sistema
**multiagente** divide o trabalho entre vários, como uma clínica: a recepção encaminha, cada especialista cuida da sua
parte e o prontuário acompanha o paciente.

Quem define o caminho é a **orquestração**. Ela pode ser **determinística**, quando o código decide a próxima etapa, ou
**autônoma**, quando o próprio modelo decide.

| Termo | O que significa |
|---|---|
| Orquestrador | Parte que decide qual agente ou fluxo trata cada mensagem. |
| Máquina de estados | Lista de etapas possíveis e das passagens permitidas entre elas. |
| Ferramenta (*tool*) | Função do seu código que o modelo pode pedir para executar. |
| Human-in-the-loop | Ponto em que uma pessoa aprova, corrige ou assume. |
| Transbordo (*handoff*) | Passagem da conversa para um atendente humano. |
| Fallback | Resposta segura usada quando algo falha. |
| Trajetória | Sequência de etapas e chamadas que levou ao resultado. |

## Quando usar: a escala de autonomia

```mermaid
flowchart LR
    A[Sequência fixa<br/>de chamadas] --> B[Roteamento:<br/>o modelo classifica,<br/>o código encaminha]
    B --> C[Modelo escolhe<br/>entre ferramentas<br/>permitidas]
    C --> D[Modelo planeja<br/>e decide<br/>quando parar]
```

Da esquerda para a direita, aumentam a flexibilidade, o custo e a dificuldade de prever e testar. **Comece pelo mais simples
que resolve** e só aumente a autonomia quando o caminho não puder ser previsto.

| Projeto | Onde fica na escala |
|---|---|
| Relatório a partir de sites | Sequência fixa: coletar, analisar e salvar. Não é um agente, e não precisa ser. |
| Leitura de documentos | Sequência fixa com uma pessoa no meio, que corrige os campos antes do documento final. |
| Assistente de atendimento | Roteamento: o modelo interpreta, uma máquina de estados controla e o cliente confirma. |
| Pesquisa aberta na internet | Modelo com ferramentas: não dá para saber antes quantas buscas serão necessárias. |

## Como organizar

- **Um agente, uma tarefa, um formato de saída.** Assim cada um pode ser medido e trocado sozinho.
- **O estado manda:** "sim" não significa nada sem saber qual pergunta foi feita. Guarde a etapa e rejeite passagens não previstas.
- **Declare etapas e passagens em um único lugar.** Uma passagem não prevista gera erro registrado.
- **O modelo propõe, o código autoriza:** ferramenta, argumentos e permissões são conferidos antes de executar.
- **Registre a trajetória:** etapa, agente chamado, resultado e tokens.

!!! tip "Teste o fluxo antes dos prompts"
    Escreva o orquestrador primeiro com agentes falsos, que devolvem respostas fixas. Se o fluxo funcionar com eles, os
    problemas que sobrarem são de prompt.

## Onde colocar a confirmação humana

**Confirme antes do que não tem volta:** enviar, excluir, gastar. Confirmar tudo cansa, e a pessoa passa a aprovar sem ler.

- Garanta a regra no **código**, não no prompt: sem o aceite, a ação não executa.
- **"Sim" e "não" são pouco:** existem o "sim, mas..." e a resposta que não responde. Trate aceite, recusa, aceite com condição e resposta indefinida.
- No transbordo, entregue ao atendente um **resumo do problema**, para que o cliente não precise repetir tudo.

## Como reagir a cada tipo de erro

| Tipo de erro | Exemplo | Reação típica |
|---|---|---|
| Do usuário | Mensagem ambígua | Perguntar de novo, com limite de tentativas |
| Do modelo | JSON inválido, categoria inexistente | Valor seguro ou nova tentativa |
| De infraestrutura | Tempo esgotado, serviço fora do ar | Nova tentativa; depois, avisar com honestidade |
| De programação | Passagem de etapa não permitida | Registrar, não esconder e corrigir |

Nenhum deles deve deixar o cliente sem resposta.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) | Artigo | en | "When (and when not) to use agents", "Routing" e "Orchestrator-workers". |
| [Agents Course, unidade 1](https://huggingface.co/learn/agents-course/unit1/introduction) | Curso prático | en | "What is an Agent?" e "What are Tools?". |
| [Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/) | Documentação oficial | en | O ciclo pedido, execução e resposta de uma ferramenta. |
| [Interrupts no LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts) | Documentação oficial | en | "Approve or reject" e "Review and edit state", como padrões. |

Para buscar mais: *human-in-the-loop*, *automation bias*, *approval fatigue*.

## Veja também

- [Como escolher a solução](escolher-a-solucao.md)
- [Engenharia de contexto, skills e agentes](../../tools/agentes-skills-llm.md): a diferença entre persona e agente.
- [Chatbots: Pi Importadora](../../poc/piimportadora.md)
