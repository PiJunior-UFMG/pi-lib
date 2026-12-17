# Notebooks Jupyter: do Colab ao VS Code

!!! info "Para quem é este guia"
    Para quem vai usar notebooks Python pela primeira vez, ou já usa o Google Colab e quer trabalhar no próprio computador.

    **Tempo estimado:** de 30 a 40 minutos.

**Ao final, você será capaz de:**

- criar e executar um notebook no Google Colab;
- levar esse notebook para o VS Code, com as dependências do projeto;
- entregar um notebook que outra pessoa consiga executar.

| O que você quer fazer | Vá para |
|---|---|
| Começar agora, sem instalar nada | [2. Google Colab](#2-comecar-no-google-colab) |
| Continuar no seu computador | [3. Do Colab para o VS Code](#3-do-colab-para-o-vs-code) |
| Usar o Jupyter no navegador, sem Colab | [4. JupyterLab](#4-jupyterlab-no-seu-computador) |
| Enviar o notebook para o GitHub | [6. Antes de entregar](#6-antes-de-entregar) |
| Resolver um erro | [7. Problemas comuns](#7-problemas-comuns) |

---

## 1. O que é um notebook

Um **notebook** é um documento que mistura texto, código e resultado. Ele é dividido em **células**, e cada uma pode ser executada
separadamente. O arquivo tem a extensão `.ipynb`.

| Termo | O que é |
|---|---|
| **Célula de código** | Trecho de Python. O resultado aparece logo abaixo. |
| **Célula de texto** | Explicações em Markdown: títulos, listas, links. |
| **Kernel** | O Python que executa as células e guarda as variáveis na memória. |
| **Saída** | O que a célula mostrou: texto, tabela, gráfico ou erro. Fica salva no arquivo. |

**Jupyter** é o projeto que criou esse formato. Colab, VS Code e JupyterLab são programas diferentes que abrem o **mesmo arquivo**.

### Notebook ou script?

| Use um notebook para | Use um arquivo `.py` para |
|---|---|
| Explorar uma base de dados | Um programa que roda sozinho ou com frequência |
| Mostrar o raciocínio junto com gráficos | Código reaproveitado em mais de um lugar |
| Estudar e testar uma ideia | Painéis, servidores e testes automáticos |

### A ordem que vale é a da execução

O kernel lembra de tudo o que já foi executado, **na ordem em que você executou**, e não na ordem da página. O número ao lado da
célula, como `[3]`, mostra essa ordem.

```python
# Célula 1
total = 100
```

```python
# Célula 2
total = total + 10
print(total)
```

Execute a célula 2 uma vez: `110`. Execute de novo: `120`. E, se você apagar a célula 1, a variável continua na memória até o kernel
reiniciar. É por isso que um notebook "funciona aqui" e quebra no computador de outra pessoa.

!!! tip "O teste que evita o problema"
    De vez em quando, **reinicie o kernel e execute tudo**, do início ao fim.

---

## 2. Começar no Google Colab

O **Google Colab** roda notebooks no navegador, em um computador do Google. É gratuito, só exige uma conta Google e já vem com
bibliotecas comuns, como Pandas e Matplotlib. É o caminho mais curto para a primeira linha de código.

### 2.1 Criar e executar

1. Acesse [colab.research.google.com](https://colab.research.google.com/).
2. Escolha **Novo notebook**. Para abrir um arquivo que você já tem, use **Arquivo → Fazer upload de notebook**.
3. Clique no nome, no alto da página, e troque por algo claro, como `analise-vendas.ipynb`.
4. Escreva na primeira célula e clique em **▶**, ou aperte `Shift + Enter`:

    ```python
    nome = "Pi Júnior"
    print(f"Olá, {nome}!")
    ```

5. Use **+ Código** e **+ Texto** para acrescentar células.

A primeira execução demora alguns segundos, porque o Colab está ligando o computador.

!!! tip "Recebeu o link de um notebook?"
    Antes de editar, escolha **Arquivo → Salvar uma cópia no Drive**. Sem isso, suas alterações podem se perder.

### 2.2 Atalhos úteis

| Ação | Colab | VS Code e JupyterLab |
|---|---|---|
| Executar e ir para a próxima | `Shift + Enter` | `Shift + Enter` |
| Executar e ficar na mesma | `Ctrl + Enter` | `Ctrl + Enter` |
| Nova célula abaixo | `Ctrl + M`, depois `B` | `Esc`, depois `B` |
| Transformar em texto | `Ctrl + M`, depois `M` | `Esc`, depois `M` |
| Transformar em código | `Ctrl + M`, depois `Y` | `Esc`, depois `Y` |

### 2.3 Carregar dados

=== "Da internet"

    É a opção mais simples para um arquivo público. No GitHub, abra o arquivo, clique em **Raw** e copie o endereço:

    ```python
    import pandas as pd

    url = "https://raw.githubusercontent.com/Pijunior-TRAINEE/trainee-dados/main/data/vendas.csv"
    df = pd.read_csv(url)
    df.head()
    ```

=== "Do seu computador"

    Clique no ícone de **pasta**, na lateral, e arraste o arquivo. Depois:

    ```python
    import pandas as pd

    df = pd.read_csv("vendas.csv")
    ```

    O arquivo **some** quando a sessão termina. Será preciso enviar de novo.

=== "Do Google Drive"

    ```python
    from google.colab import drive

    drive.mount("/content/drive")
    ```

    O caminho começa com `/content/drive/MyDrive/`. Isso dá ao notebook acesso a **todos** os arquivos do seu Drive: só autorize em
    um notebook em que você confia.

### 2.4 Instalar uma biblioteca

Se o `import` falhar com `ModuleNotFoundError`, instale em uma célula:

```python
%pip install qdrant-client
```

A instalação vale só para aquela sessão. Deixe a célula no começo do notebook.

### 2.5 O que o Colab guarda e o que ele perde

| Continua salvo no Drive | Some quando a sessão termina |
|---|---|
| Texto, código e saídas do notebook | Variáveis na memória |
| | Arquivos enviados pela lateral |
| | Bibliotecas instaladas |

A sessão é encerrada depois de um tempo sem uso e tem duração máxima. Ao voltar, execute tudo de novo.

!!! danger "Dados de clientes"
    No Colab, os dados vão para um computador do Google. **Não envie** dados pessoais ou de clientes sem autorização, e nunca
    escreva senhas ou chaves em uma célula.

### 2.6 Baixar o notebook

**Arquivo → Fazer o download → Fazer o download do .ipynb**. Esse é o arquivo que vai para a sua entrega ou para o próximo passo.

Os nomes dos menus podem mudar um pouco conforme a versão e o idioma.

---

## 3. Do Colab para o VS Code

O Colab é ótimo para começar. No projeto, você vai querer versões fixas das bibliotecas, arquivos que não somem, Git e outros
módulos Python por perto.

| | Colab | VS Code |
|---|---|---|
| Instalação | Nenhuma | [VS Code](vscode.md), [uv](python-uv.md) e, no Windows, [WSL](wsl-windows.md) |
| Bibliotecas | Já vêm; as extras somem | Ficam registradas no `pyproject.toml` |
| Arquivos | Temporários ou no Drive | Na pasta do projeto |
| Git | À parte | Integrado |
| Dados de clientes | Saem do seu computador | Ficam nele |

### 3.1 Preparar o projeto

No terminal (do Ubuntu, se você usa Windows), dentro da pasta do projeto:

```bash
uv init --bare --python 3.12
uv add pandas
uv add --dev ipykernel
mkdir -p src data
```

O `ipykernel` permite que o VS Code use o Python do projeto como kernel. Se o projeto já tem um `pyproject.toml`, pule a primeira
linha.

!!! question "Quais bibliotecas adicionar?"
    Olhe os `import` do notebook. O que não faz parte do Python precisa de um `uv add`. As exceções mais comuns no nome são
    `sklearn` (`scikit-learn`) e `bs4` (`beautifulsoup4`).

### 3.2 Trazer o arquivo

Coloque o `.ipynb` em `src/` e os dados em `data/`. No Windows, dá para arrastar o arquivo até a lista de pastas do VS Code ou copiar
pelo terminal do Ubuntu:

```bash
cp /mnt/c/Users/<SEU_USUARIO>/Downloads/analise-vendas.ipynb src/
```

### 3.3 Abrir e escolher o kernel

1. Abra a pasta com `code .` e clique no `.ipynb`. As extensões **Python** e **Jupyter** precisam estar [instaladas](vscode.md#4-extensoes).
2. No canto superior direito, clique em **Selecionar Kernel**.
3. Escolha **Ambientes Python** e a opção que contém **`.venv`**.
4. Confira em uma célula:

    ```python
    import sys

    print(sys.executable)
    ```

    O caminho precisa passar pelo `.venv` do seu projeto.

Para começar um notebook do zero, crie um arquivo com a extensão `.ipynb`.

### 3.4 Trocar o que só funciona no Colab

| No Colab | No seu computador |
|---|---|
| `%pip install ...` ou `!pip install ...` | Apague a célula e use `uv add ...` no terminal |
| `from google.colab import ...` | Apague: só existe no Colab |
| `"/content/vendas.csv"` | `"../data/vendas.csv"` |
| `/content/drive/MyDrive/...` | Copie o arquivo para `data/` |

O `../` existe porque, no VS Code, o notebook procura os arquivos a partir da **pasta onde ele está**. De `src/`, é preciso subir um
nível para chegar a `data/`.

Para trocar de ambiente mudando uma linha só, guarde o caminho no começo do notebook:

```python
import pandas as pd

PASTA = "../data"
df = pd.read_csv(f"{PASTA}/vendas.csv")
```

### 3.5 Recursos que ajudam

- **Variáveis:** o botão na barra do notebook lista tudo o que está na memória e abre tabelas para inspecionar.
- **Reiniciar** e **Executar Tudo:** na mesma barra. Use os dois em sequência.
- **Sumário:** os títulos em Markdown aparecem no painel **Estrutura do Código**.

!!! tip "Precisa de GPU, mas gosta do VS Code?"
    A [extensão Google Colab](https://marketplace.visualstudio.com/items?itemName=Google.colab) executa o notebook aberto no VS Code em
    um computador do Colab. Os cuidados com dados da seção 2.5 continuam valendo.

---

## 4. JupyterLab no seu computador

É a interface oficial do Jupyter, no navegador, sem enviar nada à internet. Na pasta do projeto:

```bash
uv run --with jupyter jupyter lab
```

Se o navegador não abrir sozinho, o que é comum no WSL, copie do terminal o endereço que começa com `http://localhost:8888/lab?token=`.
Para encerrar, use `Ctrl + C` no terminal.

O `--with jupyter` usa o programa sem acrescentá-lo às dependências do projeto.

---

## 5. Boas práticas

- **Comece com contexto:** título, objetivo e de onde vêm os dados.
- **Deixe os `import` na primeira célula de código.**
- **Uma ideia por célula.** Células longas são difíceis de ler e de corrigir.
- **Explique a decisão, não o comando:** "removi estas linhas porque não têm quantidade" diz mais do que "remove linhas".
- **Escreva o que o resultado significa,** logo abaixo de cada tabela ou gráfico.
- **Não altere a base original.** Salve o resultado em outro arquivo.
- **Copiou uma célula três vezes?** Transforme em função. Se for usar em outro notebook, leve para um `.py` em `src/` e importe.

---

## 6. Antes de entregar

### 6.1 Confirme que executa do início ao fim

No VS Code, clique em **Reiniciar** e depois em **Executar Tudo**. No Colab, use **Ambiente de execução → Reiniciar sessão e executar
tudo**.

Pelo terminal, na pasta do projeto:

```bash
uv run --with jupyter jupyter nbconvert --to notebook --execute --inplace src/analise-vendas.ipynb
```

O comando executa tudo em um kernel novo e salva as saídas no próprio arquivo. Se uma célula falhar, ele para e mostra o erro.

### 6.2 Confira o que vai para o Git

| Item | Vai para o Git? |
|---|---|
| `.ipynb`, com as saídas | Sim. O GitHub mostra os gráficos, e quem revisa não precisa executar. |
| `pyproject.toml` e `uv.lock` | Sim. Sem eles, ninguém consegue repetir o resultado. |
| `.venv/` e `.ipynb_checkpoints/` | Não. Coloque no `.gitignore`. |
| Senhas, chaves e dados pessoais | **Nunca**, nem no código **nem nas saídas**. |

As saídas ficam gravadas no arquivo. Se uma delas mostrou algo que não pode ser público, limpe antes do commit:

```bash
uv run --with jupyter jupyter nbconvert --clear-output --inplace src/analise-vendas.ipynb
```

!!! warning "Duas pessoas no mesmo notebook"
    O `.ipynb` é um JSON, e um conflito nele é difícil de resolver à mão. Combinem quem edita cada arquivo.

---

## 7. Problemas comuns

| Problema | O que fazer |
|---|---|
| `NameError: name 'df' is not defined` | A célula que cria a variável não foi executada neste kernel. Execute tudo desde o início. |
| `ModuleNotFoundError` no Colab | Instale com `%pip install <PACOTE>` e execute a célula de novo. |
| `ModuleNotFoundError` no VS Code | Rode `uv add <PACOTE>` no terminal e confira se o kernel é o do `.venv` (seção 3.3). |
| `No module named 'google.colab'` | Esse código só funciona no Colab. Veja a seção 3.4. |
| `FileNotFoundError` no Colab | A sessão terminou e o arquivo sumiu. Envie de novo. |
| `FileNotFoundError` no VS Code | O caminho parte da pasta do notebook. Rode `import os; print(os.getcwd())` para conferir. |
| O `.venv` não aparece na lista de kernels | Rode `uv add --dev ipykernel` e execute **Developer: Reload Window** no VS Code. |
| A célula fica em `[*]` e não termina | Ela ainda está executando. Clique em **Interromper**; se não resolver, reinicie o kernel. |
| Mudei o código, mas o resultado é o mesmo | Execute a célula alterada **e** as que dependem dela. |
| Alterei um `.py` importado e nada mudou | Reinicie o kernel: ele guarda a versão antiga. |

---

## 8. Checklist

- [ ] Criei e executei um notebook no Colab.
- [ ] Sei o que o Colab perde quando a sessão termina.
- [ ] Abri um notebook no VS Code com o kernel do `.venv`.
- [ ] Reiniciei o kernel, executei tudo e não houve erro.
- [ ] Conferi as saídas antes de enviar ao GitHub.

---

## 9. Referências

- [Google Colab: perguntas frequentes](https://research.google.com/colaboratory/faq.html) (en): limites, armazenamento e compartilhamento.
- [Notebooks no VS Code](https://code.visualstudio.com/docs/datascience/jupyter-notebooks) (en)
- [uv com Jupyter](https://docs.astral.sh/uv/guides/integration/jupyter/) (en)
- [Documentação do Jupyter](https://docs.jupyter.org/en/latest/) (en)
