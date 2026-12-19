# Chatbot: Pi-Importadora

Projeto conceito de um **assistente de vendas B2B no WhatsApp**. O cliente conversa em linguagem natural, e o sistema identifica a intenção, recomenda produtos do catálogo com base no pedido e no histórico, registra a compra, coleta uma avaliação e atende reclamações.

Esta página dá a visão geral. Cada parte do sistema tem um guia próprio.

!!! note "Sobre os dados"
    "Pi-Importadora" é uma distribuidora fictícia. Fornecedores, produtos e clientes de exemplo são inventados. O projeto serve de modelo para qualquer **atendimento conversacional com LLM ligado a um banco de dados**.

---

## 1. Introdução

### O problema

Distribuidoras atendem lojistas pelo WhatsApp. O vendedor recebe pedidos vagos ("preciso de SSD pra montar uns notebooks", "manda aquele colar parecido com o da última vez"), procura no catálogo, monta uma cotação, confirma o pedido e depois resolve reclamações. Tudo à mão e dependendo da memória dele sobre cada cliente.

O Pi-Importadora testa se uma LLM consegue fazer esse papel de ponta a ponta, com dados reais de catálogo e de histórico, sem inventar produtos ou preços.

### Funcionalidades

| Funcionalidade | Como funciona | Guia |
|---|---|---|
| Cadastro na primeira mensagem | Pede o nome e cria o cliente no banco | [Webhook e estados](webhook-e-estados.md) |
| Classificação de intenção | LLM classifica em saudação, compra, problema ou verificação | [IA](tratamento-com-ia.md#41-classificacao-de-intencao) |
| Recomendação de produtos | LLM extrai tags → SQL filtra o catálogo → LLM ranqueia | [IA](tratamento-com-ia.md#42-pipeline-de-recomendacao) |
| Confirmação de compra | LLM identifica quais itens sugeridos o cliente escolheu | [IA](tratamento-com-ia.md#43-confirmacao-de-compra) |
| Avaliação pós-compra | LLM converte texto livre em NPS e CSAT | [IA](tratamento-com-ia.md#45-extracao-de-feedback) |
| Saudação proativa | Responde ao "oi" já sugerindo produtos com base no histórico | [IA](tratamento-com-ia.md#46-saudacao-proativa-e-resolucao-de-problemas) |
| Resolução de problemas | Identifica o produto e passa o contato do fornecedor ou sugere reposição | [IA](tratamento-com-ia.md#46-saudacao-proativa-e-resolucao-de-problemas) |
| Memória do cliente | Resumo da conversa gravado no cadastro do cliente | [IA](tratamento-com-ia.md#44-memoria-por-resumo) |
| Painel administrativo | Catálogo, clientes, compras e consumo de tokens por agente | [Dados e dashboard](dados-e-dashboard.md) |

### Arquitetura

```mermaid
flowchart TD
    C((Cliente)) -->|"1. mensagem"| T["Twilio<br/>(WhatsApp)"]
    T -->|"2. POST /whatsapp"| W["Webhook<br/>whatsapp.py"]
    W -->|"3. lê/grava estado"| K[("user_cache<br/>(memória)")]
    W -->|"4a. resposta imediata<br/>(TwiML)"| T
    W -->|"4b. tarefa em segundo plano"| O["manage_agent<br/>(orquestrador)"]
    O --> A["agents.py<br/>8 agentes de IA"]
    A -.->|"lê"| P["prompts/*.txt"]
    A --> L["LLM"]
    O <-->|"catálogo, clientes,<br/>compras"| DB[("SQLite<br/>(SQLAlchemy async)")]
    O -->|"5. resposta final<br/>(API REST)"| T
    T -->|"6. entrega"| C
    A -.->|"tokens"| M["agent_metrics.log"]
    D["Dashboard<br/>/dashboard"] <--> DB
    D -.->|"lê"| M
```

A ideia central é **separar o que é rápido do que é lento**. O Twilio espera a resposta do webhook por poucos segundos. Por isso o webhook responde na hora com uma mensagem curta ("⏳ Vou buscar os produtos...") e entrega o trabalho pesado (várias chamadas à LLM e consultas ao banco) a uma tarefa em segundo plano, que envia a resposta final depois pela API REST.

### Decisões de projeto

| Decisão | Motivo |
|---|---|
| **Máquina de estados no código, LLM só nas decisões de linguagem** | O fluxo (cadastro → compra → confirmação → avaliação) é previsível e auditável. A LLM só interpreta texto e redige respostas. |
| **Um agente por tarefa, cada um com seu prompt** | Prompts curtos e focados erram menos e podem ser ajustados sem afetar o resto. |
| **Prompts em arquivos `.txt`** | Mudar o tom ou o nicho do bot não exige mexer em Python. |
| **Recomendação híbrida (LLM → SQL → LLM)** | O banco garante que só produtos reais e com preço real sejam oferecidos. A LLM entende o pedido e ordena por relevância. |
| **Resumo como memória de longo prazo** | Guardar um texto curto por cliente é mais barato do que reenviar todo o histórico a cada mensagem. |
| **Cache em memória** | Simplicidade para a prova de conceito. O custo está em [Webhook e estados](webhook-e-estados.md#6-problemas-comuns). |
| **Herança `User` → `Client` / `Seller`** | Clientes e vendedores compartilham nome e número, mas têm dados próprios. |

## 2. Pré-requisitos

- Python 3.10+.
- Conta Twilio com o **Sandbox do WhatsApp** ativo.
- Chave de API de uma LLM compatível com o SDK da OpenAI (o projeto usou DeepSeek, modelo `deepseek-chat`).
- [ngrok](https://ngrok.com/docs) ou similar, para expor o servidor local ao Twilio.
- Leitura recomendada: [Arquitetura de um assistente](../../aprofundamento/ia/arquitetura-de-assistentes.md) e [Agentes e orquestração](../../aprofundamento/ia/agentes.md).

## 3. Configuração

```text
pi-importadora/
├── main.py              # cria o app, registra rotas, CLI (--create-db, --run-server)
├── whatsapp.py          # webhook, máquina de estados, cache, orquestrador
├── agents.py            # 8 funções de IA
├── prompts/             # 9 templates de prompt
├── schemas.py           # Pydantic: cache, mensagens, recomendações, feedback
├── models.py            # SQLAlchemy: Supplier, Product, User/Client/Seller, Purchase
├── database.py          # engine e sessão assíncronas
├── dashboard.py         # painel administrativo
├── logger.py            # registro de tokens por agente
├── templates/dashboard.html
├── static/style.css
├── pop_db.sql           # dados de exemplo
└── requirements.txt
```

1. Instale as dependências:

    ```bash
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    ```

2. Crie o `.env`:

    ```ini
    DEEPSEEK_API_KEY=<sua-chave>
    TWILIO_ACCOUNT_SID=<sid>
    TWILIO_AUTH_TOKEN=<token>
    TWILIO_NUMBER=whatsapp:+14155238886   # número do sandbox
    ```

3. Crie as tabelas e carregue os dados de exemplo:

    ```bash
    python main.py --create-db
    sqlite3 test.db < pop_db.sql
    ```

4. Suba o servidor e exponha a porta:

    ```bash
    python main.py --run-server     # http://0.0.0.0:8000
    ngrok http 8000                 # em outro terminal
    ```

5. No console do Twilio, em **Sandbox settings → When a message comes in**, informe `https://<seu-subdominio>.ngrok-free.app/whatsapp` com método `POST`.

## 4. Utilização

Envie uma mensagem para o número do sandbox. Uma conversa típica:

```text
Cliente: oi
Bot:     Olá! Sou o assistente virtual da distribuidora. Para começarmos, qual é o seu nome?
Cliente: ana
Bot:     Prazer, Ana! Seu cadastro foi feito. ✅ Como posso ajudar?
Cliente: preciso de um ssd pra notebook
Bot:     ⏳ Entendi que deseja fazer um pedido. Vou buscar os produtos disponíveis...
Bot:     🛒 Encontrei estas novas opções para o seu pedido:
         • *SSD M.2 NVMe 512GB Gen3* (Distribuidora de Eletrônicos)
           Preço: R$ 289.90 — Relevância: 95%
         • *SSD M.2 NVMe 256GB Gen3* (Distribuidora de Eletrônicos)
           Preço: R$ 189.90 — Relevância: 90%
         Deseja confirmar algum item, ver outras opções ou cancelar?
Cliente: vou levar o de 512
Bot:     ✅ Compra confirmada com sucesso! Seus pedidos:
         📦 *SSD M.2 NVMe 512GB Gen3*
         🏢 Distribuidora: ... (Contato: ..., Email: ...)
         Para me ajudar a melhorar, como você avalia sua experiência hoje de 0 a 10?
Cliente: 10, muito rápido
Bot:     Que notícia maravilhosa! 😍 Muito obrigado pela confiança de sempre.
```

O painel fica em `http://127.0.0.1:8000/dashboard`.

### Guias

| Guia | Assunto |
|---|---|
| [Webhook e estados](webhook-e-estados.md) | Twilio, resposta imediata vs. em segundo plano, máquina de estados, cache, comandos de teste |
| [Tratamento com IA](tratamento-com-ia.md) | Os 8 agentes, todos os prompts, pipeline de recomendação, memória, custo e lições |
| [Dados e dashboard](dados-e-dashboard.md) | Modelo de dados, herança polimórfica, dados de exemplo, painel administrativo |

## 5. Exemplos

### Como reutilizar

A estrutura **webhook → estados → agentes → banco** serve para outros atendimentos:

- **Agendamento de serviços:** troque `Supplier`/`Product` por `Profissional`/`Horário` e o agente de recomendação por um de disponibilidade.
- **Suporte técnico:** reescreva `message_context.txt` com intenções de suporte e use `problem_resolver.txt` como fluxo principal.
- **Outro canal:** só `answer_message` e `send_message` conhecem o Twilio. Trocar para Telegram ou para a API oficial do WhatsApp mexe só nessas duas funções e no formato do webhook.

Antes de levar a produção, resolva os itens de [lições e melhorias](tratamento-com-ia.md#7-licoes-e-melhorias) e os [problemas de estado](webhook-e-estados.md#6-problemas-comuns).

## 6. Problemas comuns

| Problema | Causa provável | Guia |
|---|---|---|
| O bot não responde | Webhook com URL errada ou ngrok reiniciado com outro endereço | [Webhook](webhook-e-estados.md#6-problemas-comuns) |
| A resposta chega só a primeira parte | A tarefa em segundo plano falhou | [Webhook](webhook-e-estados.md#6-problemas-comuns) |
| O bot "esquece" a conversa | Servidor reiniciado: o cache é só em memória | [Webhook](webhook-e-estados.md#6-problemas-comuns) |
| O bot confirma compra quando o cliente pediu outra coisa | Classificador do fluxo de compra com defeito | [IA](tratamento-com-ia.md#6-problemas-comuns) |
| Erro ao cadastrar fornecedor ou produto no painel | Campos obrigatórios e nome de coluna errado | [Dashboard](dados-e-dashboard.md#6-problemas-comuns) |

## 7. Referências

- Repositório interno do Pi-Importadora (privado). Solicite acesso à Diretoria de Projetos/TI.
- [Twilio: WhatsApp Sandbox](https://www.twilio.com/docs/whatsapp/sandbox)
- [FastAPI: Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/)
- [Arquitetura de um assistente](../../aprofundamento/ia/arquitetura-de-assistentes.md)
- [Agentes e orquestração](../../aprofundamento/ia/agentes.md)
- [Memória em conversas](../../aprofundamento/ia/memoria-em-conversas.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
