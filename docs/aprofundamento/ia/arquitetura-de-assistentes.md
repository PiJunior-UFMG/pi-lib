# Arquitetura de um assistente com agentes

Como funciona por dentro um assistente que conversa por mensagem, entende pedidos, encontra fornecedores e acompanha o resultado por horas.

!!! info "Leitura obrigatória para quem vai trabalhar no Helper"
    O **Helper** é um projeto privado da Pi Júnior que liga compradores e fornecedores por mensagem e segue esta família de arquitetura.
    Aqui estão só as ideias gerais, sem código nem dados do projeto. Ao entrar na equipe, peça o **mapa do código**. A ordem de leitura
    sugerida está no [fim da página](#ordem-de-leitura-para-entrar-em-um-projeto-assim).

## O que é

É um **serviço sempre ligado** com três características que um script não tem:

- **há conversa:** a mesma frase muda de sentido conforme o que veio antes;
- **há vários usuários,** de tipos diferentes, ao mesmo tempo;
- **o trabalho dura horas,** porque depende da resposta de outras pessoas.

Nenhuma delas é um problema de IA. **A maior parte desse sistema é engenharia comum,** com o modelo de linguagem em alguns pontos bem
escolhidos.

## Quando usar

| Situação | Use esta arquitetura? |
|---|---|
| Intermediar duas partes por mensagem, com prazos | Sim |
| Conduzir um pedido, um agendamento ou um cadastro em várias etapas | Sim, sem a parte de rodadas |
| Responder dúvidas sobre documentos | Não: [RAG](rag.md) basta |
| Menu com poucas opções fixas | Não: botões resolvem, sem modelo |
| Ler arquivos e gerar relatórios | Não: [pipeline](extracao-e-pipelines.md) |

### O mesmo conceito em três tamanhos

| | Relatório a partir de sites | Leitura de documentos | Assistente com agentes |
|---|---|---|---|
| **Formato** | Script de terminal | Página web simples | Serviço sempre ligado |
| **O que inicia** | Uma pessoa roda o comando | Uma pessoa envia os arquivos | Uma mensagem ou um prazo vencido |
| **Papel do modelo** | Analisar e escrever | Extrair campos | Interpretar mensagens em vários pontos |
| **Estado** | Arquivos de texto | Nenhum, ou só a sessão | Banco relacional, banco vetorial e sessão |
| **Pessoa no processo** | Lê o relatório | Corrige os campos | Confirma o pedido; atendente assume se preciso |
| **Prompt** | Um, em arquivo | Sistema e usuário | Um por agente |
| **Formato de saída** | Seções obrigatórias | Esquema validado | JSON validado por agente |

## O caminho de uma mensagem

```mermaid
flowchart TD
    U[Mensagem do usuário] --> W[Webhook]
    W --> S[(Sessão: etapa atual e histórico)]
    S --> O{Orquestrador:<br/>qual é a etapa?}
    O -->|sem fluxo aberto| T[Agente de triagem]
    O -->|comprando| C[Fluxo de compra]
    O -->|vendendo| V[Fluxo de venda]
    O -->|erro ou pedido do usuário| H[Transbordo humano]
    T --> C
    T --> V
    T --> H
    C --> R[Busca e ranking de fornecedores]
    R --> Q[(Banco vetorial)]
    R --> P[(Banco relacional)]
    P --> L[Tarefas em segundo plano]
    L --> M[Mensagens a fornecedores e comprador]
```

Suponha que alguém escreva "preciso de 20 sacos de cimento":

1. O **webhook** recebe a mensagem e carrega a sessão daquele telefone.
2. O **orquestrador** olha a etapa da conversa. Não há fluxo aberto, então chama a triagem.
3. A **triagem** é uma chamada ao modelo que devolve um JSON com a intenção: `compra`.
4. O **fluxo de compra** faz uma pergunta por vez até a necessidade ficar clara e mostra um resumo.
5. O comprador **confirma**. Nada é enviado às lojas antes disso.
6. A **busca** compara o resumo com os produtos e as empresas cadastrados e monta um ranking.
7. **Em segundo plano**, o sistema aciona as primeiras lojas, espera o prazo e repõe quem recusou ou não respondeu.

São dois ritmos no mesmo sistema. A **conversa** (1 a 5) precisa responder em segundos. A **negociação** (6 e 7) dura horas e não pode
depender de ninguém estar conectado.

## As partes

| Parte | Responsabilidade | Não deve |
|---|---|---|
| **Entrada** (webhook) | Validar a origem, descartar repetidos, responder rápido | Chamar o modelo antes de responder à plataforma |
| **Sessão** | Guardar etapa, pedido em andamento e memória | Viver só na memória do processo |
| **Orquestrador** | Escolher o fluxo pela etapa e validar passagens | Conter regra de negócio ou texto de prompt |
| **Fluxos** | Conduzir compra, venda, cadastro | Chamar o banco direto, em todo lugar |
| **Agentes** | Uma tarefa de linguagem cada, com saída validada | Decidir a próxima etapa ou gravar dados |
| **Domínio** | Regras puras: quantos faltam, quem pode, ranking | Conhecer o modelo, o banco ou a plataforma |
| **Infraestrutura** | Banco, vetores, envio de mensagens, cliente de IA | Ter regra de negócio |
| **Segundo plano** | Prazos, reposição, envios pendentes | Depender de uma sessão aberta |

A separação tem um efeito prático: o **domínio** e os **fluxos** podem ser testados sem banco, sem rede e sem modelo.

```text
app/
├── api/              # webhook
├── conversa/         # orquestrador e um arquivo por fluxo
├── ia/
│   ├── agentes.py    # uma função por agente, com saída validada
│   └── prompts/      # um arquivo por prompt
├── dominio/          # etapas, regras, ranking: sem dependências externas
├── infra/            # banco, vetores, mensagens, configuração
└── tarefas/          # varredor e envios
```

## Entrada: o webhook

A plataforma de mensagens chama um endereço seu a cada mensagem recebida.

1. **Valide a origem.** Sem conferir a assinatura ou o segredo, qualquer pessoa pode fingir ser qualquer usuário.
2. **Registre o ID da mensagem.** Plataformas reenviam quando não recebem a confirmação a tempo. Um ID já visto é descartado.
3. **Responda na hora** e processe depois. Uma chamada ao modelo pode demorar mais que o limite da plataforma, e o reenvio geraria um segundo processamento.
4. **Processe uma mensagem por vez em cada conversa.** Pessoas escrevem em pedaços: "oi", "preciso de cimento", "20 sacos". Processadas ao mesmo tempo, uma sobrescreve a sessão da outra.

Para mensagens picadas, esperar um ou dois segundos e **juntar** as que chegaram costuma melhorar a conversa e gastar menos.

Nem tudo é texto: áudio, imagem, figurinha e localização também chegam. Decida o que fazer com cada um, nem que seja avisar que ainda não
entende.

!!! warning "Regras da plataforma"
    Plataformas como o WhatsApp limitam **quando** e **como** você pode iniciar uma conversa, em geral exigindo modelos de mensagem
    aprovados fora de uma janela de tempo após a última mensagem do usuário. Isso afeta diretamente o aviso a fornecedores. Confira as
    regras atuais e os custos antes de desenhar o fluxo.

## Sessão: onde a conversa está

| Campo | Para quê |
|---|---|
| Etapa atual | O orquestrador decide por ela |
| Pedido em andamento | Produto, quantidade, o que ainda falta |
| Pergunta feita | Interpretar "sim" e "não" |
| Contadores | Limitar perguntas e respostas indefinidas |
| Resumo e cursor | [Memória](memoria-em-conversas.md) da conversa |
| Última atividade | Encerrar sessões abandonadas |

- **Guarde no banco ou em um armazenamento persistente.** Em uma variável, um reinício faz o fornecedor que responde "sim" parecer alguém dizendo "sim" do nada.
- **Um usuário pode ter dois papéis.** Quem vende também compra. A mesma pessoa pode estar no meio de uma compra quando chega um pedido para a loja dela. Decida qual pergunta tem prioridade e **cite o assunto** na mensagem: "Sobre o pedido de 20 sacos de cimento: tem interesse?".
- **Sessões vencem.** Um "sim" três dias depois não deve confirmar nada.

## Orquestrador: determinístico

O [orquestrador](agentes.md#organizar-o-fluxo-com-uma-maquina-de-estados) não usa IA. Ele lê a etapa, chama o fluxo e valida a passagem.

É por isso que esse tipo de sistema é chamado de multiagente mesmo sem agentes conversando livremente entre si: são vários **agentes
especializados**, coordenados por um **orquestrador determinístico**.

| Se o modelo orquestrasse | Com o código |
|---|---|
| Poderia pular a confirmação | A passagem não existe na tabela |
| Cada conversa seguiria um caminho | O caminho é o mesmo e pode ser testado |
| Um ataque por mensagem mudaria o fluxo | O texto do usuário não altera as regras |

## Agentes: uma tarefa cada

| Agente | Recebe | Devolve | Temperatura | Se falhar |
|---|---|---|---|---|
| **Triagem** | Mensagem e resumo da conversa | Intenção, de uma lista fechada | 0 | `duvida` |
| **Saudação** | Mensagem | Texto curto | 0,4 | Texto fixo |
| **Esclarecimento** | O que já se sabe e a mensagem nova | Campos preenchidos e **uma** pergunta | 0 a 0,2 | Perguntar o campo que falta, com texto fixo |
| **Resumo do pedido** | Campos do pedido | Uma frase para confirmar | 0,2 | Montar com um template |
| **Confirmação** | Pergunta feita e resposta | Aceite, recusa, condição ou indefinida | 0 | Indefinida |
| **Dúvidas** | Pergunta e base de conhecimento | Resposta curta | 0,1 | Admitir que não sabe e oferecer uma pessoa |
| **Cadastro de produtos** | Mensagem do vendedor | Operação e itens | 0 | Pedir para reescrever |
| **Resumo da conversa** | Resumo anterior e mensagens novas | Resumo novo | 0,2 | Manter o anterior |

Cada um tem o próprio prompt, a própria validação e o próprio [conjunto de casos](avaliacao-de-sistemas-com-llm.md#como-montar-o-conjunto-de-casos).
**A coluna "se falhar" é obrigatória:** um agente sem plano de falha é uma conversa que trava.

**Dúvidas precisam de RAG?** Enquanto a base cabe no prompt, não. Uma página de perguntas frequentes no próprio prompt é mais simples e mais
confiável. Mude quando ela crescer a ponto de pesar no custo ou de confundir o modelo.

## Dois bancos, dois tipos de pergunta

| | Banco relacional | Banco vetorial |
|---|---|---|
| **Pergunta que responde** | "Quais ofertas estão pendentes?" | "Que produtos se parecem com este pedido?" |
| **Resposta** | Exata | Uma lista ordenada por semelhança |
| **Guarda** | Usuários, empresas, pedidos, ofertas | Vetores de produtos e de empresas |
| **Se for perdido** | Perda real | Recria a partir do relacional |

Um modelo de dados mínimo:

```mermaid
erDiagram
    USUARIO ||--o{ PEDIDO : faz
    USUARIO ||--o| EMPRESA : representa
    EMPRESA ||--o{ PRODUTO : oferece
    PEDIDO ||--o{ OFERTA : gera
    EMPRESA ||--o{ OFERTA : recebe
    PEDIDO {
        id id
        texto resumo
        numero desejadas
        texto situacao
    }
    OFERTA {
        id pedido_id
        id empresa_id
        texto situacao
        data prazo
        numero pontuacao
    }
```

- `OFERTA` tem **chave única** em pedido e empresa: impede acionar a mesma loja duas vezes.
- O **prazo** é uma coluna. O histórico de ofertas alimenta o [rodízio](ranking-com-rodizio.md).
- Quando o vendedor altera um produto, o relacional muda na hora e o índice, em seguida, como tarefa que pode ser repetida.

## Fluxo de compra

```mermaid
sequenceDiagram
    actor C as Comprador
    participant S as Sistema
    participant M as Modelo
    C->>S: preciso de cimento
    S->>M: triagem
    M-->>S: compra
    S->>M: esclarecimento
    M-->>S: produto=cimento, falta quantidade
    S->>C: Qual é a quantidade?
    C->>S: 20 sacos
    S->>M: esclarecimento
    M-->>S: completo
    S->>C: Confirma 20 sacos de cimento?
    C->>S: isso
    S->>M: confirmação
    M-->>S: aceite
    S->>S: grava o pedido
    S->>C: Registrado! Aviso quando houver interessados.
```

- **Da frase para a busca.** O texto que vai para a busca é o pedido **esclarecido**, e não a primeira mensagem. Um pedido com vários itens vira várias buscas.
- **A confirmação é a fronteira.** Antes dela, tudo pode ser refeito sem custo. Depois, outras pessoas são incomodadas.

## Fluxo de venda

Tem dois momentos bem diferentes:

**Manter o catálogo.** "Tira o cimento CP II e põe o AC-III por 32 reais." O modelo transforma a frase em operações; o código confere se
são permitidas, se o item existe e se é daquela empresa. **Exclusões pedem confirmação.** Se "o cimento" corresponde a dois produtos, pergunte
qual.

**Responder a um pedido.** A loja recebe o pedido e responde se tem interesse. Use as mesmas
[quatro respostas](agentes.md#onde-colocar-a-confirmacao-humana) da confirmação. "Tenho, mas só 15 sacos" é um aceite com condição, e o
comprador precisa saber disso.

## Negociação: rodadas com prazo

```mermaid
flowchart TD
    A[Pedido confirmado] --> B[Busca, filtro e ranking]
    B --> C[Aciona as primeiras]
    C --> D{Varredor:<br/>meta atingida?}
    D -->|sim| E[Entrega os interessados<br/>ao comprador]
    D -->|não, prazo correndo| D
    D -->|alguém recusou ou venceu| F{Ainda há<br/>candidatos?}
    F -->|sim| B
    F -->|não| G[Avisa o comprador<br/>com o que conseguiu]
```

As regras estão em [Ranking com rodízio](ranking-com-rodizio.md#acionar-em-rodadas), e a execução segura, em
[Operação](operacao-de-automacoes.md#tarefas-com-prazo-o-varredor). Em resumo:

1. Bloqueie o pedido.
2. Calcule quantas faltam.
3. Grave as novas ofertas **e** as mensagens a enviar, na mesma transação.
4. Libere o pedido.
5. Só então envie.

**O comprador nunca fica sem notícia.** Nenhum interessado também é uma resposta, e ela precisa chegar.

## O que acontece quando algo falha

| Falha | Sem cuidado | Com cuidado |
|---|---|---|
| O processo reinicia | Conversas e prazos somem | Sessão e prazos estão no banco; o varredor retoma |
| A plataforma reenvia a mensagem | Pedido duplicado | ID já visto é descartado |
| O modelo demora | O usuário escreve de novo e tudo se mistura | Tempo limite e aviso |
| O modelo devolve lixo | Erro genérico ou intenção inventada | Validação e valor seguro |
| Cai entre gravar e enviar | A loja nunca é avisada | O outbox envia depois |
| Dois varredores juntos | Duas lojas para a mesma vaga | Bloqueio da linha |
| O índice está desatualizado | Oferece produto excluído | Confere no relacional antes de oferecer |
| Um pedido tem defeito | O varredor para para todos | Erro isolado por pedido |

## Segurança e privacidade

- **O telefone identifica, o código autoriza.** Toda consulta filtra pelo usuário da sessão.
- **Uma mensagem é dado, nunca ordem.** Nem a do usuário, nem a descrição de produto cadastrada por um vendedor, que também vai parar em prompts.
- **Compartilhe o mínimo entre as partes.** O contato do comprador só vai para a loja quando isso foi combinado.
- **Não registre conversas no log técnico.** Guarde no banco, com acesso controlado e prazo.
- **Tenha como apagar** tudo de um usuário, inclusive vetores e resumos.

## Como testar

| Parte | Tipo de teste |
|---|---|
| Ranking, quantos faltam, passagens, prazos | Unitário e de propriedade |
| Fluxo completo com agentes falsos | Trajetória |
| Rodada, chave única, outbox, bloqueio | Integração com banco |
| Triagem, confirmação, extração | Dataset com rótulos |
| Resumo do pedido, dúvidas | Regras e rubrica |
| Conversa inteira | Ponta a ponta, com repetição |

**As invariantes valem mais que os exemplos:**

- nenhum pedido existe sem confirmação;
- nenhuma loja recebe o mesmo pedido duas vezes;
- nenhum usuário vê dados de outro;
- toda mensagem recebe resposta, ou um atendente assume;
- todo pedido confirmado termina com um aviso ao comprador.

O código está em [Suíte de testes com pytest](suite-de-testes-llm.md).

## O que acompanhar em produção

| Indicador | O que revela |
|---|---|
| Conversas que chegam à confirmação | Onde as pessoas desistem |
| Perguntas por pedido | Esclarecimento cansativo |
| Respostas indefinidas | Confirmação mal formulada |
| Transbordos, por motivo | O que o sistema não resolve |
| Tempo até a primeira resposta de uma loja | Prazo curto ou longo demais |
| Pedidos sem interessados | Catálogo pobre ou corte alto demais |
| Tokens por conversa e por agente | Custo, e quem o causa |
| Saídas inválidas do modelo | Mudança no modelo ou no prompt |

## Ordem para construir

1. **Fluxo com agentes falsos,** no terminal. Valida etapas e textos com o cliente, sem gastar um token.
2. **Triagem e confirmação reais,** com casos rotulados.
3. **Banco e sessão persistente.**
4. **Busca,** medida à parte, e depois o ranking.
5. **Varredor, outbox e prazos.**
6. **Plataforma de mensagens** real, com poucos usuários conhecidos.
7. **Transbordo e acompanhamento** antes de abrir para o público.

A integração com a plataforma vem tarde de propósito: é trabalhosa e não responde se a ideia funciona.

## Ordem de leitura para entrar em um projeto assim

Os guias, na sequência que faz mais sentido para este tipo de sistema:

1. [Fundamentos de LLM](fundamentos-de-llm.md): prompt, validação, injeção.
2. Esta página.
3. [Agentes e orquestração](agentes.md): etapas, confirmação, transbordo.
4. [Memória em conversas](memoria-em-conversas.md).
5. [RAG](rag.md), com atenção a busca, corte e filtros.
6. [Ranking com rodízio](ranking-com-rodizio.md).
7. [Operação de automações](operacao-de-automacoes.md): varredor, outbox, concorrência.
8. [Avaliação](avaliacao-de-sistemas-com-llm.md) e [Suíte de testes](suite-de-testes-llm.md).

E, no código do projeto:

1. Comece pela **entrada da mensagem** e siga uma compra do início ao fim.
2. Encontre a **tabela de etapas**. Ela é o mapa do sistema.
3. Leia os **prompts**. Eles dizem o que o sistema entende.
4. Procure quatro decisões: onde o prompt fica, como o texto é preparado, qual é o formato de saída e qual é a temperatura de cada agente.
5. Para cada ponto, faça as [cinco perguntas](operacao-de-automacoes.md#cinco-perguntas-sobre-cada-etapa).
6. Rode os testes e **quebre algo de propósito** para ver qual deles percebe.

## Cuidados

- **A conversa perfeita é a parte fácil.** O trabalho está em desistências, respostas fora de hora e falhas.
- **Não comece pela autonomia.** Cada decisão dada ao modelo é uma decisão a mais para testar.
- **Deixe o assistente se identificar como assistente** e ofereça uma pessoa.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) | Artigo | en | Roteamento e fluxos antes de autonomia. |
| [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) | Referência | en | Gravar e enviar sem perder mensagens. |
| [PostgreSQL: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) | Documentação oficial | en | Bloqueio de linhas nas rodadas. |
| [Interrupts no LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts) | Documentação oficial | en | Pausar e retomar um fluxo, como padrão. |

## Veja também

- [Chatbots: Pi Importadora](../../poc/piimportadora/index.md): um chatbot menor, com integração à plataforma de mensagens.
- [Docker Compose](../../tools/docker-compose.md): subir banco relacional e vetorial juntos.
- [Como escolher a solução](escolher-a-solucao.md)
