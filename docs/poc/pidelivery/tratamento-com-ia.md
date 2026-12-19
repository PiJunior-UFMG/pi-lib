# Tratamento de Dados com IA

Etapa final do Pi-Delivery: uma LLM lê o nome e a descrição de cada prato, decide se ele está no escopo do estudo (marmita ou comida caseira brasileira) e o decompõe em componentes e grupos alimentares padronizados.

Esta página documenta a pipeline completa (prompts, chamada, pós-processamento, checkpoint e custo) e o que aprendemos com ela.

---

## 1. Introdução

### O problema

Lojistas descrevem pratos em texto livre e sem padrão:

> *"Marmitex G - bife acebolado, arroz, feijão tropeiro, fritas e salada de alface e tomate. Acompanha farofa."*

O estudo precisava de cada prato em **colunas comparáveis**: qual é a proteína, se é frita ou grelhada, se o arroz é simples ou composto, se há salada, e assim por diante. Regras fixas (regex, listas de palavras) não dão conta da variedade da escrita. Uma LLM com um guia de definições dá.

### Visão geral da pipeline

```mermaid
flowchart TD
    A[("pratos.csv<br/>(saída do ETL)")] --> B["Lê linha a linha"]
    B --> C{"(loja, prato) já<br/>processado?"}
    C -->|"sim"| B
    C -->|"não"| D["Monta prompt do usuário<br/>loja + prato + descrição"]
    G["alimentos_definicoes.txt"] --> S["Prompt de sistema<br/>regras + esquema + guia"]
    S --> E
    D --> E["Chamada à LLM<br/>json_object, temperatura 0"]
    E --> F["JSON de resposta"]
    F --> H["Sanitiza e achata"]
    H --> I["Linha de extração<br/>(15 colunas)"]
    H --> J["Linha de classificação<br/>(4 + 47 marcadores X)"]
    E -.-> R["Rastreador de tokens<br/>e tempo"]
    I & J --> K{"500 linhas<br/>no lote?"}
    K -->|"sim"| L[("Grava checkpoint<br/>nos dois CSVs")]
    K -->|"não"| B
    L --> B
    R --> M[("relatorio_custos.txt")]
```

### Decisões de projeto

| Decisão | Motivo |
|---|---|
| **Um prato por chamada** | Isola erros: uma resposta ruim afeta um prato só. Simplifica a retomada. |
| **Duas tarefas no mesmo prompt** (escopo + decomposição) | Uma chamada por prato em vez de duas. O modelo já leu o prato para decidir o escopo. |
| **Saída em JSON obrigatório** (`response_format`) | O código lê campos, não texto. Sem JSON válido, nada é gravado. |
| **Temperatura 0** | A mesma entrada deve dar a mesma classificação. Variação aqui seria ruído no estudo. |
| **Guia de domínio em arquivo separado** | As definições podem ser revisadas por quem entende do domínio, sem mexer em código. |
| **Duas tabelas de saída** | Uma legível (texto por componente) e outra analítica (matriz de X), cada uma para um público. |

## 2. Pré-requisitos

- `pip install openai` (o SDK da OpenAI funciona com qualquer provedor compatível; o projeto usou DeepSeek, modelo `deepseek-chat`).
- Chave da API em variável de ambiente.
- `pratos.csv` gerado pelo [ETL](etl.md).
- `alimentos_definicoes.txt` na pasta de execução.
- Leitura recomendada: [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md) e [Extração e pipelines](../../aprofundamento/ia/extracao-e-pipelines.md).

## 3. Configuração

```python
import os
from openai import OpenAI

cliente = OpenAI(
    api_key=os.environ["LLM_API_KEY"],      # nunca escreva a chave no código
    base_url="https://api.deepseek.com",    # troque para usar outro provedor compatível
)
MODELO = "deepseek-chat"
ARQUIVO_DEFINICOES = "alimentos_definicoes.txt"
TAMANHO_LOTE_CHECKPOINT = 500
```

### O guia de domínio

`alimentos_definicoes.txt` é um texto de cerca de 11 mil caracteres. Ele organiza os alimentos em 7 grupos, e cada categoria tem **definição** e **exemplos**:

```text
GRUPOS DOS ALIMENTOS

1. SALADAS
Salada simples
Definição: Saladas que possuem apenas uma hortaliça (verdura crua ou cozida ou legume cru ou cozido) em sua preparação.
Exemplos: Salada de alface, salada de couve, salada de pepino ou salada de cenoura ralada.

2. PRATO PRINCIPAL
Carne magra
Definição: São cortes de carne que possuem uma menor quantidade de gordura. Menos de 50% do valor calórico total é proveniente da gordura.
Exemplos: Peito de frango, lagarto, filé mignon, coxão duro ou chã de fora, lombo suíno, tilápia, merluza.

5. ACOMPANHAMENTO
Arroz branco composto
Definição: Preparação culinária feita a partir do arroz polido cozido em água e acrescido de ingredientes complementares, como legumes, carnes ou molhos.
Exemplos: Arroz carreteiro, arroz à grega, arroz com gergelim, arroz com lentilha, arroz com cenoura, arroz com brócolis.
...
```

| Grupo | Categorias |
|---|---|
| 1. Saladas | simples, mista |
| 2. Prato principal | carne vermelha, branca, magra, gordurosa |
| 3. Prato principal vegetariano | ovo, base de leguminosas, base de legumes |
| 4. Guarnição | hortaliça, tubérculo, farináceo, massa |
| 5. Acompanhamento | arroz branco/integral simples e composto, outro cereal, feijão simples e composto, outra leguminosa |
| 6. Sobremesa | fruta, doce de fruta, sobremesa elaborada |
| 7. Bebidas | 13 tipos, de água aromatizada a bebida láctea |

**Definição + exemplos** é o formato que mais ajuda o modelo nos casos de fronteira. "Carne magra" sozinha é ambígua. Com o critério (menos de 50% das calorias vindas de gordura) e exemplos concretos, a classificação fica consistente.

## 4. Utilização

```bash
# Teste com poucos pratos antes de rodar tudo
python scripts/processador_ia.py -i pratos.csv -l 20

# Execução completa
python scripts/processador_ia.py -i pratos.csv \
    -oo pratos_processados.csv \
    -oc pratos_classificados.csv
```

| Parâmetro | Padrão | Uso |
|---|---|---|
| `-i`, `--input` | (obrigatório) | CSV de pratos do ETL |
| `-oo`, `--output-original` | `pratos_processados.csv` | Tabela de extração textual |
| `-oc`, `--output-classificacao` | `pratos_classificados.csv` | Matriz de marcadores |
| `-l`, `--limit` | sem limite | Quantos pratos **novos** processar nesta execução |

Rodar de novo com os mesmos arquivos de saída **continua de onde parou**. Veja a [seção 5](#5-robustez).

### 4.1 O prompt de sistema

O prompt de sistema é igual para todos os pratos. Ele tem cinco blocos:

```mermaid
flowchart LR
    A["Persona"] --> B["Etapa 1<br/>validação de escopo"]
    B --> C["Critérios de<br/>aceite e rejeição"]
    C --> D["Esquema JSON<br/>literal"]
    D --> E["GUIA:<br/>definições"]
```

Prompt completo:

```text
Você é um Arquiteto de Dados e Nutricionista Clínico Sênior focado em precisão absoluta.
Sua missão possui duas etapas para cada item recebido:

ETAPA 1 (VALIDAÇÃO DE ESCOPO - MARMITA E COMIDA BRASILEIRA):
Analise o "Nome do Prato" e a "Descrição Original". Determine se o item atende
rigorosamente a estes critérios:
1. Ser um **alimento ou refeição consumível** (excluindo utensílios, taxas,
   embalagens ou itens não comestíveis).
2. Enquadrar-se no conceito de **Marmita, Prato Feito (PF), Comida Caseira ou Prato
   da Culinária Brasileira Tradicional**, avaliando os ingredientes e a tipicidade da
   preparação, e não apenas o formato de montagem do prato.

Critérios de Aceitação:
- **Marmitas e Pratos Comerciais/Caseiros:** Preparações culinárias voltadas para a
  alimentação diária e substancial (almoço/janta), compostas por ingredientes típicos
  da culinária caseira brasileira.
- **Comida Brasileira em Geral:** Pratos que levem ingredientes e receitas tradicionais
  da cultura nacional (ex: feijoada, escondidinho, galinhada, moqueca, baião de dois,
  sopas e caldos).

O que **DEVE SER REJEITADO** (defina "eh_alimento": false):
- Fast-foods de redes específicas ou culinárias estrangeiras que não pertençam ao
  escopo brasileiro/caseiro (ex: hambúrgueres de lanchonete, pizzas, esfihas, sushi).

Retorne EXATAMENTE um JSON válido com esta estrutura:
{
    "eh_alimento": true,
    "extracao_texto": {
        "prato_principal": "", "prato_vegetariano_principal": "", "guarnicao": "",
        "salada": "", "acompanhamento": "", "sobremesa": "", "bebida": "",
        "outros_carboidratos": ""
    },
    "marcadores_x": {
        "Carne Vermelha": "", "Carne Branca": "", "Carne Magra": "", "Carne gordurosa": "",
        "Grelhada": "", "Assada": "", "Cozida": "", "Frita": "", "Ovo": "",
        ... (47 chaves no total)
        "Bebida à base de leite": "", "Bebida láctea": ""
    }
}
GUIA: {conteúdo de alimentos_definicoes.txt}
```

Por que cada bloco existe:

- **Persona.** Põe o modelo no registro técnico certo: nutrição (para classificar) e dados (para respeitar o formato). Ajuda, mas é o bloco de menor efeito. Regras e exemplos pesam mais.
- **Etapa 1 com critérios explícitos.** "Comida brasileira" é vago. O prompt diz o que aceitar (com exemplos: feijoada, escondidinho, moqueca) e o que rejeitar (hambúrguer, pizza, sushi). O trecho *"avaliando os ingredientes e a tipicidade, e não apenas o formato de montagem"* evita que o modelo aceite qualquer coisa só porque é vendida em marmita (uma "marmita de yakisoba", por exemplo).
- **Esquema JSON literal.** Mostrar o objeto exato, com todas as chaves vazias, funciona melhor do que descrevê-lo. O modelo copia a estrutura e preenche. As chaves de `marcadores_x` são **os mesmos nomes das colunas** do CSV final, então o código não precisa de tabela de tradução.
- **Guia no fim.** O texto longo de referência fica depois das instruções, e as instruções ficam no topo, onde o modelo dá mais peso.

### 4.2 O prompt do usuário

Cada chamada envia só os dados do prato:

```python
prompt_usuario = (
    f"Restaurante: {restaurante}\n"
    f"Nome do Prato: {prato}\n"
    f"Descrição Original: {descricao if descricao else 'Sem descrição'}"
)
```

O nome da loja entra porque dá contexto ("Churrascaria X" ajuda a entender "Combo 1"). O texto `'Sem descrição'` deixa explícito que o campo está vazio, em vez de mandar uma linha em branco que o modelo pode interpretar de qualquer jeito.

### 4.3 A chamada

```python
resposta = cliente.chat.completions.create(
    model=MODELO,
    messages=[
        {"role": "system", "content": criar_prompt_sistema(definicoes_txt)},
        {"role": "user",   "content": prompt_usuario},
    ],
    response_format={"type": "json_object"},
    temperature=0.0,
)
dados = json.loads(resposta.choices[0].message.content)
tokens_in  = resposta.usage.prompt_tokens
tokens_out = resposta.usage.completion_tokens
```

- `response_format={"type": "json_object"}` garante JSON **sintaticamente** válido, mas não garante que as chaves sejam as pedidas. Por isso o código lê tudo com `.get(..., "")`. Alguns provedores exigem que a palavra "JSON" apareça no prompt para aceitar esse modo.
- `temperature=0` reduz a variação, mas não a elimina. Rodar o mesmo prato duas vezes pode, raramente, dar resultados diferentes.

### 4.4 Pós-processamento

A resposta vira **duas linhas**, uma para cada tabela:

```python
eh_alimento = dados.get("eh_alimento", True)
texto = dados.get("extracao_texto", {}) if eh_alimento else {}
marcadores = dados.get("marcadores_x", {}) if eh_alimento else {}

linha_extracao = [estado, restaurante, prato, "SIM" if eh_alimento else "NÃO",
                  preco, gramatura, descricao,
                  texto.get("prato_principal", ""), texto.get("guarnicao", ""), ...]

linha_classificacao = [estado, restaurante, prato, "SIM" if eh_alimento else "NÃO"]
for coluna in CABECALHOS_CLASSIFICACAO[4:]:
    linha_classificacao.append("X" if str(marcadores.get(coluna, "")).strip().upper() == "X" else "")
```

Pontos de atenção:

- **Pratos fora do escopo continuam nas tabelas**, com `NÃO` e componentes vazios. Assim dá para auditar o que foi rejeitado e por quê.
- **Marcador só vale se for exatamente "X".** Qualquer outra coisa que o modelo devolva ("sim", "x ", `true`) vira vazio ou é normalizada. A matriz final só tem `X` ou vazio.
- **Sanitização de texto:** quebras de linha viram espaço, espaços duplicados somem e **vírgulas viram " - "**, exceto no preço. Isso protege o CSV, mas altera o texto original da descrição.

### 4.5 As saídas

`pratos_processados.csv` (leitura humana, linhas ilustrativas):

| Estado | Restaurante | Nome do Prato | Eh Alimento | Preço | Peso | Prato Principal | Guarnição | Salada | Acompanhamento | Outros Carboidratos |
|---|---|---|---|---|---|---|---|---|---|---|
| MG | Loja A | Marmitex G | SIM | 24,90 | 500g | Bife acebolado | Fritas | Alface e tomate | Arroz e feijão tropeiro | Farofa |
| MG | Loja B | Yakisoba tradicional | NÃO | 32,00 | Não informado | | | | | |

`pratos_classificados.csv` (análise, linha ilustrativa):

| Nome do Prato | Eh Alimento | Carne Vermelha | Frita | Frita (Guarnicao) | Composta Crua | Arroz branco simples | Feijão composto | Farináceo |
|---|---|---|---|---|---|---|---|---|
| Marmitex G | SIM | X | | X | X | X | X | X |

A matriz de X permite contar e cruzar categorias com `pandas` em uma linha. Por exemplo, a proporção de pratos com carne vermelha frita por estado.

## 5. Robustez

### Checkpoint e retomada

```python
def carregar_itens_ja_processados(caminho):
    processados = set()
    if os.path.exists(caminho):
        with open(caminho, encoding="utf-8-sig", newline="") as f:
            leitor = csv.reader(f)
            next(leitor, None)
            for linha in leitor:
                processados.add((linha[1].strip(), linha[2].strip()))  # (loja, prato)
    return processados
```

- A cada **500 pratos**, as linhas acumuladas são gravadas nos dois CSVs (em modo append depois da primeira gravação).
- Ao iniciar, o script lê a saída existente e **pula os pares (loja, prato) já presentes**. Isso evita pagar duas vezes pelo mesmo prato.
- Se a chamada falha, a função devolve `{}` e o prato **não é gravado**. Na próxima execução ele não está no conjunto de processados e é tentado de novo. A retentativa sai de graça, sem código extra.

### Ritmo e testes

- Uma pausa de 0,3 s entre chamadas evita estourar o limite de requisições do provedor.
- `--limit` processa só N pratos novos. É a forma barata de testar uma mudança de prompt antes de rodar a base inteira.

### Custo e observabilidade

O `RastreadorTokens` registra, para cada chamada, estado, loja, prato, tokens de entrada e saída e tempo. No fim, gera um relatório com totais, médias por prato, por loja e por estado.

Resultado de uma execução de 500 pratos:

| Métrica | Valor |
|---|---|
| Tokens de entrada | 2,16 milhões (~4.310 por prato) |
| Tokens de saída | 282 mil (~564 por prato) |
| Tempo por prato | ~3,6 s |
| Tempo total | ~33 min |

Duas leituras importantes:

- **Quase todos os tokens de entrada são o prompt de sistema repetido.** O prato em si tem poucas dezenas de tokens.
- **A saída é grande porque o esquema é grande.** O modelo devolve as 47 chaves de marcador mesmo quando quase todas estão vazias.

## 6. Problemas comuns

1. **Execução interrompida (timeout, queda de rede, limite da API).** Rode o mesmo comando com os mesmos arquivos de saída. A retomada pula o que já foi gravado. Cuidado: o que estava no lote em memória (até 499 pratos) foi pago e perdido. Reduza `TAMANHO_LOTE_CHECKPOINT` se as quedas forem frequentes.
2. **Coluna "Estado" sai como `N/I`.** O estado é extraído do prefixo `json_` no nome da pasta de origem (`json_mg` → `MG`). Rode o ETL sobre a estrutura gerada pelo orquestrador (`output/json_<uf>/...`) ou ajuste `extrair_estado_da_origem`.
3. **Pratos com o mesmo nome na mesma loja.** A chave de retomada é (loja, prato). Duas versões de "Marmita" (P e G) viram uma só na retomada. Inclua o preço ou um ID do item na chave.
4. **Prato aceito ou rejeitado errado.** Adicione o caso como exemplo nos critérios de aceite ou rejeição do prompt, teste com `--limit` em uma amostra que contenha casos parecidos e compare antes e depois.
5. **Chave da API exposta.** Leia sempre de variável de ambiente. Se a chave foi parar em código ou em um commit, revogue-a no painel do provedor.

## 7. Lições e melhorias

### Inconsistências entre o guia e o esquema

O guia e a lista de colunas evoluíram separadamente e divergiram:

| No guia | No esquema | Efeito |
|---|---|---|
| Salada simples / mista | Simples Crua, Simples Cozida, Composta Crua, Composta cozida | Nomes diferentes. O modelo precisa inferir a correspondência. |
| Arroz integral simples | (ausente) | Não há onde marcar |
| Outra leguminosa simples / composta | Outra leguminosa | Granularidade perdida |
| Preparação mista de leite e frutas | (ausente) | Não há onde marcar |
| (sem definição) | Grelhada, Assada, Cozida, Frita e variações para vegetariano e guarnição | O modelo classifica sem critério escrito |
| Refrigerante de baixa caloria | `Refrigerente de baixa caloria` | Erro de digitação replicado no código. Corrigir em um só lugar quebra a coluna. |

**Correção:** gerar o esquema e as colunas **a partir do mesmo arquivo** de definições (por exemplo, um YAML com grupo, nome, definição e exemplos), em vez de manter duas listas à mão.

### Nomes que dizem o que o campo é

`eh_alimento` na verdade significa "está no escopo do estudo". Uma pizza é alimento, mas recebe `false`. Um nome como `no_escopo` evitaria erros de leitura de quem usa a tabela.

### Reduzir custo

- **Cache de prompt.** O prompt de sistema é idêntico em todas as chamadas. Provedores com cache automático de prefixo (o DeepSeek tem) cobram bem menos pelos tokens repetidos. Para aproveitar, **nada pode variar antes do fim do prompt de sistema**. Mantenha os dados do prato só na mensagem do usuário, como já está.
- **Vários pratos por chamada.** Enviar 10 a 20 pratos da mesma loja em uma lista e pedir uma lista de respostas divide o custo do prompt de sistema. O custo é que um erro afeta o lote inteiro. Valide cada item da resposta.
- **Esquema esparso.** Pedir só os marcadores presentes (`"marcadores": ["Carne Vermelha", "Frita"]`) em vez das 47 chaves reduz bastante a saída. O código preenche o resto com vazio.
- **API em lote (batch).** Para bases grandes sem pressa, as APIs de lote dos provedores custam menos e dispensam o controle de ritmo.

### Validar a resposta

`json_object` garante JSON válido, não o formato certo. Um modelo Pydantic com as chaves esperadas rejeitaria respostas incompletas e permitiria uma nova tentativa só para esses casos. Veja [Saída estruturada](../../aprofundamento/ia/fundamentos-de-llm.md#saida-estruturada-do-texto-para-o-codigo).

### Medir a qualidade

O projeto não tinha um conjunto de referência. Para a próxima versão:

1. Separar 100 a 200 pratos variados e classificá-los à mão, com apoio de alguém da área de nutrição.
2. Medir acerto por coluna (a decisão de escopo e cada marcador).
3. Rodar essa amostra a cada mudança de prompt ou de modelo e só aceitar a mudança se a métrica não piorar.

Veja [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md) e [Suíte de testes com pytest](../../aprofundamento/ia/suite-de-testes-llm.md).

### Como reutilizar

A pipeline não depende de comida. Para classificar outro tipo de texto livre (anúncios de imóveis, descrições de produtos, chamados de suporte):

1. troque `alimentos_definicoes.txt` pelas definições do novo domínio;
2. reescreva a Etapa 1 com os critérios de escopo do novo estudo;
3. ajuste o esquema JSON e as listas de colunas (de preferência gerados do mesmo arquivo).

Checkpoint, retomada, rastreamento de tokens e as duas saídas continuam iguais.

## 8. Referências

- [DeepSeek API: JSON Output](https://api-docs.deepseek.com/guides/json_mode)
- [DeepSeek API: Context Caching](https://api-docs.deepseek.com/guides/kv_cache)
- [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md)
- [Extração de dados e pipelines com LLM](../../aprofundamento/ia/extracao-e-pipelines.md)
- [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md)
- [ETL do Pi-Delivery](etl.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
