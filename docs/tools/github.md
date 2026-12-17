# GitHub: Colaboração e Code Review

Este documento estabelece o fluxo de trabalho colaborativo utilizando o **GitHub** nos projetos da **Pi Júnior**. Ele aborda o conceito de repositórios remotos, sincronização entre ambientes locais e remotos (`clone`, `fetch`, `pull`, `push`), gestão de tarefas por meio de *issues*, revisão de código via *Pull Requests* (*code review*) e padronização de documentação com `README.md`.

Na organização, este processo resolve problemas de isolamento do trabalho local, ausência de *backup* centralizado, falta de visibilidade sobre o andamento das tarefas e integração de código não revisado na versão oficial de produção.

---

## 1. Introdução

Enquanto o **Git** é o programa que controla o histórico de versões localmente no computador, o **GitHub** é a plataforma na nuvem que hospeda uma cópia central do repositório para toda a equipe, oferecendo ferramentas para organizar tarefas e revisar alterações antes que integrem a versão oficial.

Uma analogia prática: o Git equivale a um editor de documentos instalado no computador com histórico de versões; o GitHub equivale a uma pasta compartilhada na nuvem onde o time mantém o documento oficial, discute demandas e aprova modificações.

### Comparativo: Git vs. GitHub

| Critério | Git | GitHub |
| :--- | :--- | :--- |
| **Onde roda** | No seu computador | Na internet |
| **Funciona sem internet?** | Sim | Não |
| **Finalidade principal** | Versionar o código | Compartilhar, organizar e revisar o trabalho em equipe |
| **Exemplos de recursos** | `commit`, `branch`, `merge` | Repositório remoto, *issues*, *Pull Requests* |

### Problemas Resolvidos pelo GitHub

* **Cópia de segurança:** caso o computador local apresente defeito, o histórico completo permanece seguro na nuvem.
* **Fonte única da verdade:** estabelece uma versão oficial centralizada que todos os membros consultam.
* **Revisão por pares:** garante que nenhuma alteração entre na versão oficial (`main`) sem ter sido inspecionada por outro integrante.

### Repositórios Remotos e `origin`

No modelo distribuído do Git, cada integrante possui uma cópia completa do repositório local com todo o histórico. O **repositório remoto** no GitHub atua como ponto de encontro centralizado: os computadores dos membros nunca se comunicam diretamente entre si.

```mermaid
flowchart LR
    A[Seu Computador<br/>repositório local] -->|push| B((GitHub<br/>origin))
    B -->|pull| A
    C[Computador do Colega<br/>repositório local] -->|push| B
    B -->|pull| C
```

* **`origin`:** é o apelido padrão atribuído à URL do repositório remoto para evitar a digitação do endereço completo a cada comando.
* **Branches remotas:** referências locais (ex.: `origin/main`, `origin/feature-x`) que registram onde cada *branch* estava no servidor remoto na última sincronização.

### Gestão de Tarefas e Revisão de Código

* **Issues:** cartões de tarefa que documentam problemas (*bugs*), novas funcionalidades ou discussões, servindo como registro histórico do motivo de cada modificação. Podem ser organizados visualmente em quadros Kanban por meio do **GitHub Projects** (*A fazer* → *Em andamento* → *Em revisão* → *Concluído*).
* **Pull Requests (PR):** pedidos formais de revisão nos quais o desenvolvedor submete os *commits* de sua *branch* e o *diff* linha a linha para aprovação e integração à `main`.
* **Code Review:** inspeção colaborativa do código antes do *merge*, focada em elevar a qualidade técnica, disseminar conhecimento entre o time e evitar que apenas uma pessoa conheça determinada parte do sistema. **Revisa-se sempre o código, nunca a pessoa.**

---

## 2. Pré-requisitos e Contexto

Para executar os procedimentos deste módulo, são necessários:

* **[Git: Fundamentos](git.md) concluído:** domínio básico de `init`, `status`, `add`, `commit`, `branch` e `merge`, com Git instalado e configurado localmente.
* **Conta no GitHub:** conta ativa configurada com o mesmo e-mail definido no `git config --global user.email`.
* **Permissão de acesso:** membros da equipe do projeto são adicionados como colaboradores. Quem não tem permissão de escrita no repositório (caso dos trainees) usa o fluxo de **Fork + Pull Request** descrito na seção 4.2.
* **Chave SSH:** configurada na seção 3.1 (o GitHub não aceita mais senhas de conta no terminal).
* **No Windows:** todos os comandos são executados no terminal do Ubuntu, dentro do [WSL](wsl-windows.md).

---

## 3. Estruturação e Setup

### 3.1. Autenticação no GitHub com chave SSH

A Pi Júnior usa **chave SSH**. Ela é um par de arquivos: a chave **privada** fica no seu computador e a **pública** é cadastrada no GitHub. A configuração é feita uma única vez por computador.

#### Passo 1: verificar se você já tem uma chave

```bash
ls ~/.ssh/id_ed25519.pub
```

Se o arquivo aparecer, vá para o passo 3. Se a resposta for `No such file or directory`, continue.

> **No Windows:** uma chave criada no Windows não aparece no Ubuntu. Crie uma nova dentro do WSL.

#### Passo 2: criar a chave

```bash
ssh-keygen -t ed25519 -C "<SEU_EMAIL@EXEMPLO.COM>"
```

1. Na pergunta sobre o local do arquivo, aperte **Enter** para aceitar o padrão.
2. Escolha uma senha para a chave e repita. Nada aparece na tela enquanto você digita; isso é normal. A senha é opcional, mas protege a chave se alguém acessar seu computador.

#### Passo 3: copiar a chave pública

```bash
cat ~/.ssh/id_ed25519.pub
```

Copie a linha inteira, que começa com `ssh-ed25519`.

!!! danger "Copie o arquivo certo"
    Compartilhe apenas o arquivo que termina em **`.pub`**. O arquivo `id_ed25519`, sem extensão, é a chave privada: nunca o envie a ninguém nem o coloque em um repositório.

#### Passo 4: cadastrar no GitHub

1. Abra [github.com/settings/keys](https://github.com/settings/keys) e clique em **New SSH key**.
2. Dê um título que identifique o computador, como `Notebook - WSL`.
3. Mantenha o tipo **Authentication Key**, cole a chave e salve.

#### Passo 5: testar

```bash
ssh -T git@github.com
```

Na primeira vez, o terminal pergunta se você confia no servidor. Compare o código exibido com as [chaves oficiais do GitHub](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) e digite `yes`. A resposta esperada é:

```text
Hi <SEU_USUARIO>! You've successfully authenticated, but GitHub does not provide shell access.
```

### 3.2. Conectando ou Clonando Repositórios

#### Cenário A: Clonar um repositório existente no GitHub
Utilize `git clone` uma única vez por projeto para baixar o código, todo o histórico e configurar o `origin` automaticamente. No GitHub, copie o endereço em **Code → SSH**; ele começa com `git@github.com:`.

```bash
mkdir -p ~/projetos && cd ~/projetos
git clone git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git
cd <NOME_DO_REPOSITORIO>
```

#### Cenário B: Conectar um repositório local existente a um repositório remoto vazio
```bash
git remote add origin git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git
```

#### Verificar remotos configurados
```bash
git remote -v
# Saída esperada:
# origin  git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git (fetch)
# origin  git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git (push)
```

Se o endereço começar com `https://`, troque para SSH:

```bash
git remote set-url origin git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git
```

### 3.3. Estrutura Padrão de `README.md`

O `README.md` é a porta de entrada do repositório no GitHub, respondendo de forma objetiva o que o projeto faz e como executá-lo (diferente da documentação detalhada do sistema, que reside na pasta `docs/` e é publicada via **MkDocs**).

Template mínimo para projetos da Pi Júnior:

```markdown
# <NOME_DO_PROJETO>

Uma ou duas frases dizendo o que o projeto faz.

## Como instalar
1. git clone <ENDERECO_DO_REPOSITORIO>
2. uv sync

## Como usar
uv run scraper.py

## Estrutura
* `scraper.py`: coleta os dados
* `config.py`: configurações

## Responsáveis
<NOME_DA_PESSOA>, <TRILHA>
```

---

## 4. Aplicação Prática

### 4.1. Comandos de Sincronização Remota

| Comando | O que faz | Quando usar |
| :--- | :--- | :--- |
| `git clone <URL>` | Baixa o projeto inteiro, histórico e configura `origin`. | Uma única vez, ao obter o projeto pela primeira vez. |
| `git fetch` | Baixa novidades do GitHub e atualiza `origin/main` sem alterar seus arquivos locais. | Quando quiser inspecionar mudanças remotas antes de mesclá-las. |
| `git pull` | Executa `git fetch` + `git merge` na *branch* atual, atualizando seus arquivos. | Antes de iniciar uma tarefa e antes de enviar alterações. |
| `git push` | Envia seus *commits* locais para o GitHub. | Após registrar *commits* localmente. |
| `git push -u origin <BRANCH>` | Envia uma *branch* recém-criada e vincula o rastreamento remoto. | Apenas no primeiro envio de uma nova *branch*. |

> **Ideia Central:** `git pull` equivale a `git fetch` seguido de `git merge`. Por realizar um *merge*, o comando `git pull` pode gerar conflitos que devem ser resolvidos conforme [Resolução de Conflitos de Merge](git.md#44-resolucao-de-conflitos-de-merge).

### 4.2. O Fluxo Colaborativo em Seis Passos

Todo desenvolvimento colaborativo na Pi Júnior segue rigorosamente este ciclo:

```mermaid
flowchart LR
    P1[1. Clonar<br/>obter cópia do projeto] --> P2[2. Criar branch<br/>trabalhar isoladamente]
    P2 --> P3[3. Commits<br/>registrar alterações]
    P3 --> P4[4. Push<br/>enviar branch ao GitHub]
    P4 --> P5[5. Pull Request<br/>solicitar revisão]
    P5 --> P6[6. Revisão e merge<br/>feedback e integração]
    P6 -.->|Ciclo recomeça| P2
```

1. **Clonar o repositório (`git clone`):** obter uma cópia local completa do projeto (feito uma única vez).
2. **Criar uma branch (`git switch -c feature/...`):** após atualizar a `main` com `git pull`, criar uma *branch* isolada para a tarefa (preferencialmente contendo o número da *issue*, ex.: `feature/12-paginacao-scraper`). **Nunca trabalhe diretamente na `main`.**
3. **Desenvolver e realizar commits (`git add`, `git commit`):** registrar alterações pequenas e focadas com mensagens claras.
4. **Enviar para o GitHub (`git push`):** publicar a *branch* no repositório remoto, tornando o trabalho visível ao time e protegido contra perdas.
5. **Abrir um Pull Request (no GitHub):** solicitar revisão formal indicando os revisores (*Reviewers*) e descrevendo o que foi alterado.
6. **Revisão e integração:** aplicar eventuais ajustes solicitados (novos *commits* e `git push` na mesma *branch* atualizam o PR automaticamente). Após aprovação, realiza-se o *merge* (via *merge commit*, *squash* ou *rebase*, conforme padrão definido pelo líder) e a exclusão da *branch* remota. Todos os membros então executam `git switch main` e `git pull`.

#### Fork + Pull Request: o fluxo dos trainees

Um **fork** é uma cópia do repositório oficial na **sua** conta do GitHub. Nela você pode enviar o que quiser, sem afetar o original. O Pull Request leva as suas mudanças do fork para o repositório oficial.

```mermaid
flowchart LR
    O[(Repositório oficial<br/>upstream)] -->|1. Fork| F[(Seu fork<br/>origin)]
    F -->|2. Clone| L[Seu computador]
    L -->|3. Push da branch| F
    F -->|4. Pull Request| O
    O -.->|5. Atualizar a main| L
```

| Apelido | Aponta para | Você usa para |
| :--- | :--- | :--- |
| `origin` | Seu fork | Enviar suas branches (`git push`) |
| `upstream` | Repositório oficial | Buscar novidades (`git pull upstream main`) |

**Preparação, uma vez por repositório:**

1. Na página do repositório oficial, clique em **Fork** e depois em **Create fork**.
2. Clone o **seu fork** e cadastre o repositório oficial como `upstream`:

```bash
cd ~/projetos
git clone git@github.com:<SEU_USUARIO>/<NOME_DO_REPOSITORIO>.git
cd <NOME_DO_REPOSITORIO>
git remote add upstream git@github.com:<ORGANIZACAO>/<NOME_DO_REPOSITORIO>.git
git remote -v
```

**A cada entrega:**

```bash
# 1. Atualizar a main com o repositório oficial
git switch main
git pull upstream main

# 2. Criar a branch da entrega
git switch -c <NOME_DA_BRANCH>

# 3. Trabalhar e registrar
git add <ARQUIVOS>
git commit -m "<MENSAGEM>"

# 4. Enviar para o seu fork
git push -u origin <NOME_DA_BRANCH>
```

Depois do envio, abra o seu fork no GitHub e clique em **Compare & pull request**. Confira os dois lados antes de criar:

* **base repository:** o repositório oficial, branch `main`;
* **head repository:** o seu fork, com a branch da entrega.

> **Atenção:** criar o fork ou enviar a branch não entrega o trabalho. A entrega só existe depois que o Pull Request é aberto.

### 4.3. Critérios e Etiqueta de Code Review

#### O que o revisor deve verificar
* O código atende exatamente ao que a *issue* solicita?
* O código está legível (nomes descritivos, funções pequenas, comentários pertinentes)?
* **Bloqueio imediato:** há segredos (chaves de API, senhas, *tokens*) no código?
* Há arquivos indevidos no *commit* (dados coletados, pasta `.venv`)?
* Nos projetos de *web scraping*: o código respeita as regras de uso do site alvo definidas pela equipe?

#### Como dar e receber feedback

| Comentário Ruim | Comentário Construtivo |
| :--- | :--- |
| *"Isso está horrível."* | *"Esta função faz duas coisas (coleta e salva). Que tal separar em duas?"* |
| *"Errado."* | *"Na linha 14, se a lista estiver vazia, ocorre erro de divisão por zero. Podemos tratar esse caso?"* |
| *"Por que você fez assim?"* (tom acusatório) | *"Tenho uma dúvida: por que escolheu um while aqui? Um for caberia?"* |

* **Ações de revisão no GitHub:** *Comment* (apenas comentar), *Approve* (aprovar para *merge*) e *Request changes* (solicitar alterações obrigatórias antes da integração).
* **Postura do autor:** encare cada comentário como melhoria técnica, nunca como ataque pessoal; aplique os ajustes concordantes, argumente com educação caso discorde e agradeça o tempo dedicado pelo revisor.

---

## 5. Casos de Uso e Exemplos

### Template 1: Descrição de Issue
```markdown
## Problema
O scraper para de coletar produtos a partir da pagina 2.

## Comportamento esperado
Coletar todas as paginas da listagem.

## Como reproduzir
1. Rodar `uv run scraper.py`
2. Observar que o programa termina apos a pagina 1.
```

### Template 2: Descrição de Pull Request
```markdown
## O que foi feito
Adiciona paginacao ao scraper de produtos.

## Por que
Closes #12

## Como testar
1. Rodar `uv run scraper.py`
2. Conferir que o arquivo `dados/produtos.csv` tem os produtos de todas as paginas.

## Checklist
- [ ] O codigo roda sem erros
- [ ] Nao ha chaves ou senhas no codigo
- [ ] Atualizei o README, se necessario
```
> **Dica:** A palavra-chave `Closes #12` faz com que o GitHub feche automaticamente a *issue* `#12` no momento em que o PR for integrado à `main`. Prefira PRs pequenos e focados; PRs gigantes tendem a ser aprovados sem revisão profunda ou ficam parados por dias.

### Guia Prático: Seu Primeiro Pull Request (`pi-treino`)

**Objetivo:** Percorrer o fluxo de Fork + Pull Request antes da primeira entrega que vale.

O **[pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino)** é o repositório de treino do trainee. Nele, cada pessoa adiciona um arquivo com a própria apresentação e o envia por Pull Request. O passo a passo, com todos os comandos e as soluções para os erros mais comuns, está no [README do repositório](https://github.com/Pijunior-TRAINEE/pi-treino#readme).

| Etapa | O que você pratica |
| :--- | :--- |
| 1. Fork e clone | `git clone`, `origin` e `upstream` |
| 2. Branch | `git switch -c` a partir da `main` atualizada |
| 3. Arquivo e commit | `git add` e `git commit` |
| 4. Push | `git push -u origin` para o seu fork |
| 5. Pull Request | Conferir base e comparação antes de criar |
| 6. Revisão | Ajustar na mesma *branch* |
| 7. Sincronização | Atualizar a `main` e apagar a *branch* |

!!! success "Pronto quando"
    O seu Pull Request aparece como **Merged**. No trainee, isso conclui a etapa de Git e GitHub do nivelamento inicial.

---

## 6. Desafios Comuns e Soluções

| Situação / Erro | Causa e Solução Direta |
| :--- | :--- |
| **`! [rejected] main -> main (fetch first)` ao rodar `git push`** | Outro colega enviou *commits* ao GitHub antes de você e sua máquina ainda não possui essas alterações. Execute `git pull` para integrar as novidades e depois execute `git push` novamente. |
| **Conflito ao executar `git pull`** | Como `git pull` executa `git merge`, ocorreram edições concorrentes nas mesmas linhas. Resolva o conflito manualmente removendo as marcações, execute `git add <ARQUIVO>` e conclua com `git commit`. |
| **Esqueci de criar a branch e fiz commit direto na `main`** | **Não execute `git push`.** Avise o líder imediatamente para que o *commit* seja movido com segurança para uma nova *branch*. |
| **Enviei uma chave de API ou senha ao GitHub** | Avise o líder imediatamente, remova o segredo e **gere uma nova chave/senha na plataforma de origem**. A chave exposta deve ser considerada comprometida permanentemente. |
| **`Permission denied (publickey)`** | O GitHub não reconheceu sua chave. Execute `ssh -T git@github.com` e revise a seção 3.1. No Windows, confirme que a chave foi criada dentro do Ubuntu. |
| **O Git pede usuário e senha** | O repositório foi clonado por HTTPS. Troque o endereço com `git remote set-url` (seção 3.2). |
| **`ssh: connect to host github.com port 22` falha ou demora** | A rede pode bloquear a porta 22. Tente outra rede ou use o [SSH pela porta 443](https://docs.github.com/pt/authentication/troubleshooting-ssh/using-ssh-over-the-https-port). |
| **`Permission to <ORGANIZACAO>/... denied` ao executar `git push`** | Você está enviando para o repositório oficial. Confira em `git remote -v` se `origin` é o seu fork. |

---

## 7. Referências

* **Documentação Oficial do GitHub (Pull Requests e Issues):** [https://docs.github.com/pt](https://docs.github.com/pt)
* **Conexão com o GitHub por SSH:** [https://docs.github.com/pt/authentication/connecting-to-github-with-ssh](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh)
* **Repositório de treino da Pi Júnior:** [https://github.com/Pijunior-TRAINEE/pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino)
* **Como criar um fork:** [https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo](https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo)
* **Fechando Issues via Palavras-chave em PRs:** [https://docs.github.com/pt/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue](https://docs.github.com/pt/issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

1. Explique a diferença entre repositório local e remoto. Por que o seu computador e o do colega nunca conversam diretamente?
2. O que significa `origin`? O que a saída de `git remote -v` mostra?
3. Explique, com suas palavras, a diferença entre `git fetch` e `git pull`.
4. Seu `git push` foi recusado com a mensagem `fetch first`. O que aconteceu e o que fazer?
5. Por que não devemos trabalhar direto na `main`? Descreva o que pode dar errado.
6. Reescreva esta *issue* ruim: `"o dashboard está quebrado"`. Que informações faltam?
7. Você é o revisor e encontra uma chave de API no código. O que fazer? E se você for o autor e perceber isso antes de abrir o PR?
8. Escreva, na ordem, os seis passos do fluxo colaborativo e, para cada um, uma frase explicando por que ele existe.

### Checklist de Aprendizagem

- [ ] Autenticar no GitHub com chave SSH.
- [ ] Criar um fork e explicar a diferença entre `origin` e `upstream`.
- [ ] Explicar o que é um repositório remoto e o `origin`.
- [ ] Clonar um repositório e conferir o remoto.
- [ ] Diferenciar `fetch`, `pull` e `push`.
- [ ] Escrever uma *issue* clara.
- [ ] Abrir um *Pull Request* com descrição adequada e vê-lo integrado no `pi-treino`.
- [ ] Dar e receber *feedback* em um *code review*.
- [ ] Escrever um `README` básico.
- [ ] Descrever o fluxo de seis passos sem consultar o material.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
