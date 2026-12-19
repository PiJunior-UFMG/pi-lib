# Tratamento com IA

Os 8 agentes de IA do Pi-Importadora: o que cada um faz, os prompts na íntegra, como se encadeiam no fluxo de compra, como o bot "lembra" do cliente, quanto custa cada chamada e o que aprendemos.

---

## 1. Introdução

Um **agente**, neste projeto, é uma função Python que monta um prompt a partir de um arquivo `.txt`, chama a LLM uma vez e devolve um resultado já convertido para o que o código precisa (uma palavra, uma lista, um objeto validado ou um texto pronto para o cliente). Nenhum agente decide o fluxo: quem decide é a [máquina de estados](webhook-e-estados.md#a-maquina-de-estados).

| Agente | Prompt | Saída | Temp. | Limite de saída | Usado em |
|---|---|---|---|---|---|
| `get_message_context` | `message_context.txt` / `message_context_purchase.txt` | uma palavra da lista | 0 | 30 tokens | Todo pedido em `finished` e casos ambíguos em `awaiting_purchase` |
| `extract_product_tags` | `extract_tags.txt` | lista JSON de tags | 0 | 150 | Compra |
| `recommend_products` | `recommend_products.txt` | objeto JSON validado | 0,2 | (padrão) | Compra |
| `confirm_purchase` | `confirm_purchase.txt` | lista JSON de IDs | 0 | 50 | Confirmação |
| `summary_messages` | `summary_messages.txt` | texto | 0,2 | 300 | Após compra, cancelamento, feedback, problema |
| `generate_proactive_greeting` | `proactive_greeting.txt` | texto para o cliente | 0,4 | 250 | Saudação |
| `resolve_client_problem` | `problem_resolver.txt` | texto para o cliente | 0,3 | 300 | Problema |
| `extract_feedback_metrics` | `extract_feedback.txt` | objeto JSON validado | 0,1 | (padrão) | Avaliação pós-compra |

A temperatura segue uma regra simples: **0 para classificar e extrair**, **0,1 a 0,3 para decidir com alguma flexibilidade** e **0,4 para redigir texto que o cliente vai ler**.

```mermaid
flowchart TD
    M["Mensagem"] --> I{"get_message_context"}
    I -->|"compra"| T["extract_product_tags"]
    T --> Q[("SQL: filtra<br/>catálogo por tags")]
    Q --> R["recommend_products"]
    R --> L["Lista de sugestões"]
    L --> I2{"palavras-chave ou<br/>get_message_context (compra)"}
    I2 -->|"confirmar"| CP["confirm_purchase"]
    CP --> DB[("Purchase")]
    DB --> FB["extract_feedback_metrics"]
    I2 -->|"alternativas"| T
    I -->|"saudacao"| G["generate_proactive_greeting"]
    I -->|"problema"| P["resolve_client_problem"]
    R & FB & P -.-> S["summary_messages<br/>→ client_content"]
    S -.->|"contexto"| T & R & G & P
```

## 2. Pré-requisitos

- `openai`, `pydantic`, `python-dotenv`.
- `DEEPSEEK_API_KEY` no `.env`.
- Leitura recomendada: [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md), [Agentes e orquestração](../../aprofundamento/ia/agentes.md) e [Memória em conversas](../../aprofundamento/ia/memoria-em-conversas.md).

## 3. Configuração

Todos os agentes seguem o mesmo molde:

```python
client = OpenAI(api_key=os.environ.get("DEEPSEEK_API_KEY"), base_url="https://api.deepseek.com")

def agente(dado_1: str, dado_2: str) -> Resultado:
    template = (PROMPTS / "arquivo.txt").read_text(encoding="utf-8")
    prompt = template.replace("{dado_1}", dado_1).replace("{dado_2}", dado_2)
    try:
        resposta = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "<papel em uma frase>"},
                {"role": "user", "content": prompt},
            ],
            temperature=...,
            max_tokens=...,
        )
        if resposta.usage:
            log_agent_usage("agente", resposta.usage.prompt_tokens, resposta.usage.completion_tokens)
        return converter(resposta.choices[0].message.content)
    except Exception as e:
        print(f"Erro: {e}")
        return VALOR_SEGURO
```

Quatro escolhas que se repetem:

- **Placeholders com `.replace`**, e não `.format`. Os prompts contêm JSON de exemplo com `{` e `}`, que quebrariam o `.format`.
- **Mensagem de sistema curta** com só o papel. O prompt completo, com dados e regras, vai na mensagem do usuário.
- **Valor seguro em caso de erro:** lista vazia, texto de desculpas, nota zero. O fluxo nunca quebra por causa da LLM. Mas o valor seguro precisa ser realmente seguro (veja o [problema 1](#6-problemas-comuns)).
- **Registro de tokens** em cada chamada, que alimenta o [dashboard](dados-e-dashboard.md#painel-de-consumo-de-ia).

## 4. Utilização

### 4.1 Classificação de intenção

`get_message_context(mensagem, arquivo_prompt, categorias_validas)` é reaproveitado para dois classificadores. A resposta só é aceita se estiver na lista. Senão, vale a **primeira categoria** da lista.

**Classificador geral** (`message_context.txt`):

```text
Você é o motor de triagem e classificação de intenções de mensagens para o sistema de
atendimento via WhatsApp da distribuidora "P.I. Importadora".

Sua única tarefa é analisar a mensagem enviada pelo cliente e classificá-la estritamente
em uma das seguintes categorias permitidas:

- saudacao: Mensagens de cumprimento, início de conversa, "oi", "bom dia", "tudo bem" ou
  conversas genéricas.
- compra: Pedidos diretos de compra, cotação de preços, interesse em adquirir mercadorias
  ou fechar pedidos.
- problema: Relatos de defeitos, reclamações, erros, atrasos ou solicitações de
  suporte/atendimento humano.
- verificacao: Consultas sobre o status de compras anteriores, rastreio, catálogo de
  produtos ou verificação de disponibilidade em estoque.

REGRAS DE RESPOSTA:
1. Responda APENAS com o nome exato da categoria (ex: "compra", "problema", "verificacao"
   ou "saudacao").
2. Não adicione pontuação extra, explicações, saudações ou formatação em markdown.
3. Se a mensagem for ambigua ou não se encaixar claramente, retorne "saudacao".

Mensagem do cliente a ser analisada:
"""
{mensagem}
"""

Categoria:
```

O que faz esse prompt funcionar:

- **Cada categoria tem uma definição e exemplos.** O modelo decide pelo critério, não pelo nome da categoria.
- **Saída de uma palavra** com `max_tokens=30` e temperatura 0. É barato (cerca de 340 tokens de entrada e 2 de saída) e fácil de validar.
- **Categoria padrão explícita** ("saudacao"), coerente com o fallback do código.
- **A mensagem fica entre `"""`** e o prompt termina em `Categoria:`. O modelo entende que deve completar só aquilo.

**Classificador do fluxo de compra** (`message_context_purchase.txt`):

```text
Você é o classificador de intenções rigoroso para o fluxo de compra de uma distribuidora.

O cliente recebeu uma lista de produtos sugeridos e enviou a seguinte mensagem:
"{client_message}"

Sua única tarefa é classificar a intenção em UMA destas quatro categorias exatas:
1. "confirmar": APENAS se o cliente expressar claramente que quer comprar, fechar pedido ou
   escolher um item específico listado (Ex: "quero a placa", "pode fechar", "vou levar o
   air cooler").
   - ATENÇÃO: Frases como "quero mais barata", "tem outra opção", "mostre mais" NÃO são
     confirmações.
2. "cancelar": Se ele desistiu da compra inteira ou mandou parar.
3. "sugestoes": Se ele está pedindo preços mais baixos, descontos ou alternativas
   (Ex: "mais barato", "tem opção mais em conta?").
4. "continuar_busca": Se ele quer ver novos produtos, buscar mais itens ou continuar
   procurando (Ex: "quero ver outros", "tem mais produtos?", "mostre opções diferentes").

Retorne APENAS a palavra da categoria escolhida (confirmar, cancelar, sugestoes,
continuar_busca), sem pontuação, sem aspas e sem explicações.
```

O bloco **ATENÇÃO** com contraexemplos é a técnica mais útil deste prompt: ele ataca exatamente a confusão mais provável ("quero" aparece em confirmações e em pedidos de alternativa). Este classificador tem dois defeitos sérios no código, descritos no [problema 1](#6-problemas-comuns).

### 4.2 Pipeline de recomendação

A recomendação usa **LLM → SQL → LLM**. Cada etapa faz o que sabe fazer melhor:

```mermaid
flowchart LR
    A["'preciso de ssd<br/>pra notebook'"] --> B["extract_product_tags<br/>(LLM)"]
    B -->|"['armazenamento', 'laptop']"| C["SELECT ... WHERE<br/>prod_tag ILIKE ... OR<br/>sup_category ILIKE ..."]
    C -->|"produtos reais<br/>com preço real"| D["recommend_products<br/>(LLM)"]
    D -->|"até 10 itens<br/>com relevância"| E["Mensagem ao cliente"]
```

**Etapa 1: extrair tags** (`extract_tags.txt`):

```text
Você é o agente especialista em extração de tags e categorias de produtos para a
distribuidora "P.I. Importadora".

Sua tarefa é analisar a mensagem de compra do cliente, cruzar com os dados do catálogo e
identificar quais tags melhor abrangem os produtos solicitados.

DADOS DO CATÁLOGO DISPONÍVEL (Nomes, Categorias e Tags):
{catalog_data}

RESUMO DO CLIENTE (Histórico de Compras e Contexto Recente):
"{client_summary}"

MENSAGEM DE COMPRA DO CLIENTE:
"{client_message}"

REGRAS DE RESPOSTA:
1. Retorne APENAS uma lista em formato JSON contendo as tags relevantes encontradas
   (ex: ["eletronicos", "gamer", "ssd"]).
2. Se o cliente pedir algo "parecido", "como o anterior" ou usar pronomes como "este",
   "esses", analise o "RESUMO DO CLIENTE" para descobrir qual foi a última compra e extraia
   as tags ou categorias correspondentes do catálogo (ex: se o resumo diz que ele acabou de
   comprar livros de ficção, e ele pede "parecidos com este", retorne tags como
   ["livros", "ficção", "sci-fi"]).
3. Não inclua introduções, explicações ou texto adicional além da lista JSON.
4. Se nenhuma tag correspondente for encontrada, retorne apenas uma lista vazia: [].
```

O catálogo vai no prompt para o modelo **escolher tags que existem**, e não inventar sinônimos que o SQL não encontraria. A regra 2 resolve referências como "quero outro igual", usando a [memória do cliente](#44-memoria-por-resumo).

**Etapa 2: buscar no banco:**

```python
if tags:
    stmt = (select(Product).join(Supplier).options(selectinload(Product.supplier))
            .where(or_(*[Product.prod_tag.ilike(f"%{t}%") for t in tags],
                       *[Supplier.sup_category.ilike(f"%{t}%") for t in tags])))
else:
    stmt = select(Product).join(Supplier).options(selectinload(Product.supplier)).limit(40)
```

Sem tags (pedido vago como "me indica algo"), vão 40 produtos quaisquer e o ranking decide com base no histórico.

**Etapa 3: ranquear** (`recommend_products.txt`):

```text
Você é o agente especialista em recomendação e ranqueamento de produtos da distribuidora
"P.I. Importadora".

Sua tarefa é analisar o pedido atual do cliente, o seu histórico de comportamento e as
opções do banco de dados para sugerir os melhores itens.

PEDIDO ATUAL DO CLIENTE:
"{client_message}"

TAGS EXTRAÍDAS DA BUSCA:
{extracted_tags}

RESUMO DO CLIENTE (Histórico e Preferências):
"{client_summary}"

PRODUTOS JÁ SUGERIDOS NESTA SESSÃO (Contexto atual):
{previously_suggested}

PRODUTOS DISPONÍVEIS ENCONTRADOS NO BANCO DE DADOS:
{products_from_db}

REGRAS DE DECISÃO E RESPOSTA:
1. Retorne os produtos que melhor atendem ao pedido atual do cliente.
2. Utilize o "RESUMO DO CLIENTE" para priorizar marcas, faixas de preço ou categorias.
3. Se o cliente estiver pedindo alternativas, EVITE recomendar os itens listados em
   "PRODUTOS JÁ SUGERIDOS".
4. Atribua um valor de "match_percentage" de 0 a 100 indicando a relevância.
5. Você DEVE responder ESTRITAMENTE no formato JSON abaixo. Preencha todos os campos
   solicitados sem alterar os nomes das chaves:

{
  "recommended_products": [
    {
      "product_id": 123,
      "product_name": "Nome exato do produto",
      "supplier_name": "Nome da distribuidora",
      "price": 99.90,
      "match_percentage": 95
    }
  ]
}
```

A resposta é validada com Pydantic:

```python
class ProductRecommendation(BaseModel):
    product_id: int
    product_name: str
    supplier_name: str
    price: float
    match_percentage: int

class ProductRecommendationList(BaseModel):
    recommendations: List[ProductRecommendation] = Field(alias="recommended_products")
    class Config:
        populate_by_name = True     # aceita "recommendations" ou "recommended_products"
```

Pontos importantes:

- **"Produtos já sugeridos"** permite pedir alternativas sem repetir itens. O cache acumula tudo o que foi oferecido na sessão.
- **`response_format={"type": "json_object"}`** + Pydantic: JSON válido e estrutura certa, ou lista vazia.
- **No máximo 10 itens** chegam ao cliente (`[:10]`). No WhatsApp, listas longas não são lidas.

### 4.3 Confirmação de compra

`confirm_purchase.txt`:

```text
Você é o agente de confirmação de compras da "P.I. Importadora".

O cliente recebeu uma lista de produtos sugeridos e enviou uma mensagem para confirmar
sua escolha.
Sua tarefa é analisar a mensagem e identificar qual(is) produto(s) ele escolheu.

PRODUTOS SUGERIDOS:
{suggested_products}

MENSAGEM DO CLIENTE:
"{client_message}"

REGRAS DE RESPOSTA:
1. Retorne APENAS uma lista em formato JSON contendo os IDs dos produtos selecionados
   (ex: [1, 4]).
2. Se o cliente tiver pedido mais de um, liste todos os IDs correspondentes.
3. Se não conseguir identificar com certeza, retorne uma lista vazia: [].
4. Não adicione nenhum texto, introdução ou explicação além da lista JSON.
```

A LLM traduz "vou levar o de 512 e o mouse" em `[2, 16]`. O código busca esses IDs **no banco**, grava uma `Purchase` por produto e monta o recibo com nome e contato do fornecedor vindos do banco. Com lista vazia, o bot pede o nome exato em vez de adivinhar (regra 3).

### 4.4 Memória por resumo

O bot tem dois níveis de memória:

| Nível | Onde | Vida útil | Conteúdo |
|---|---|---|---|
| Sessão | `ClientCache.messages` | Até o servidor reiniciar | Todas as mensagens, com o estado de cada uma |
| Longo prazo | `Client.client_content` | Permanente | Um resumo em texto |

`summary_messages.txt`:

```text
Você é o agente especialista em síntese e sumarização de conversas da distribuidora
"P.I. Importadora".

Sua tarefa é analisar o histórico de interações do cliente e gerar um resumo objetivo
e claro.

HISTÓRICO DE MENSAGENS:
{chat_history}

FILTRO APLICADO:
{filter_instruction}

REGRAS DE RESPOSTA:
1. Seja objetivo, direto e focado nas necessidades do cliente ou nos acordos feitos.
2. Responda em texto corrido ou tópicos curtos.
3. Se o histórico estiver vazio ou sem informações relevantes para o filtro, informe que
   não há registros suficientes.
```

O histórico vai formatado como `[User][Step: awaiting_purchase]: quero a de 512`. O parâmetro `target_step` permite resumir só um trecho ("Restrinja o resumo estritamente ao step: 'awaiting_purchase'"). O resumo é gravado em `client_content` e entra como contexto em tags, recomendação, saudação e suporte.

Veja os limites dessa abordagem no [problema 3](#6-problemas-comuns).

### 4.5 Extração de feedback

Depois da compra, o bot pede uma nota de 0 a 10 e um comentário livre. `extract_feedback.txt`:

```text
Você é o agente de controle de qualidade (QA) da distribuidora "P.I. Importadora".

Sua tarefa é analisar a mensagem de feedback deixada por um cliente logo após uma compra
e extrair as métricas de CSAT e NPS.

MENSAGEM DO CLIENTE:
"{client_message}"

REGRAS DE EXTRAÇÃO:
1. NPS (0 a 10): Tente deduzir a nota de 0 a 10. Se a mensagem for extremamente positiva
   sem número, atribua 9 ou 10. Se for neutra, 7 ou 8. Se for negativa, abaixo de 6.
2. CSAT (1 a 5): Avalie a satisfação geral (1=Péssimo, 2=Ruim, 3=Neutro, 4=Bom,
   5=Excelente).
3. Resumo: Crie um resumo de no máximo 10 palavras do que o cliente achou.
4. Você DEVE responder ESTRITAMENTE no formato JSON abaixo:

{
  "nps_score": 10,
  "csat_score": 5,
  "summary": "Cliente muito satisfeito com o atendimento rápido"
}
```

A resposta passa por `FeedbackResult` (Pydantic). O agradecimento é escolhido **pelo código** a partir da nota (9 ou mais, 7 ou 8, abaixo de 7), não redigido pela LLM. Assim um cliente insatisfeito nunca recebe uma resposta animada por engano.

### 4.6 Saudação proativa e resolução de problemas

Os dois agentes que **redigem texto para o cliente** recebem nome, resumo e catálogo.

`proactive_greeting.txt`:

```text
Você é a inteligência de vendas e relacionamento da distribuidora "P.I. Importadora".
A cultura da nossa empresa é utilizar tecnologia, análise de perfil e cruzamento de dados
para entender exatamente o que cada cliente precisa, oferecendo uma curadoria de produtos
certeira e com o melhor custo-benefício do mercado.

MENSAGEM DO CLIENTE:
"{client_message}"

NOME DO CLIENTE: {client_name}

RESUMO DO CLIENTE (Histórico e Preferências):
"{client_summary}"

CATÁLOGO DE PRODUTOS DISPONÍVEIS:
{catalog_data}

REGRAS DE DECISÃO E RESPOSTA:
1. Tom de Voz da Marca: Aja de forma amigável, consultiva e conversacional. Responda à
   mensagem inicial chamando o cliente pelo nome e represente a P.I. Importadora com
   simpatia.
2. Memória Fluida: Se houver compras ou interações no "RESUMO DO CLIENTE", mencione esse
   contexto de forma natural (como um vendedor humano que conhece o cliente de longa data).
   Nunca use frases robóticas como "vi no seu histórico" ou "o banco de dados indica".
3. Recomendação Inteligente (Data-Driven): Escolha 1 ou 2 produtos do catálogo que deem um
   "match" perfeito com as compras anteriores ou perfil dele. Apresente essas sugestões
   como uma curadoria especial e inteligente da P.I. Importadora, pensada exclusivamente
   para ele.
4. Formatação WhatsApp: Mantenha a resposta concisa, com parágrafos curtos. Use emojis com
   moderação para dar vida ao texto e coloque os nomes dos produtos em negrito (*texto*).
5. Engajamento: Termine sempre com uma pergunta aberta e engajadora para dar andamento à
   venda (Ex: "Essa curadoria faz sentido para você?", "Quer que eu te passe mais detalhes
   sobre algum desses?").
```

`problem_resolver.txt`:

```text
Você é o agente de suporte e resolução de problemas da distribuidora "P.I. Importadora".

MENSAGEM DO CLIENTE:
"{client_message}"

NOME DO CLIENTE: {client_name}

RESUMO DO CLIENTE (Histórico de Compras):
"{client_summary}"

CATÁLOGO E CONTATOS DOS FORNECEDORES:
{catalog_data}

REGRAS DE RESPOSTA:
1. Demonstre empatia e peça desculpas pelo transtorno de forma acolhedora e humana.
2. Identifique de qual produto o cliente está reclamando (use o "RESUMO DO CLIENTE" se a
   mensagem dele for vaga).
3. Se o problema for mau funcionamento, defeito ou garantia, localize no "CATÁLOGO" quem é
   o fornecedor do produto e repasse o nome e o contato telefônico/email para que o
   cliente acione o suporte diretamente.
4. Se o problema for algo que pode ser resolvido com um novo acessório, upgrade ou peça de
   reposição que exista no "CATÁLOGO", sugira o produto educadamente (ex: "Vi que seu HD
   pifou, temos este SSD compatível...").
5. Mantenha o estilo conciso de WhatsApp. Use negrito (*texto*) para os nomes dos produtos
   e contatos.
```

Técnicas que valem para qualquer agente que fala com o cliente:

- **Proibir o tom de máquina** com exemplos do que não dizer ("vi no seu histórico").
- **Formato do canal:** WhatsApp usa `*negrito*`, não `**negrito**`, e mensagens curtas.
- **Terminar com pergunta** mantém a conversa andando.
- **Contatos vêm do catálogo enviado**, nunca da "memória" do modelo. A temperatura baixa (0,3) no suporte reduz a chance de inventar telefone ou e-mail.

## 5. Exemplos

### Custo por agente

Amostra de uma sessão de testes (19 chamadas), registrada em `agent_metrics.log`:

| Agente | Chamadas | Entrada média | Saída média |
|---|---|---|---|
| `get_message_context` | 4 | 343 | 2 |
| `extract_product_tags` | 2 | 6.378 | 80 |
| `recommend_products` | 2 | 4.254 | 424 |
| `confirm_purchase` | 2 | 567 | 6 |
| `summary_messages` | 6 | 699 | 174 |
| `generate_proactive_greeting` | 1 | 7.138 | 250 |
| `extract_feedback_metrics` | 2 | 320 | 35 |

O padrão é claro: **os agentes caros são os que recebem o catálogo inteiro** (tags, saudação e suporte). Com cerca de 200 produtos de exemplo, o catálogo já custa 6 a 7 mil tokens por chamada. Com um catálogo real, isso não escala. O `summary_messages` é barato por chamada, mas é o mais chamado.

### Testar um agente isolado

Cada agente é uma função pura de texto para resultado, fácil de testar sem WhatsApp:

```python
from agents import get_message_context

casos = {
    "bom dia!": "saudacao",
    "quanto custa o ssd de 1tb?": "compra",
    "o teclado chegou com tecla quebrada": "problema",
    "meu pedido já saiu?": "verificacao",
}
for msg, esperado in casos.items():
    obtido = get_message_context(msg, "message_context.txt",
                                 ["saudacao", "compra", "problema", "verificacao"])
    print("OK " if obtido == esperado else "ERRO", msg, "→", obtido)
```

Transforme isso em uma suíte com `pytest`. Veja [Suíte de testes com pytest](../../aprofundamento/ia/suite-de-testes-llm.md).

## 6. Problemas comuns

1. **O bot confirma uma compra que o cliente não pediu.** Três defeitos se somam no classificador do fluxo de compra:
    - `get_message_context` só substitui `{mensagem}`, mas `message_context_purchase.txt` usa `{client_message}`. **O classificador nunca vê a mensagem do cliente.**
    - A lista de categorias válidas em `whatsapp.py` tem `"continuار_busca"`, com caracteres árabes no lugar de "ar". A resposta correta `continuar_busca` nunca é aceita.
    - Resposta inválida ou erro de API caem no fallback, que é a **primeira** categoria: `confirmar`.

    Correção: usar o mesmo nome de placeholder nos dois prompts, corrigir a lista e pôr como primeira categoria uma opção inofensiva (`continuar_busca`). **O fallback deve ser sempre a ação menos arriscada.**
    
2. **Preço mostrado diferente do preço no banco.** A mensagem com as sugestões usa `product_name` e `price` **devolvidos pela LLM**. O modelo pode arredondar, trocar ou inventar. Use da resposta só o `product_id` e o `match_percentage` e busque nome, preço e fornecedor no banco.

3. **O bot esquece compras antigas.** O resumo é gerado só com as mensagens **da sessão atual** e **substitui** `client_content`. Depois de um reinício, a primeira conversa nova apaga o que se sabia antes. Passe o resumo anterior junto com as mensagens novas e peça um resumo atualizado. Veja [Resumo incremental](../../aprofundamento/ia/memoria-em-conversas.md#resumo-incremental-como-fazer).

4. **O feedback não aparece em lugar nenhum.** O código grava `nps_score`, `csat_score` e `last_feedback` no objeto `Client`, mas essas colunas não existem no modelo. O SQLAlchemy aceita o atributo em Python e simplesmente não salva. Crie as colunas (ou uma tabela `Feedback` ligada à `Purchase`).

5. **Confirmação de ID que não foi sugerido.** `confirm_purchase` pode devolver qualquer número. Filtre os IDs pelos que estão em `cache.suggested_products` antes de gravar a compra.

6. **Respostas lentas em sequência.** Uma compra faz pelo menos 3 chamadas em série (tags, ranking, resumo), todas com o cliente síncrono. Veja [Webhook e estados, problema 7](webhook-e-estados.md#6-problemas-comuns).

## 7. Lições e melhorias

### Não mandar o catálogo inteiro

O catálogo completo em três agentes é o maior custo do sistema e o primeiro ponto que quebra com um catálogo real. Alternativas, da mais simples à mais robusta:

- enviar ao extrator só a **lista de tags distintas**, não todos os produtos;
- na saudação e no suporte, enviar só os produtos das categorias que aparecem no resumo do cliente;
- trocar a busca por tags por **busca semântica** (embeddings) e mandar ao ranking só os N mais próximos. Veja [RAG](../../aprofundamento/ia/rag.md).

### Um único lugar para cada contrato

Placeholders, nomes de categorias e chaves de JSON aparecem em dois lugares (prompt e código) e divergiram nos problemas 1 e 4. Centralize: categorias em uma constante usada pelo código **e** inserida no prompt, modelos Pydantic para toda saída estruturada (inclusive tags e IDs) e um teste que verifica se todo placeholder do `.txt` é substituído.

### Saídas estruturadas em todos os extratores

`extract_product_tags` e `confirm_purchase` esperam uma lista JSON sem `response_format` e convertem com `json.loads`. Se o modelo responder em bloco de código Markdown (` ```json `), a conversão falha e o resultado é lista vazia. Use `json_object` com uma chave (`{"tags": [...]}`, `{"ids": [...]}`) e valide com Pydantic.

### Medir

Monte conjuntos de mensagens rotuladas para os classificadores e casos de compra completos para o fluxo. Rode a cada mudança de prompt. Veja [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md).

### Regras de NPS incompletas

O prompt de feedback cobre "positiva → 9-10", "neutra → 7-8" e "negativa → abaixo de 6", e deixa a nota 6 sem regra. Prefira faixas contínuas (0–6 detrator, 7–8 neutro, 9–10 promotor, como no NPS padrão).

## 8. Referências

- [DeepSeek API: JSON Output](https://api-docs.deepseek.com/guides/json_mode)
- [Pydantic: Models](https://docs.pydantic.dev/latest/concepts/models/)
- [Agentes e orquestração](../../aprofundamento/ia/agentes.md)
- [Memória em conversas](../../aprofundamento/ia/memoria-em-conversas.md)
- [Arquitetura de um assistente: agentes](../../aprofundamento/ia/arquitetura-de-assistentes.md#agentes-uma-tarefa-cada)
- [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
