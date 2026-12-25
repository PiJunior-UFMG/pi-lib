# Git: Fundamentos

!!! tip "Só quer instalar?"
    Siga a [etapa deste assunto no guia visual](instalacao-visual.md#4-git), com um print por passo. Esta página traz a explicação completa.

Este documento estabelece os conceitos fundamentais e a operação prática do sistema de controle de versão **Git** na **Pi Júnior**. Ele aborda o rastreamento local de alterações, a criação de repositórios, o registro de histórico por meio de *commits*, o isolamento de tarefas em *branches* e a resolução básica de conflitos.

Na organização, esta documentação resolve problemas críticos de perda de código, dificuldade de auditoria de falhas em projetos (como *scrapers* e *chatbots*), sobrescrita acidental de trabalho em equipe e exposição de dados sensíveis no histórico de versões.

---

## 1. Introdução

O **Git** é um sistema de controle de versão: um programa que guarda o histórico completo de um projeto, permitindo voltar no tempo, comparar versões e trabalhar em paralelo sem que ninguém sobrescreva o trabalho do outro.

### Analogia e Problemas Resolvidos

Pode-se comparar o Git a um videogame com pontos de salvamento (*saves*). Antes de enfrentar um desafio difícil, você salva o progresso; se algo der errado, carrega o último *save* e tenta novamente. No Git, cada *commit* é um ponto de salvamento contendo data, autor e uma mensagem explicando o que mudou, com o diferencial de suportar múltiplos caminhos paralelos de história (*branches*) que podem ser unidos posteriormente.

Na rotina da **Pi Júnior**, o Git resolve quatro problemas principais:

* **Histórico:** permite descobrir exatamente quando e qual alteração introduziu um erro (por exemplo, *"Quando o scraper parou de funcionar?"*).
* **Segurança para experimentar:** possibilita testar uma ideia nova (como trocar a biblioteca de um *chatbot*) sem medo de estragar a versão funcional.
* **Trabalho em equipe:** permite que duas pessoas alterem o mesmo projeto simultaneamente e depois combinem o resultado.
* **Rastreabilidade:** garante que cada mudança possua autor, data e justificativa, fundamental quando um cliente questiona o que foi alterado desde a última entrega.

### Git não é GitHub

Uma confusão frequente entre iniciantes é tratar Git e GitHub como sinônimos:

| Ferramenta | Definição e Funcionamento |
| :--- | :--- |
| **Git** | Programa que roda localmente no seu computador e controla as versões. Funciona sem internet. |
| **GitHub** | Serviço na internet que hospeda repositórios Git e facilita a colaboração (outros serviços semelhantes incluem GitLab e Bitbucket). |

Este guia aborda exclusivamente o uso do **Git local**. Para usar o GitHub, primeiro [conecte seu computador](conexao-HTTPS-vs-SSH.md) e depois siga o guia de [GitHub](github.md).

### As Três Áreas do Git

Todo projeto Git organiza o fluxo de alterações em três áreas distintas:

1. **Diretório de trabalho (*Working Directory*):** a pasta do projeto no computador, contendo os arquivos editados normalmente.
2. **Área de preparação (*Staging Area*):** uma "sala de espera" onde se escolhe quais alterações entrarão no próximo *commit* (análoga a arrumar uma mala antes de viajar, permitindo modificar cinco arquivos mas despachar apenas dois em um *commit* organizado).
3. **Repositório:** o histórico permanente, composto pelos *commits* já registrados.

```mermaid
flowchart LR
    A[Diretório de Trabalho<br/>seus arquivos] -->|git add| B[Área de Preparação<br/>staging area]
    B -->|git commit| C[Repositório<br/>histórico de commits]
```

### Estados de um Arquivo

O comando `git status` exibe a situação atual do projeto. Cada arquivo encontra-se sempre em um dos quatro estados abaixo:

| Estado | Significado |
| :--- | :--- |
| **Untracked** (não rastreado) | Arquivo novo, que o Git ainda não conhece. |
| **Modified** (modificado) | Arquivo já conhecido que foi alterado, mas cuja alteração ainda não foi preparada. |
| **Staged** (preparado) | Alteração marcada com `git add`, pronta para entrar no próximo *commit*. |
| **Committed** (registrado) | Alteração já gravada permanentemente no histórico. |

```mermaid
flowchart LR
    U[Untracked] -->|git add| S[Staged]
    S -->|git commit| C[Committed]
    C -->|editar o arquivo| M[Modified]
    M -->|git add| S
```

### Branches e Tipos de Merge

Uma **branch** é uma linha independente de desenvolvimento que funciona como uma cópia de trabalho isolada do documento oficial (`main`). Ela garante que a `main` contenha sempre uma versão funcional e entregável, enquanto tarefas específicas vivem em ramificações próprias (ex.: `feature/grafico-vendas`, `fix/erro-login-scraper`, `feature/novo-prompt-chatbot`).

Ao finalizar uma tarefa, a *branch* é unida à principal via **merge**, que ocorre de duas formas:

* **Fast-forward:** quando a `main` não avançou desde a criação da *branch*, o Git apenas avança o ponteiro da `main`, mantendo o histórico linear sem criar *commit* adicional.
* **Merge com commit de união:** quando ambas as *branches* avançaram paralelamente, o Git cria um novo *commit* (ex.: *commit* `M`) combinando as duas linhas históricas.

```mermaid
gitGraph
    commit id: "C1"
    commit id: "C2"
    branch feature
    checkout feature
    commit id: "F1"
    commit id: "F2"
    checkout main
    commit id: "C3"
    merge feature id: "M (commit de merge)"
```

---

## 2. Pré-requisitos e Contexto

Antes de iniciar as atividades deste módulo, certifique-se de atender aos seguintes requisitos:

* **Conhecimentos básicos de terminal:** saber abrir um terminal (Ubuntu no [WSL](wsl-windows.md), para quem usa Windows; Terminal no macOS e Linux) e navegar entre diretórios utilizando o comando `cd`.
* **Conhecimento prévio de Git:** nenhum conhecimento prévio é exigido.
* **Permissões no sistema:** acesso de administrador ou permissão para instalação de pacotes no sistema operacional.
* **Material complementar (opcional):** consulte o guia de [Terminal Bash](terminal-bash.md) caso haja dificuldade inicial com a linha de comando.

---

## 3. Estruturação e Setup

### 3.1. Instalação do Git

Siga o procedimento correspondente ao seu sistema operacional:

| Sistema Operacional | Procedimento de Instalação |
| :--- | :--- |
| **Windows** | Use o Git do Ubuntu, dentro do [WSL](wsl-windows.md). No terminal do Ubuntu, execute `sudo apt update && sudo apt install -y git`. **Não use o instalador do Windows.** |
| **macOS** | No Terminal, execute `xcode-select --install` ou, caso utilize o gerenciador Homebrew, execute `brew install git`. |
| **Linux (Debian/Ubuntu)** | Atualize os pacotes e instale via APT: `sudo apt update && sudo apt install git`. |

Para confirmar que a instalação foi concluída com sucesso, abra um novo terminal e verifique a versão:

```bash
git --version
# Saída esperada (o número da versão pode variar):
# git version 2.43.0
```

### 3.2. Configuração Inicial

Antes de utilizar o Git pela primeira vez, configure sua identidade e preferências globais (procedimento executado uma única vez por computador):

```bash
git config --global user.name "<SEU_NOME>"
git config --global user.email "<SEU_EMAIL@EXEMPLO.COM>"
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
```

Detalhamento dos parâmetros:
* `user.name` e `user.email`: definem a assinatura exibida em todos os seus *commits* (utilize o mesmo e-mail cadastrado na sua conta do GitHub).
* `init.defaultBranch main`: estabelece `main` como o nome padrão da *branch* principal em novos repositórios.
* `core.editor`: configura o editor padrão aberto pelo Git quando mensagens longas forem necessárias (no exemplo, o Visual Studio Code; omita esta linha se preferir o editor padrão do sistema).

Para validar todas as configurações gravadas:

```bash
git config --list
```

> **No Windows:** a configuração feita no Git do Windows não vale para o Ubuntu. Execute os comandos acima no terminal do Ubuntu, mesmo que você já use Git no Windows.

> **Atenção:** A flag `--global` aplica as configurações para todo o usuário no sistema operacional. Em computadores compartilhados, certifique-se de usar seu nome e e-mail corretos, pois essas informações ficam registradas permanentemente no histórico.

### 3.3. Inicialização de Repositório e `.gitignore`

Para transformar uma pasta local em um repositório monitorado pelo Git:

```bash
cd <CAMINHO_DO_PROJETO>
git init
```

Este comando cria um diretório oculto chamado `.git` na raiz do projeto, responsável por armazenar todo o histórico e configurações. **Nunca apague nem edite manualmente a pasta `.git`**, sob risco de perda irreversível de todo o histórico.

Em seguida, crie o arquivo `.gitignore` na raiz do projeto para impedir que arquivos temporários, dados volumosos ou credenciais sejam versionados:

```gitignore
# Ambientes virtuais e cache do Python
venv/
.venv/
__pycache__/
*.pyc

# Segredos: NUNCA versionar
.env
credenciais.json

# Dados coletados (podem ser grandes e mudam sempre)
dados/
*.csv

# Arquivos do sistema e do editor
.DS_Store
.vscode/
```

> **Atenção:** Chaves de API, senhas e *tokens* jamais devem ser enviados ao Git — especialmente em *chatbots* e agentes de IA que consomem APIs pagas. Como o histórico do Git é permanente, uma chave registrada em um *commit* permanece acessível mesmo que seja apagada em *commits* posteriores. Armazene segredos em um arquivo `.env` e adicione-o ao `.gitignore` antes do primeiro *commit*.

---

## 4. Aplicação Prática

### 4.1. Ciclo Básico de Trabalho

1. Edite os arquivos do projeto normalmente no editor.
2. Verifique o estado dos arquivos e as linhas modificadas:
   ```bash
   git status
   git diff
   ```
3. Adicione as alterações desejadas à área de preparação (*staging area*):
   ```bash
   git add <NOME_DO_ARQUIVO>
   # Ou para preparar todas as alterações da pasta (confira o git status antes):
   git add .
   ```
4. Registre o *commit* com uma mensagem descritiva:
   ```bash
   git commit -m "<MENSAGEM_DO_COMMIT>"
   ```

### 4.2. Consulta de Histórico e Boas Mensagens de Commit

Utilize as variações do comando `git log` para inspecionar o histórico:

```bash
git log                              # Histórico completo detalhado
git log --oneline                    # Resumo com uma linha por commit (hash + mensagem)
git log --oneline --graph --decorate # Histórico resumido exibindo o grafo de branches
```

#### Padrões para Mensagens de Commit

A mensagem de *commit* documenta o motivo da mudança. Utilize prefixos semânticos modernos quando aplicável (`feat` para nova funcionalidade, `fix` para correção de *bug*, `chore` para tarefas de manutenção e ajustes de infraestrutura) e siga as regras práticas:

* Comece com um verbo no presente (*Adiciona*, *Corrige*, *Remove*, *Atualiza*).
* Seja específico e conciso (idealmente até 50 caracteres).
* Faça *commits* pequenos e atômicos, representando uma única ideia por vez.

| Mensagem Ruim | Mensagem Boa |
| :--- | :--- |
| `mudancas` | `Adiciona coleta de precos` |
| `arrumei o bug` | `Corrige erro 403 ao raspar pagina inicial` |
| `teste` | `Remove dependencia nao utilizada` |

### 4.3. Operações com Branches

| Comando | Descrição |
| :--- | :--- |
| `git branch` | Lista todas as *branches* locais; a atual é destacada com `*`. |
| `git switch -c <NOVA_BRANCH>` | Cria uma nova *branch* e alterna imediatamente para ela. |
| `git switch <NOME_DA_BRANCH>` | Alterna para uma *branch* já existente. |
| `git merge <NOME_DA_BRANCH>` | Incorpora as alterações de `<NOME_DA_BRANCH>` na *branch* em que você está no momento. |
| `git branch -d <NOME_DA_BRANCH>` | Remove uma *branch* local cujas alterações já foram unidas. |

> **Dica:** O `git merge` sempre traz alterações para a *branch* ativa. Para levar `feature` até `main`, execute primeiro `git switch main` e depois `git merge feature`.

### 4.4. Resolução de Conflitos de Merge

Um conflito ocorre quando duas *branches* modificam a mesma região de um arquivo de formas incompatíveis. O Git interrompe o *merge* e solicita decisão humana, marcando o arquivo da seguinte maneira:

```python
<<<<<<< HEAD
TIMEOUT = 15
=======
TIMEOUT = 30
>>>>>>> feature/timeout-maior
```

* Entre `<<<<<<< HEAD` e `=======`: código da *branch* atual (que recebe o *merge*).
* Entre `=======` e `>>>>>>>`: código da *branch* que está sendo incorporada.

#### Passo a Passo para Resolver Conflitos

```mermaid
flowchart TD
    A[Executar git merge] --> B{Conflito detectado?}
    B -->|Não| C[Merge concluído automaticamente]
    B -->|Sim| D[Executar git status para listar arquivos both modified]
    D --> E[Abrir arquivo no editor e escolher/combinar o código final]
    E --> F[Remover completamente as marcações <<<<<<<, ======= e >>>>>>>]
    F --> G[Salvar arquivo e executar git add <arquivo>]
    G --> H[Finalizar com git commit]
```

1. Execute `git status` para identificar os arquivos marcados como `both modified`.
2. Abra cada arquivo em conflito no editor.
3. Defina o código final (mantendo uma das versões, a outra ou combinando ambas).
4. Apague todas as marcações `<<<<<<<`, `=======` e `>>>>>>>`.
5. Salve o arquivo e marque-o como resolvido com `git add <ARQUIVO>`.
6. Conclua o *merge* executando `git commit`.

> **Dica:** Caso deseje cancelar a operação e retornar ao estado anterior ao *merge*, execute `git merge --abort`. **Nunca** faça *commit* de um arquivo contendo marcações `<<<<<<<`, pois o código ficará inválido.

---

## 5. Casos de Uso e Exemplos

### Guia Prático: Simulando um Projeto de Web Scraping (`pi-scraper`)

**Objetivo:** Executar do zero o ciclo de criação de repositório, *commits*, *branches*, *merge* e resolução intencional de conflito.  
**Tempo estimado:** 30 a 40 minutos.

#### Passo 1: Criar o repositório
```bash
mkdir pi-scraper
cd pi-scraper
git init
git status
```
*Saída esperada:* `On branch main`, `No commits yet`, `nothing to commit`.

#### Passo 2: Criar os primeiros arquivos
Crie o arquivo `README.md`:
```markdown
# pi-scraper
Projeto de treino de web scraping da Pi Júnior.
```

Crie o arquivo `scraper.py`:
```python
def coletar():
    print("Coletando dados...")

coletar()
```

Verifique o estado:
```bash
git status
```
Ambos os arquivos aparecerão em `Untracked files`.

#### Passo 3: Primeiro commit
```bash
git add .
git status
git commit -m "Adiciona estrutura inicial do projeto"
```

#### Passo 4: Alterar e registrar novamente
Atualize `scraper.py` adicionando a função `salvar`:
```python
def coletar():
    print("Coletando dados...")

def salvar(dados):
    print("Salvando", len(dados), "registros")

coletar()
salvar([1, 2, 3])
```

Inspecione as diferenças e registre:
```bash
git status
git diff
git add scraper.py
git commit -m "Adiciona funcao para salvar dados"
```

#### Passo 5: Consultar o histórico
```bash
git log --oneline
```

#### Passo 6: Trabalhar em uma branch
```bash
git branch
git switch -c feature/coleta-precos
git branch
```

Adicione a função `coletar_precos` ao final de `scraper.py`:
```python
def coletar_precos():
    print("Coletando precos...")
```

Registre na *branch* e retorne para a `main`:
```bash
git add scraper.py
git commit -m "Adiciona coleta de precos"
git switch main
```
Observe que, ao abrir `scraper.py` na `main`, a função `coletar_precos` não está presente, pois permanece isolada na *branch* de funcionalidade.

#### Passo 7: Unir a branch (merge)
Estando na `main`:
```bash
git merge feature/coleta-precos
git log --oneline --graph --decorate
git branch -d feature/coleta-precos
```

#### Passo 8: Provocar e resolver um conflito
1. Na `main`, crie `config.py` contendo `TIMEOUT = 10` e registre:
   ```bash
   git add config.py
   git commit -m "Adiciona arquivo de configuracao"
   ```
2. Crie uma *branch* e altere a mesma linha para `TIMEOUT = 30`:
   ```bash
   git switch -c feature/timeout-maior
   # Edite config.py para: TIMEOUT = 30
   git add config.py
   git commit -m "Aumenta timeout para 30"
   ```
3. Retorne à `main` e altere a mesma linha para `TIMEOUT = 15`:
   ```bash
   git switch main
   # Edite config.py para: TIMEOUT = 15
   git add config.py
   git commit -m "Aumenta timeout para 15"
   ```
4. Execute o *merge* e resolva o conflito:
   ```bash
   git merge feature/timeout-maior
   # Abra config.py, escolha o valor final (ex.: TIMEOUT = 30) e remova <<<<<<<, =======, >>>>>>>
   git add config.py
   git commit
   git log --oneline --graph
   ```

> **Dica:** Repita o Passo 8 uma segunda vez e utilize `git merge --abort` durante o conflito para praticar o cancelamento seguro de um *merge*.

---

## 6. Desafios Comuns e Soluções

| Situação / Erro | Causa e Solução Direta |
| :--- | :--- |
| **Esqueci de configurar nome e e-mail** | Execute os comandos `git config --global user.name` e `git config --global user.email` descritos na Seção 3.2. |
| **`git commit` retorna `nothing to commit`** | Nenhuma alteração foi adicionada à área de preparação. Execute `git add <ARQUIVO>` ou `git add .` antes de rodar `git commit`. |
| **Commitei um arquivo indevido (ex.: dados ou segredos)** | Avise imediatamente o líder do projeto antes de executar qualquer outro comando. Se o arquivo contiver uma chave de API ou senha, considere a credencial comprometida e gere uma nova imediatamente. |
| **Não sei em qual branch estou** | Execute `git branch` (a *branch* ativa possui um `*` ao lado) ou `git status`. |
| **O Git impede a troca de branch** | Existem alterações não registradas na *branch* atual que seriam sobrescritas. Faça o *commit* das alterações antes de executar `git switch`. |
| **Apareceram marcações `<<<<<<<` no arquivo** | Existe um conflito de *merge* pendente. Siga o procedimento de resolução da Seção 4.4. |

### Regras de Ouro do Time
1. Execute `git status` com frequência; ele é o seu painel de controle.
2. Faça *commits* pequenos e atômicos, com mensagens claras.
3. Nunca trabalhe diretamente na `main`: crie uma *branch* para cada tarefa.
4. Nunca versione segredos (`.env`, credenciais) nem dados coletados.
5. Em caso de dúvida, pergunte antes de executar comandos desconhecidos.

---

## 7. Referências

* **Documentação Oficial e Downloads do Git:** [https://git-scm.com/downloads](https://git-scm.com/downloads)
* **Pro Git Book (Referência Oficial):** [https://git-scm.com/book/pt-br/v2](https://git-scm.com/book/pt-br/v2)
* **Conventional Commits (Padrão de Mensagens):** [https://www.conventionalcommits.org/pt-br/](https://www.conventionalcommits.org/pt-br/)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

1. Explique, com suas palavras, a diferença entre Git e GitHub.
2. Descreva o caminho que uma alteração percorre desde o diretório de trabalho até o repositório. Que comando move a alteração em cada etapa?
3. Por que existe a área de preparação? Dê um exemplo em que ela é útil.
4. Um colega escreveu a mensagem de *commit* `"arrumei umas coisas"`. Reescreva-a de forma adequada para um *commit* que corrige um erro de *login* em um *scraper*.
5. Por que não devemos versionar o arquivo `.env`? Que arquivo usamos para impedir isso?
6. Você está na *branch* `feature/dashboard` e quer levar suas alterações para a `main`. Escreva a sequência de comandos.
7. Explique o que significam as marcações `<<<<<<<`, `=======` e `>>>>>>>` em um arquivo em conflito.
8. **Desafio:** crie um repositório para um projeto de *chatbot* com um `.gitignore` adequado, tendo pelo menos três *commits* e duas *branches*, uma delas unida com `git merge`.

### Checklist de Aprendizagem

Marque o que você já consegue executar sem consultar o material:

- [ ] Instalar e configurar o Git.
- [ ] Criar um repositório e interpretar o `git status`.
- [ ] Criar um `.gitignore` que protege segredos e dados.
- [ ] Fazer *commits* pequenos com boas mensagens.
- [ ] Consultar o histórico com `git log`.
- [ ] Criar, trocar e unir *branches*.
- [ ] Resolver um conflito simples de *merge*.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
