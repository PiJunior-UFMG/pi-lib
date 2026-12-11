# Python: Fundamentos

Este documento apresenta os fundamentos da linguagem **Python** utilizados nos projetos da **Pi Júnior**, abrangendo configuração de ambientes virtuais, tipos de dados, operadores, estruturas condicionais e de repetição, coleções (listas e dicionários), funções e manipulação de arquivos (TXT, CSV e JSON).

Na organização, o domínio desta base permite que os membros compreendam códigos existentes e desenvolvam soluções próprias de forma padronizada nas trilhas de *web scraping*, *dashboards*, *chatbots* e *agentes de IA*, evitando conflitos de dependências entre projetos e erros recorrentes de manipulação de dados.

---

## 1. Introdução

**Python** é a principal linguagem de programação adotada nos projetos da Pi Júnior. O objetivo desta etapa não é esgotar toda a linguagem, mas fornecer o domínio essencial da sintaxe e das estruturas de dados básicas para que você consiga ler códigos de colegas e implementar soluções funcionais antes de avançar para bibliotecas especializadas.

### Ambientes Virtuais (`.venv`)

Um **ambiente virtual** é um diretório isolado ("caixa") que armazena as bibliotecas e versões específicas necessárias para um único projeto, impedindo que dependências de projetos distintos entrem em conflito no mesmo computador.

* A pasta `.venv/` deve constar no `.gitignore` (nunca deve ser versionada).
* O arquivo `requirements.txt`, que lista todas as bibliotecas instaladas, **deve ser versionado** para que outros integrantes possam reproduzir o mesmo ambiente.

### Tipos de Dados Fundamentais

Uma variável funciona como uma caixa etiquetada que armazena um valor em memória. O operador `=` realiza atribuição ("guarde o valor da direita na variável da esquerda"), e não comparação matemática.

| Tipo | Descrição | Exemplos |
| :--- | :--- | :--- |
| `int` | Números inteiros | `42`, `-3`, `0` |
| `float` | Números decimais (usam ponto, não vírgula) | `19.90`, `3.14` |
| `str` | Cadeias de caracteres (texto) | `"Teclado"`, `'Pi Júnior'` |
| `bool` | Valores lógicos booleanos | `True`, `False` |
| `None` | Ausência intencional de valor | `None` |

### Estruturas de Dados e Manipulação de Arquivos

Nos projetos de dados e automação da Pi Júnior, três estruturas concentram a maior parte das operações:

* **Listas (`list`):** sequências ordenadas e mutáveis indexadas a partir de `0`.
* **Dicionários (`dict`):** coleções de pares `chave: valor` semelhantes a fichas cadastrais.
* **Lista de dicionários:** estrutura tabular padrão utilizada em *scraping* e *dashboards*, onde cada dicionário representa uma linha e cada chave representa uma coluna.

Para persistência e integração entre sistemas, o Python manipula nativamente arquivos de **texto plano** (`.txt`), planilhas **CSV** (`.csv`) e estruturas aninhadas **JSON** (`.json`), formato padrão de APIs e *chatbots*.

```mermaid
flowchart LR
    A[Entrada de Dados<br/>input / TXT / CSV / JSON] --> B[Estruturas em Memória<br/>Listas e Dicionários]
    B --> C[Processamento<br/>Condicionais, Laços e Funções]
    C --> D[Saída / Persistência<br/>Terminal / CSV / JSON]
```

---

## 2. Pré-requisitos e Contexto

* **Estudo conjunto:** recomenda-se estudar este guia em paralelo com **[Lógica de Programação](logica-programacao.md)**, pois programar consiste em traduzir raciocínio lógico em instruções.
* **Ambiente operacional:** computador com permissão para instalação de interpretador Python e editor de código.
* **Conhecimento prévio de Git:** noções básicas de `.gitignore` e *commits* ([Git: Fundamentos](../tools/git.md)) para versionamento dos scripts e do arquivo `requirements.txt`.

---

## 3. Estruturação e Setup

### 3.1. Instalação do Python 3

1. Acesse [https://www.python.org/downloads/](https://www.python.org/downloads/) e baixe o instalador da versão atual do **Python 3**.
2. **Importante (Windows):** na primeira tela do instalador, marque obrigatoriamente a caixa **"Add Python to PATH"**. Esquecer essa opção é a causa principal do erro *"comando não reconhecido"*.
3. Valide a instalação abrindo o terminal:

```bash
python --version
# Em macOS e Linux, o executável geralmente responde por:
python3 --version
```

### 3.2. Editor de Código

Recomenda-se a instalação do **Visual Studio Code** acompanhado da extensão oficial **Python** (Microsoft), que fornece destaque de sintaxe, diagnóstico de erros e terminal integrado.

### 3.3. Criação e Ativação de Ambiente Virtual

Na pasta raiz do projeto, crie e ative o ambiente virtual:

```bash
# Criar o ambiente virtual
python -m venv .venv

# Ativar no Windows (PowerShell):
.venv\Scripts\Activate.ps1

# Ativar no macOS / Linux:
source .venv/bin/activate
```

!!! tip "Padrão da Pi Júnior: `uv`"
    Nos projetos e nas trilhas de trainee usamos o **uv** para criar o ambiente e gerenciar dependências (`uv sync`, `uv run`, `uv add`). O `venv` + `pip` acima continua válido para entender o que acontece por baixo; para o dia a dia, siga [Ambientes virtuais Python e uv](../tools/python-uv.md).

Quando ativo, o terminal exibirá o prefixo `(.venv)` no início da linha. Com o ambiente ativo, gerencie as dependências:

```bash
# Instalar uma biblioteca
pip install requests

# Exportar dependências instaladas para arquivo versionável
pip freeze > requirements.txt

# Instalar dependências de um projeto clonado
pip install -r requirements.txt
```

### 3.4. Execução de Scripts e Modo Interativo

```bash
# Executar um arquivo Python
python <MEU_SCRIPT>.py

# Abrir o modo interativo (REPL) para testes rápidos de linha única
python
# Para sair do REPL: exit()
```

---

## 4. Aplicação Prática

### 4.1. Variáveis, Conversões e Formatação (`f-strings`)

Utilize nomes descritivos em letras minúsculas separados por *underscore* (`snake_case`, como `preco_medio` ou `total_vendas`). Comentários são iniciados com `#`.

```python
nome = "Ana"
idade = 20
preco = 19.90
ativo = True

print(type(preco))  # <class 'float'>

# Conversão explícita de tipos (input() sempre retorna str)
quantidade = int("5")
total = quantidade * preco

# Formatação com f-string e 2 casas decimais
print(f"Total: R$ {total:.2f}")  # Total: R$ 99.50
```

> **Atenção:** A função `input()` sempre retorna texto (`str`), mesmo quando o usuário digita números. Converta antes de realizar operações matemáticas: `idade = int(input("Idade: "))`.

### 4.2. Operadores

| Categoria | Operadores | Observações |
| :--- | :--- | :--- |
| **Aritméticos** | `+`, `-`, `*`, `/`, `//`, `%`, `**` | `/` sempre retorna `float`; `//` é divisão inteira; `%` é resto da divisão; `**` é potência. |
| **Comparação** | `==`, `!=`, `<`, `>`, `<=`, `>=` | Retornam `True` ou `False`. |
| **Lógicos** | `and`, `or`, `not` | Combinam expressões booleanas. |
| **Pertinência** | `in`, `not in` | Verificam presença em listas, textos ou dicionários. |

```python
print(7 / 2)                   # 3.5
print(7 // 2)                  # 3
print(7 % 2)                   # 1
print(2 ** 3)                  # 8
print(5 > 3 and 5 < 10)        # True
print("a" in "banana")         # True
```

> **Atenção:** Não confunda `=` (atribuição) com `==` (comparação de igualdade). Escrever `if x = 5:` provoca erro de sintaxe.

### 4.3. Estruturas Condicionais (`if`, `elif`, `else`)

O Python avalia as condições de cima para baixo e executa apenas o primeiro bloco verdadeiro. **A indentação (4 espaços) define os blocos de código**; misturar espaços e tabulações gera `IndentationError`.

```python
preco = 120.0

if preco > 500:
    categoria = "caro"
elif preco > 100:
    categoria = "medio"
else:
    categoria = "barato"

print(categoria)  # medio

# Combinação de condições
estoque = 10
if preco > 50 and estoque > 0:
    print("Disponivel e acima de 50")
```

### 4.4. Estruturas de Repetição (`for` e `while`)

#### Laço `for` e Padrão Acumulador
```python
precos = [10.0, 25.5, 8.0]

# Padrão acumulador
soma = 0
for preco in precos:
    soma = soma + preco

media = soma / len(precos)

# Iteração por intervalo numérico
for i in range(3):
    print("Rodada", i)  # Imprime 0, 1 e 2
```

#### Laço `while` e Controle de Fluxo
```python
tentativas = 0
while tentativas < 3:
    print("Tentando...")
    tentativas = tentativas + 1
```
* `break`: encerra o laço imediatamente.
* `continue`: interrompe a iteração atual e avança para a próxima volta.
* **Cuidado:** no `while`, garanta que a condição de parada seja modificada dentro do bloco para evitar laços infinitos (caso ocorra, interrompa no terminal com `Ctrl + C`).

### 4.5. Listas e Dicionários

```python
# Listas
nomes = ["Teclado", "Mouse", "Monitor"]
print(nomes[0])      # Teclado (primeiro item)
print(nomes[-1])     # Monitor (último item)
nomes.append("Cabo") # Adiciona ao final
print(len(nomes))    # 4

# Dicionários
produto = {"nome": "Teclado", "preco": 120.0, "estoque": 15}
print(produto["nome"])                # Teclado
produto["preco"] = 130.0              # Atualiza valor
produto["marca"] = "Pi"               # Adiciona nova chave
print(produto.get("cor", "n/d"))      # Acesso seguro sem KeyError

# Lista de dicionários (estrutura tabular)
produtos = [
    {"nome": "Teclado", "preco": 120.0},
    {"nome": "Mouse", "preco": 45.0},
]
for item in produtos:
    print(item["nome"], item["preco"])
```

### 4.6. Funções

Uma função encapsula uma responsabilidade única, recebe parâmetros e devolve um resultado via `return`. Sem `return`, a função retorna `None`.

```python
def calcular_media(valores):
    """Devolve a media de uma lista de numeros."""
    soma = 0
    for valor in valores:
        soma = soma + valor
    return soma / len(valores)

media = calcular_media([10.0, 25.5, 8.0])
print(media)
```

> **Dica:** `print` apenas exibe texto no terminal; `return` entrega o valor calculado para ser reutilizado pelo restante do programa.

### 4.7. Manipulação de Arquivos (TXT, CSV e JSON)

Utilize sempre o bloco `with open(..., encoding="utf-8")` para garantir o fechamento automático do arquivo e preservar acentuação.

#### Arquivos de Texto (`.txt`)
```python
# Escrita ("w" sobrescreve o arquivo; "a" acrescenta ao final)
with open("notas.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("primeira linha\n")

# Leitura linha a linha
with open("notas.txt", "r", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha.strip())
```

#### Arquivos CSV (`.csv`)
```python
import csv

# Escrita de lista de dicionários
with open("dados/produtos.csv", "w", newline="", encoding="utf-8") as f:
    escritor = csv.DictWriter(f, fieldnames=["nome", "preco"])
    escritor.writeheader()
    escritor.writerows(produtos)

# Leitura (atenção: todos os campos retornam como str; converta com float/int para cálculos)
with open("dados/produtos.csv", "r", encoding="utf-8") as f:
    for linha in csv.DictReader(f):
        print(linha["nome"], float(linha["preco"]))
```

#### Arquivos JSON (`.json`)
```python
import json

# Gravação formatada
with open("dados/produtos.json", "w", encoding="utf-8") as f:
    json.dump(produtos, f, ensure_ascii=False, indent=2)

# Carregamento
with open("dados/produtos.json", "r", encoding="utf-8") as f:
    produtos_carregados = json.load(f)
```

> **Atenção:** Caminhos relativos como `"dados/produtos.csv"` exigem que o diretório `dados/` já exista no momento da execução.

---

## 5. Casos de Uso e Exemplos

### Guia Prático: Analisador de Produtos (`analisador.py`)

**Objetivo:** Construir um programa completo que analisa uma base de produtos, calcula indicadores estatísticos e exporta relatórios em CSV e JSON, versionando o código com Git.

#### Passo 1: Preparar a estrutura do projeto
```bash
mkdir analisador
cd analisador
git init
python -m venv .venv
mkdir dados
```
Crie o arquivo `.gitignore` contendo `.venv/` e `dados/`.

#### Passo 2: Implementar `analisador.py`
```python
import csv
import json

produtos = [
    {"nome": "Teclado", "preco": 120.0, "estoque": 15},
    {"nome": "Mouse", "preco": 45.0, "estoque": 0},
    {"nome": "Monitor", "preco": 899.9, "estoque": 4},
    {"nome": "Cabo HDMI", "preco": 19.9, "estoque": 50},
]

def preco_medio(lista):
    soma = 0
    for produto in lista:
        soma = soma + produto["preco"]
    return soma / len(lista)

def mais_caro(lista):
    maior = lista[0]
    for produto in lista:
        if produto["preco"] > maior["preco"]:
            maior = produto
    return maior

def sem_estoque(lista):
    resultado = []
    for produto in lista:
        if produto["estoque"] == 0:
            resultado.append(produto["nome"])
    return resultado

def salvar(lista):
    with open("dados/produtos.csv", "w", newline="", encoding="utf-8") as f:
        escritor = csv.DictWriter(f, fieldnames=["nome", "preco", "estoque"])
        escritor.writeheader()
        escritor.writerows(lista)

    with open("dados/produtos.json", "w", encoding="utf-8") as f:
        json.dump(lista, f, ensure_ascii=False, indent=2)

caro = mais_caro(produtos)
faltando = sem_estoque(produtos)

print(f"Preco medio: R$ {preco_medio(produtos):.2f}")
print(f"Produto mais caro: {caro['nome']} (R$ {caro['preco']:.2f})")
print(f"Em estoque: {len(produtos) - len(faltando)} de {len(produtos)} produtos")
print("Sem estoque:", ", ".join(faltando))

salvar(produtos)
```

#### Passo 3: Executar e conferir
```bash
python analisador.py
```
*Saída esperada:*
```text
Preco medio: R$ 271.20
Produto mais caro: Monitor (R$ 899.90)
Em estoque: 3 de 4 produtos
Sem estoque: Mouse
```
Confirme a criação dos arquivos `dados/produtos.csv` e `dados/produtos.json`.

#### Passo 4: Registrar no Git
```bash
git status
git add .
git commit -m "Adiciona analisador de produtos"
```
Verifique no `git status` que `.venv/` e `dados/` foram ignorados conforme esperado.

#### Passo 5: Desafios de Evolução
1. Crie a função `acima_da_media(lista)` que retorna os nomes dos produtos com preço superior à média.
2. Crie a função `valor_total_estoque(lista)` que soma `preco * estoque` de todos os itens.
3. Modifique o script para carregar a lista de produtos diretamente de `dados/produtos.json` em vez de mantê-la fixa no código.

---

## 6. Desafios Comuns e Soluções

**Regra de ouro de depuração:** leia sempre a mensagem de erro (*traceback*) **de baixo para cima**. A última linha informa o tipo do erro e sua descrição; as linhas superiores apontam o arquivo e o número exato da linha onde a falha ocorreu.

| Exceção Python | Causa Provável e Solução |
| :--- | :--- |
| `SyntaxError` | Erro de escrita na sintaxe: falta de dois-pontos (`:`), parêntese ou aspas não fechadas, ou uso de `=` no lugar de `==`. |
| `IndentationError` | Recuo inconsistente nos blocos de código. Padronize o uso de 4 espaços por nível. |
| `NameError` | Referência a uma variável ou função inexistente (erro de digitação ou uso antes da definição). |
| `TypeError` | Operação entre tipos incompatíveis (ex.: somar `str` com `int`). Converta os tipos explicitamente. |
| `ValueError` | Valor inválido para conversão (ex.: `int("abc")`). Valide os dados de entrada antes de converter. |
| `KeyError` | Tentativa de acessar uma chave inexistente em um dicionário. Utilize `dicionario.get("chave", valor_padrao)`. |
| `IndexError` | Índice fora dos limites da lista (lembre-se de que a contagem inicia em `0` e vai até `len(lista) - 1`). |
| `ZeroDivisionError` | Tentativa de divisão por zero (comum ao calcular média de uma lista vazia). Verifique `if len(lista) == 0:` antes. |
| `FileNotFoundError` | Caminho de arquivo incorreto ou diretório de destino inexistente. Verifique o diretório atual e crie pastas necessárias antes de gravar. |

---

## 7. Referências

* **Python Downloads e Documentação Oficial:** [https://www.python.org/downloads/](https://www.python.org/downloads/)
* **Documentação Oficial Python 3 (Tutorial em Português):** [https://docs.python.org/pt-br/3/tutorial/](https://docs.python.org/pt-br/3/tutorial/)
* **Guia PEP 8 (Estilo de Código Python):** [https://peps.python.org/pep-0008/](https://peps.python.org/pep-0008/)
* **Visual Studio Code Python Extension:** [https://marketplace.visualstudio.com/items?itemName=ms-python.python](https://marketplace.visualstudio.com/items?itemName=ms-python.python)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

> **Orientação:** Em todos os exercícios abaixo, antes de abrir o editor de código, escreva em 3 a 5 linhas (em português ou pseudocódigo) a estratégia de resolução.

1. **Aprovado ou reprovado:** leia uma nota (0 a 10) e escreva `"aprovado"` se for maior ou igual a 6, `"recuperação"` se estiver entre 4 e 6, e `"reprovado"` no resto. Pense: qual é a ordem correta das condições?
2. **Tabuada:** mostre a tabuada de um número lido do usuário. Pense: o que muda a cada volta do laço?
3. **Soma dos pares:** dada uma lista de inteiros, some apenas os pares. Pense: qual é o teste que identifica um par? (Dica: resto da divisão `%`).
4. **Maior e menor:** dada uma lista de preços, encontre o maior e o menor sem usar `max` nem `min`. Pense: com que valor você começa a comparação?
5. **Contador de palavras:** dado um texto, conte quantas vezes cada palavra aparece, usando um dicionário.
6. **Função de desconto:** escreva `aplicar_desconto(preco, percentual)` e use-a para criar uma nova lista de preços com 10% de desconto.
7. **Leitura de arquivo:** leia um arquivo de texto com um número por linha e mostre a soma e a média. O que acontece se o arquivo estiver vazio? Trate esse caso.
8. **Desafio:** dada a lista de dicionários do Guia Prático, grave em um arquivo `relatorio.txt` uma linha por produto no formato `Nome: preço (estoque)`, ordenada do mais barato para o mais caro.

### Checklist de Aprendizagem

- [ ] Criar e ativar um ambiente virtual.
- [ ] Distinguir `=` de `==`.
- [ ] Escrever `if`/`elif`/`else` com indentação correta.
- [ ] Percorrer uma lista com `for` e usar o padrão do acumulador.
- [ ] Acessar e modificar listas e dicionários.
- [ ] Escrever funções com parâmetros e `return`.
- [ ] Ler e gravar arquivos de texto, CSV e JSON.
- [ ] Ler uma mensagem de erro e localizar o problema.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
