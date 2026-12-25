# VS Code: configuração para o trainee

!!! tip "Só quer instalar?"
    Siga a [etapa deste assunto no guia visual](instalacao-visual.md#3-vs-code), com um print por passo. Esta página traz a explicação completa.

!!! info "Para quem é este guia"
    Para trainees e membros da Pi Júnior que vão preparar o editor usado em todas as trilhas.

    **Tempo estimado:** de 15 a 20 minutos.

**Ao final, você será capaz de:**

- abrir um projeto pelo terminal com `code .`;
- instalar as extensões usadas no trainee no lugar certo;
- executar scripts e notebooks com o Python do projeto.

---

## 1. Introdução

O **Visual Studio Code** (VS Code) é o editor padrão do trainee. Ele reúne arquivos, terminal, Git, notebooks e banco de dados em uma só janela.

No Windows, ele trabalha junto com o WSL: a **janela** roda no Windows, e o **terminal, o Python e o Git** rodam no Ubuntu.

```mermaid
flowchart LR
    A[VS Code<br/>janela no Windows] -->|extensão WSL| B[Ubuntu no WSL]
    B --> C[Terminal e Git]
    B --> D[Python e uv]
    B --> E[Seus projetos<br/>~/projetos]
```

---

## 2. Pré-requisitos

- **Windows:** [WSL](wsl-windows.md) instalado, com o Ubuntu funcionando. O uso do WSL é obrigatório no trainee.
- **Todos:** noções de [terminal](terminal-bash.md), até a seção 4.2.

---

## 3. Instalação

=== "Windows com WSL"

    1. Instale o VS Code **no Windows**, pelo [site oficial](https://code.visualstudio.com/). Mantenha marcada a opção de adicionar ao PATH.
    2. Abra o VS Code, vá em **Extensões** (`Ctrl + Shift + X`) e instale a extensão **WSL**, da Microsoft.
    3. Feche e abra de novo o terminal do Ubuntu.

    Os detalhes estão na [seção 7 do guia de WSL](wsl-windows.md#7-integracao-com-o-vs-code).

=== "Linux"

    Siga a [instalação oficial para Linux](https://code.visualstudio.com/docs/setup/linux).

=== "macOS"

    1. Siga a [instalação oficial para macOS](https://code.visualstudio.com/docs/setup/mac).
    2. No VS Code, aperte `Cmd + Shift + P` e execute **Shell Command: Install 'code' command in PATH**.

### Conferir

No terminal (do Ubuntu, se você usa Windows):

```bash
mkdir -p ~/projetos/teste-vscode
cd ~/projetos/teste-vscode
code .
```

O VS Code deve abrir na pasta `teste-vscode`. No Windows, o canto inferior esquerdo precisa mostrar **WSL: Ubuntu**.

---

## 4. Extensões

| Extensão | Para quê | Onde instalar, no Windows |
|---|---|---|
| [WSL](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-wsl) | Ligar o VS Code ao Ubuntu | No Windows |
| [Python](https://marketplace.visualstudio.com/items?itemName=ms-python.python) | Executar e analisar código Python | No WSL |
| [Jupyter](https://marketplace.visualstudio.com/items?itemName=ms-toolsai.jupyter) | Abrir notebooks (`.ipynb`) | No WSL |
| [PostgreSQL](https://marketplace.visualstudio.com/items?itemName=ms-ossdata.vscode-pgsql) | Consultar o banco da trilha de SQL | No WSL |

Para instalar as três últimas de uma vez, use o terminal. No Windows, rode no Ubuntu, para que elas fiquem dentro do WSL:

```bash
code --install-extension ms-python.python
code --install-extension ms-toolsai.jupyter
code --install-extension ms-ossdata.vscode-pgsql
```

!!! tip "Já instalou, mas a extensão não funciona?"
    Com a janela em **WSL: Ubuntu**, abra as Extensões e procure o botão **Instalar em WSL: Ubuntu**. Se ele aparecer, a extensão só estava instalada no Windows.

---

## 5. Uso no dia a dia

### 5.1 Abrir a pasta certa

Abra sempre a **pasta do projeto**, e não um arquivo solto. O terminal integrado e o Python dependem disso.

```bash
cd ~/projetos/<NOME_DO_PROJETO>
code .
```

### 5.2 Terminal integrado

Abra com `` Ctrl + ` `` ou pelo menu **Terminal → Novo Terminal**. No Windows, ele já abre no Ubuntu. Para confirmar, rode `uname -s`: a resposta deve ser `Linux`.

### 5.3 Escolher o Python do projeto

Cada projeto tem o próprio Python, na pasta `.venv`. Crie o ambiente com o [uv](python-uv.md):

```bash
uv sync
```

Depois, indique esse Python ao VS Code:

1. Aperte `Ctrl + Shift + P` (no macOS, `Cmd + Shift + P`).
2. Execute **Python: Select Interpreter**.
3. Escolha a opção que contém **`.venv`**.

Para executar um arquivo, prefira o terminal: `uv run <ARQUIVO>.py`.

### 5.4 Notebooks

O projeto precisa do `ipykernel`:

```bash
uv add --dev ipykernel
```

Abra o arquivo `.ipynb`, clique em **Selecionar Kernel**, no canto superior direito, e escolha o Python do `.venv`.

O passo a passo, inclusive para trazer um notebook do Google Colab, está em [Notebooks Jupyter](jupyter-notebook.md).

### 5.5 Git

O painel **Controle do Código-Fonte** (`Ctrl + Shift + G`) mostra os arquivos alterados. Use-o para conferir as mudanças. Os comandos estão em [Git: Fundamentos](git.md).

---

## 6. Problemas comuns

| Problema | O que fazer |
|---|---|
| `code: command not found` no Ubuntu | Confira se o VS Code foi instalado no Windows com a opção do PATH. Depois, feche e abra o terminal. |
| O canto inferior esquerdo não mostra **WSL: Ubuntu** | Feche a janela e abra o projeto pelo terminal do Ubuntu, com `code .`. |
| O `.venv` não aparece na lista | Confira se você abriu a pasta do projeto e rodou `uv sync`. Depois, execute **Developer: Reload Window**. |
| `ModuleNotFoundError` em um pacote já instalado | O VS Code está usando outro Python. Escolha de novo o do `.venv` (seção 5.3). |
| O notebook não encontra o kernel | Rode `uv add --dev ipykernel` e recarregue a janela. |
| O projeto está lento | Ele pode estar em `/mnt/c`. Mova-o para `~/projetos`. |

---

## 7. Checklist

- [ ] `code .` abre a pasta atual.
- [ ] No Windows, vejo **WSL: Ubuntu** no canto inferior esquerdo.
- [ ] Instalei as extensões Python, Jupyter e PostgreSQL.
- [ ] Sei escolher o Python do `.venv`.

**Próximo passo:** [Git: Fundamentos](git.md).

---

## 8. Referências

- [VS Code com WSL](https://code.visualstudio.com/docs/remote/wsl)
- [Python no VS Code](https://code.visualstudio.com/docs/python/python-tutorial)
- [Notebooks no VS Code](https://code.visualstudio.com/docs/datascience/jupyter-notebooks)
