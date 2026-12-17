# Lógica de Programação

Este documento estabelece a metodologia de raciocínio computacional e construção de algoritmos da **Pi Júnior**. Ele aborda a definição e propriedades de algoritmos, decomposição de problemas, modelagem de Entrada-Processamento-Saída, lógica booleana, padrões de repetição, escrita de pseudocódigo e técnicas sistemáticas de teste e depuração.

Na organização, esta documentação resolve o hábito prejudicial de iniciar a escrita de código antes de compreender o problema, prevenindo soluções frágeis, erros silenciosos de lógica e dificuldades de manutenção nas trilhas de *web scraping*, *dashboards*, *chatbots* e *agentes de IA*.

---

## 1. Introdução

Enquanto aprender a sintaxe de uma linguagem como Python equivale a aprender o vocabulário de um idioma, a **lógica de programação** equivale a aprender a formular ideias coerentes para resolver problemas inéditos. Quem apenas copia código trava diante do primeiro cenário novo; quem domina o raciocínio algorítmico resolve problemas em qualquer linguagem.

### O que é um Algoritmo?

Um **algoritmo** é uma sequência finita e ordenada de passos, claros e sem ambiguidade, que resolve um problema. No cotidiano, uma receita culinária exemplifica um algoritmo: *"ferva a água; adicione o macarrão; espere 10 minutos; escorra"*. Alterar a ordem invalida o resultado.

Todo bom algoritmo possui quatro propriedades essenciais:

1. **Claro:** cada instrução possui um único significado, sem margem para interpretação dupla.
2. **Ordenado:** a sequência exata de execução é determinante.
3. **Finito:** o processo encerra após um número limitado de passos.
4. **Correto:** resolve efetivamente o problema proposto para todas as entradas válidas.

> **Distinção fundamental:** O **algoritmo** é a ideia abstrata da solução; o **programa** é esse algoritmo traduzido para uma linguagem de programação executável pelo computador. Primeiro se pensa; depois se escreve.

### Aplicações nas Trilhas da Pi Júnior

| Trilha | Algoritmo Subjacente |
| :--- | :--- |
| **Web Scraping** | Acessar páginas, localizar os elementos de dados, extrair, limpar e armazenar. |
| **Dashboards** | Receber dados brutos, agrupar e resumir métricas, selecionar a visualização e exibir. |
| **Chatbots** | Receber a pergunta do usuário, decidir a estratégia de resposta, estruturar e devolver o texto. |
| **Agentes de IA** | Executar continuamente o ciclo: perceber o estado atual, decidir a próxima ação, executá-la e observar o resultado. |

### Decomposição de Problemas

**Decompor** significa dividir um problema complexo em subproblemas menores e gerenciáveis até que cada parte possa ser implementada em poucas linhas (uma função dedicada).

Exemplo de decomposição para o objetivo *"Mostrar o preço médio dos produtos de um site"*:

```mermaid
flowchart TD
    Root[Mostrar o preço médio] --> P1[1. Acessar a página]
    Root --> P2[2. Extrair os preços]
    Root --> P3[3. Limpar<br/>texto -> número]
    Root --> P4[4. Calcular a média]
    Root --> P5[5. Exibir o resultado]
```

Cada etapa torna-se uma função isolada (`acessar_pagina()`, `extrair_precos()`, `limpar()`, `calcular_media()`, `exibir()`), facilitando testes unitários, revisão em *Pull Requests* e divisão de tarefas entre colegas.

### Modelo Entrada, Processamento e Saída

Todo problema computacional pode ser estruturado respondendo a três perguntas:

```mermaid
flowchart LR
    E[Entrada<br/>O que recebo?] --> P[Processamento<br/>O que faço com isso?]
    P --> S[Saída<br/>O que devolvo?]
```

| Problema | Entrada | Processamento | Saída |
| :--- | :--- | :--- | :--- |
| **Scraper** | URL do site | Baixar a página e extrair os campos desejados | Tabela de produtos |
| **Dashboard** | Tabela de vendas | Agrupar e somar valores por mês | Gráfico de barras |
| **Chatbot** | Pergunta do usuário | Consultar base de conhecimento e formular resposta | Texto da resposta |
| **Média de notas** | Lista de notas | Somar valores e dividir pela quantidade | Um número decimal |

> **Dica:** Nunca escreva uma linha de código antes de definir com precisão a **entrada** e a **saída** do problema.

---

## 2. Pré-requisitos e Contexto

* **Estudo integrado:** deve ser estudado em conjunto com o **[Python: Fundamentos](python.md)** para praticar a tradução imediata de pseudocódigos em scripts executáveis.
* **Ferramentas:** papel e caneta (ou editor de texto simples) para rascunhar decomposições, pseudocódigos e tabelas de teste de mesa, além do ambiente Python 3 configurado para validação automatizada com `assert`.

---

## 3. Estruturação e Setup

### 3.1. Método de Construção de Algoritmos em Seis Passos

Resolver problemas computacionais segue um método estruturado. Execute rigorosamente estas seis etapas em ordem:

```mermaid
flowchart LR
    S1[1. Entender<br/>o problema] --> S2[2. Resolver à mão<br/>exemplo pequeno]
    S2 --> S3[3. Decompor<br/>partes menores]
    S3 --> S4[4. Escrever<br/>pseudocódigo]
    S4 --> S5[5. Traduzir<br/>para Python]
    S5 --> S6[6. Testar<br/>e refinar]
```

1. **Entender o problema:** identifique entradas, saídas esperadas e casos especiais (ex.: listas vazias).
2. **Resolver à mão com um exemplo pequeno:** se você não consegue resolver o problema no papel, não conseguirá programá-lo.
3. **Decompor em partes menores:** liste as etapas lógicas na ordem de execução.
4. **Escrever o pseudocódigo:** estruture o fluxo sem se preocupar com detalhes de sintaxe.
5. **Traduzir para Python:** converta cada bloco do pseudocódigo para a linguagem.
6. **Testar e refinar:** valide com teste de mesa e casos de teste variados.

> **Atenção:** Pular diretamente para o Passo 5 é o erro mais comum entre iniciantes e resulta em códigos instáveis e difíceis de corrigir.

### 3.2. Convenções de Pseudocódigo

O pseudocódigo expressa o algoritmo em português estruturado. Regras de qualidade: uma instrução por linha, verbos de ação claros, indentação visual indicando blocos internos e nomes de variáveis descritivos.

| Palavra-chave / Símbolo | Significado |
| :--- | :--- |
| `INICIO` / `FIM` | Delimitam o início e o término do algoritmo. |
| `LEIA x` | Recebe um dado de entrada e armazena em `x`. |
| `ESCREVA x` | Exibe o valor de `x` como saída. |
| `x <- valor` | Atribui `valor` à variável `x`. |
| `SE condicao ENTAO ... SENAO ... FIMSE` | Estrutura condicional de decisão. |
| `PARA cada item EM lista FACA ... FIMPARA` | Repetição iterando sobre todos os elementos de uma coleção. |
| `ENQUANTO condicao FACA ... FIMENQUANTO` | Repetição condicionada a um teste lógico. |

---

## 4. Aplicação Prática

### 4.1. Lógica Booleana e Tabela-Verdade

Condições são perguntas cuja resposta é `Verdadeiro` (`V`) ou `Falso` (`F`), combinadas pelos operadores `and`, `or` e `not`:

| A | B | A  and  B | A  or  B | not  A |
| :---: | :---: | :---: | :---: | :---: |
| V | V | V | V | F |
| V | F | F | V | F |
| F | V | F | V | V |
| F | F | F | F | V |

* `and`: verdadeiro somente se **ambas** as condições forem verdadeiras.
* `or`: verdadeiro se **pelo menos uma** condição for verdadeira.
* `not`: inverte o resultado lógico da condição.

### 4.2. Repetições e Padrões Clássicos

```mermaid
flowchart TD
    A[soma <- 0] --> B{Ainda há notas?}
    B -->|Sim| C[Pegar a próxima nota e somar]
    C --> B
    B -->|Não| D[Calcular e mostrar a média]
```

Quase todos os algoritmos iterativos utilizam um destes cinco padrões:

| Padrão | Conceito | Exemplo Prático |
| :--- | :--- | :--- |
| **Contador** | Conta quantas vezes uma condição ocorre. | Quantos produtos estão sem estoque? |
| **Acumulador** | Soma ou concatena valores progressivamente. | Total faturado no mês. |
| **Máximo / Mínimo** | Armazena o maior ou menor valor encontrado até o momento. | Produto mais caro da listagem. |
| **Filtro** | Seleciona apenas os itens que satisfazem um critério. | Avaliações com nota baixa (≤ 2). |
| **Busca** | Percorre a coleção até localizar um elemento específico. | Localizar um cliente pelo nome. |

### 4.3. Tipos de Erros, Teste de Mesa e Casos de Teste

Um *bug* é a divergência entre o que você acredita que o código faz e o que ele efetivamente executa. Os erros classificam-se em três categorias:

| Tipo de Erro | Características |
| :--- | :--- |
| **Sintaxe** | Violação das regras de escrita da linguagem; o programa nem inicia e o interpretador aponta o local. |
| **Execução** | O programa inicia, mas falha durante o processamento (ex.: divisão por zero, chave inexistente). |
| **Lógica** | O programa executa até o fim sem mensagens de erro, mas entrega um resultado incorreto. É o mais crítico. |

#### Teste de Mesa
Consiste em simular manualmente a execução do algoritmo no papel, registrando o valor de cada variável a cada iteração.

#### Casos de Teste e Asserções (`assert`)
Valide o programa com quatro perfis distintos de entrada:
* **Normal:** entradas típicas do dia a dia.
* **Limite (fronteira):** valores exatos onde as condições mudam (ex.: testar `2` e `3` quando a regra é `nota <= 2`), revelando trocas acidentais entre `<` e `<=`.
* **Unitário:** lista contendo apenas um elemento.
* **Vazio:** coleção vazia (`[]`), garantindo que não ocorra `ZeroDivisionError`.

#### Seis Técnicas para Encontrar Erros (Depuração)
1. Leia a mensagem de erro de baixo para cima.
2. Reproduza o erro utilizando o menor exemplo de entrada possível.
3. Imprima valores intermediários com `print()` para inspecionar o estado real das variáveis.
4. Isole e teste cada função individualmente.
5. Explique o código linha por linha em voz alta para um colega (ou para um objeto na mesa — técnica *Rubber Duck Debugging*).
6. Altere apenas uma coisa por vez antes de testar novamente.

---

## 5. Casos de Uso e Exemplos

### Exemplo 1: Análise de Notas e Contagem de Avaliações Baixas

**Problema:** Dada uma lista de notas inteiras de 1 a 5, informar a média e quantas notas foram baixas (≤ 2).

1. **Entender:** Entrada = lista de notas. Saída = média e quantidade de notas baixas. Caso especial = lista vazia.
2. **Resolver à mão:** Para `[5, 4, 2, 3, 5, 1, 4]`: soma = 24, total = 7 notas, média = 24/7 ≈ 3,43; notas baixas (≤ 2) = notas `2` e `1` (2 notas).
3. **Decompor:** (a) verificar lista vazia; (b) somar notas; (c) contar notas ≤ 2; (d) calcular média e retornar.
4. **Pseudocódigo:**
```text
INICIO
    LEIA notas
    SE notas esta vazia ENTAO
        ESCREVA "sem avaliacoes"
    SENAO
        soma <- 0
        baixas <- 0
        PARA cada nota EM notas FACA
            soma <- soma + nota
            SE nota <= 2 ENTAO
                baixas <- baixas + 1
            FIMSE
        FIMPARA
        media <- soma / quantidade de notas
        ESCREVA media, baixas
    FIMSE
FIM
```
5. **Tradução para Python:**
```python
def analisar(notas):
    if len(notas) == 0:
        return None
    soma = 0
    baixas = 0
    for nota in notas:
        soma = soma + nota
        if nota <= 2:
            baixas = baixas + 1
    return soma / len(notas), baixas

print(analisar([5, 4, 2, 3, 5, 1, 4]))  # (3.4285714285714284, 2)
```
6. **Teste de Mesa (`[5, 4, 2, 3, 5, 1, 4]`):**

| Volta | `nota` | `soma` | `baixas` |
| :---: | :---: | :---: | :---: |
| Início | — | 0 | 0 |
| 1 | 5 | 5 | 0 |
| 2 | 4 | 9 | 0 |
| 3 | 2 | 11 | 1 |
| 4 | 3 | 14 | 1 |
| 5 | 5 | 19 | 1 |
| 6 | 1 | 20 | 2 |
| 7 | 4 | 24 | 2 |

**Casos de Teste Automatizados:**
```python
assert analisar([2, 3]) == (2.5, 1)  # Caso de limite
assert analisar([5]) == (5.0, 0)     # Um só item
assert analisar([]) is None          # Lista vazia
print("Todos os testes passaram")
```

---

### Guia Prático: Triagem de Avaliações de Clientes (`triagem.py`)

**Objetivo:** Aplicar o método completo para classificar avaliações de 1 a 5 em **positiva** (4 ou 5), **neutra** (3) ou **negativa** (1 ou 2), exibindo a média e o percentual de cada categoria.

#### Passos 1 a 3: Entendimento, Resolução Manual e Decomposição
* **Resolução manual para `[5, 4, 2, 3, 5, 1, 4]`:** 4 positivas (57,1%), 1 neutra (14,3%), 2 negativas (28,6%), média 3,43.
* **Decomposição:** (1) função `classificar(nota)`; (2) função `resumir(notas)`; (3) exibição formatada dos resultados.

#### Passo 4: Pseudocódigo
```text
FUNCAO classificar(nota)
    SE nota >= 4 ENTAO
        RETORNE "positiva"
    SENAO SE nota == 3 ENTAO
        RETORNE "neutra"
    SENAO
        RETORNE "negativa"
    FIMSE
FIMFUNCAO

FUNCAO resumir(notas)
    SE notas esta vazia ENTAO RETORNE nada
    contagem <- positiva: 0, neutra: 0, negativa: 0
    soma <- 0
    PARA cada nota EM notas FACA
        soma <- soma + nota
        categoria <- classificar(nota)
        contagem[categoria] <- contagem[categoria] + 1
    FIMPARA
    RETORNE soma / quantidade de notas, contagem
FIMFUNCAO
```

#### Passo 5 e 6: Implementação em Python e Testes (`triagem.py`)
```python
def classificar(nota):
    if nota >= 4:
        return "positiva"
    elif nota == 3:
        return "neutra"
    else:
        return "negativa"

def resumir(notas):
    if len(notas) == 0:
        return None
    contagem = {"positiva": 0, "neutra": 0, "negativa": 0}
    soma = 0
    for nota in notas:
        soma = soma + nota
        categoria = classificar(nota)
        contagem[categoria] = contagem[categoria] + 1
    media = soma / len(notas)
    return media, contagem

notas = [5, 4, 2, 3, 5, 1, 4]
resultado = resumir(notas)

if resultado is None:
    print("Sem avaliacoes")
else:
    media, contagem = resultado
    print(f"Media: {media:.2f}")
    for categoria, qtd in contagem.items():
        pct = qtd / len(notas) * 100
        print(f"{categoria}: {qtd} ({pct:.1f}%)")

# Testes automatizados
assert classificar(4) == "positiva"  # limite
assert classificar(3) == "neutra"
assert classificar(2) == "negativa"  # limite
assert resumir([]) is None
assert resumir([5]) == (5.0, {"positiva": 1, "neutra": 0, "negativa": 0})
print("Todos os testes passaram")
```

#### Passo 7: Exercício de Caça ao Bug
Altere temporariamente `if nota >= 4:` para `if nota > 4:` na função `classificar` e execute o script novamente:
1. Qual `assert` falha e por quê?
2. Faça o teste de mesa da nota `4` na versão alterada: para qual categoria ela é classificada incorretamente?
3. Esse erro seria detectado se você tivesse testado apenas a nota `5`?

Após responder, desfaça a alteração e registre o arquivo `triagem.py` em uma *branch* própria no Git seguindo o fluxo de [GitHub: Colaboração e Code Review](../tools/github.md).

---

## 6. Desafios Comuns e Soluções

| Desafio / Gargalo | Solução Direta |
| :--- | :--- |
| **Codificar antes de entender o problema ("síndrome da tela em branco")** | Interrompa a digitação e aplique os Passos 1 a 4: escreva entrada e saída, resolva um caso pequeno no papel e redija o pseudocódigo antes de abrir o editor. |
| **Erros silenciosos de fronteira (`<` em vez de `<=`)** | Crie casos de teste específicos para os valores exatos de transição (limites) e valide com `assert`. |
| **Quebra do programa ao receber listas vazias** | Sempre trate explicitamente o caso `if len(lista) == 0:` no início de funções que calculam médias, máximos ou mínimos. |
| **Dificuldade em localizar falhas em blocos extensos** | Decomponha o código em funções pequenas de responsabilidade única e utilize o teste de mesa passo a passo. |

---

## 7. Referências

* **Python `assert` Statement (Documentação Oficial):** [https://docs.python.org/pt-br/3/reference/simple_stmts.html#the-assert-statement](https://docs.python.org/pt-br/3/reference/simple_stmts.html#the-assert-statement)
* **Pensamento Computacional e Decomposição (CS Unplugged, em inglês):** [https://www.csunplugged.org/en/computational-thinking/](https://www.csunplugged.org/en/computational-thinking/)
* **Módulos Complementares Pi Júnior:** [Git: Fundamentos](../tools/git.md), [GitHub: Colaboração e Code Review](../tools/github.md) e [Python: Fundamentos](python.md).

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

> **Orientação:** Em cada exercício, siga o método completo: entrada e saída, exemplo à mão, pseudocódigo, código Python e testes (incluindo ao menos um caso de limite).

1. **Receita de algoritmo:** escreva, em passos numerados, um algoritmo para trocar um pneu ou preparar um café. Peça a um colega que o execute literalmente, sem interpretar. Onde ele travou? O que estava ambíguo?
2. **Decomposição:** decomponha o problema *"um chatbot que responde perguntas frequentes de clientes"* em, no mínimo, cinco partes, em ordem.
3. **Entrada, processamento e saída:** para um *dashboard* de vendas por mês, descreva a entrada, o processamento e a saída.
4. **Teste de mesa:** faça o teste de mesa do trecho abaixo e diga o que ele calcula:
   ```python
   n = 5
   resultado = 1
   for i in range(1, n + 1):
       resultado = resultado * i
   print(resultado)
   ```
5. **Frete:** uma loja cobra frete de R$ 20 para compras abaixo de R$ 100, R$ 10 entre R$ 100 e R$ 199,99, e frete grátis a partir de R$ 200. Escreva o pseudocódigo e o Python. Liste os casos de limite (`99.99`, `100`, `199.99`, `200`).
6. **Filtro:** dada uma lista de dicionários com `nome` e `preco`, devolva os nomes dos produtos com preço entre dois valores `minimo` e `maximo`.
7. **Busca:** escreva uma função que receba uma lista de nomes e um nome procurado e devolva a posição em que ele aparece, ou `-1` se não existir. Teste com nome no início, no fim e ausente.
8. **Ciclo de agente (desafio):** um agente simples precisa descobrir um número secreto entre 1 e 100 com o mínimo de tentativas, recebendo a cada palpite a resposta `"maior"` ou `"menor"`. Descreva o ciclo *perceber → decidir → agir* em pseudocódigo e implemente-o. Quantas tentativas, no pior caso, são necessárias?

### Checklist de Aprendizagem

- [ ] Definir algoritmo e dar um exemplo do dia a dia.
- [ ] Decompor um problema em subproblemas ordenados.
- [ ] Identificar entrada, processamento e saída.
- [ ] Reconhecer os padrões contador, acumulador, máximo/mínimo, filtro e busca.
- [ ] Escrever pseudocódigo claro.
- [ ] Seguir o método dos seis passos, sem pular para o código.
- [ ] Fazer um teste de mesa.
- [ ] Escolher casos de teste normais, de limite e vazios.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
