# Guia visual de instalação

Siga na ordem, copie os comandos e compare a sua tela com a imagem. Se algo sair diferente, abra o guia completo indicado em cada etapa.

| Etapa | O que você instala | Pronto quando |
|---|---|---|
| [1](#1-wsl-so-no-windows) | WSL (só no Windows) | O Ubuntu aparece na versão 2 |
| [2](#2-terminal) | Nada: primeiros comandos | Você cria e abre uma pasta |
| [3](#3-vs-code) | VS Code e a extensão WSL | O canto inferior mostra **WSL: Ubuntu** |
| [4](#4-git) | Git | Seu nome e e-mail aparecem na lista |
| [5](#5-chave-ssh-no-github) | Chave SSH no GitHub | O GitHub responde com o seu usuário |
| [6](#6-primeiro-pull-request) | Nada: primeiro Pull Request | Seu PR aparece como **Merged** |
| [7](#7-python-com-uv) | uv e Python | O terminal mostra `Python 3.12` |
| [8](#8-docker) | Docker | A página do teste abre no navegador |

!!! warning "Dois terminais diferentes"
    No Windows, o **PowerShell** só é usado na etapa 1 e para reiniciar o WSL na etapa 8. Todo o resto é no terminal do **Ubuntu**. Em Linux ou macOS, pule a etapa 1.

---

## 1. WSL (só no Windows)

O WSL coloca um Linux (Ubuntu) dentro do Windows, para a turma toda trabalhar no mesmo ambiente.

**a) Instale.** Clique com o botão direito no menu Iniciar, abra o **Terminal (Administrador)** ou o **Windows PowerShell (Administrador)** e rode:

```powershell
wsl --install
```

![PowerShell com o comando wsl --install digitado](../img/instalacao/inst-01-wsl-install.png)

**b) Reinicie o computador.**

**c) Crie seu usuário do Linux.** A janela do Ubuntu abre sozinha; se não abrir, procure **Ubuntu** no menu Iniciar. Anote a senha: ela é pedida nos comandos com `sudo`.

![Janela do Ubuntu: usuário em minúsculas, senha digitada duas vezes sem aparecer e a mensagem Installation successful](../img/instalacao/inst-02-usuario-linux.png)

**d) Confira.** No PowerShell, rode `wsl --list --verbose`. A coluna **VERSION** precisa mostrar **2**:

```text
  NAME      STATE           VERSION
* Ubuntu    Running         2
```

**e) Instale o básico.** Agora no terminal do **Ubuntu**:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl openssh-client build-essential
```

Deu erro de virtualização, travou em 0% ou outro problema? Veja [problemas comuns do WSL](wsl-windows.md#10-problemas-comuns).

---

## 2. Terminal

Os quatro comandos que você mais vai usar:

```bash
pwd
mkdir -p ~/projetos/teste
cd ~/projetos
ls
```

![Terminal com pwd, mkdir, cd e ls, e o que cada um faz](../img/instalacao/inst-08-terminal.png)

Guarde seus projetos sempre em `~/projetos`. Para treinar mais, siga o guia de [Terminal Bash](terminal-bash.md) até a seção 4.2.

---

## 3. VS Code

**a) Baixe no Windows**, em [code.visualstudio.com/download](https://code.visualstudio.com/download), e mantenha marcada a opção de adicionar ao **PATH**.

![Página de download do VS Code com o botão da versão Windows marcado](../img/instalacao/inst-03-vscode-baixar.png)

**b) Instale a extensão WSL.** No VS Code, abra **Extensões** (`Ctrl + Shift + X`).

![Extensão WSL no VS Code, publicada pela Microsoft](../img/instalacao/inst-04-extensao-wsl.png)

**c) Abra uma pasta pelo Ubuntu.** Feche e abra o terminal do Ubuntu e rode:

```bash
cd ~/projetos/teste
code .
```

![Terminal do Ubuntu com o comando code ponto, que baixa o VS Code Server na primeira vez](../img/instalacao/inst-05-code-ponto.png)

**d) Confira o canto inferior esquerdo da janela:**

![Canto inferior esquerdo do VS Code mostrando WSL: Ubuntu](../img/instalacao/inst-06-vscode-no-wsl.png)

**e) Instale as extensões do trainee.** Rode no Ubuntu, para elas ficarem no lugar certo:

```bash
code --install-extension ms-python.python
code --install-extension ms-toolsai.jupyter
code --install-extension ms-ossdata.vscode-pgsql
```

![Lista de extensões: a WSL fica no Windows, e a de Python fica no Ubuntu](../img/instalacao/inst-07-extensoes-no-wsl.png)

Em Linux ou macOS, ou se algo falhar, veja o guia de [VS Code](vscode.md).

---

## 4. Git

O Git já veio na etapa 1. Em outros sistemas, veja [como instalar](git.md#31-instalacao-do-git). Diga a ele quem é você, com o **mesmo e-mail da sua conta do GitHub**:

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu.email@exemplo.com"
git config --global init.defaultBranch main
git config --list
```

![Terminal com os comandos git config e a lista final com nome e e-mail](../img/instalacao/inst-09-git-config.png)

---

## 5. Chave SSH no GitHub

A chave prova ao GitHub que é você, sem digitar senha a cada envio. Antes, [crie sua conta](https://github.com/signup). Se você já tem uma chave, não crie outra: veja o [guia completo](conexao-HTTPS-vs-SSH.md#1-verifique-se-ja-existe-uma-chave).

**a) Crie a chave:**

```bash
ssh-keygen -t ed25519 -C "seu.email@exemplo.com"
```

![Terminal do ssh-keygen: Enter para aceitar o local e senha da chave digitada duas vezes](../img/instalacao/inst-10-ssh-keygen.png)

**b) Mostre e copie a parte pública:**

```bash
cat ~/.ssh/id_ed25519.pub
```

![Chave pública no terminal, para copiar inteira](../img/instalacao/inst-11-ssh-copiar.png)

!!! danger "Só o arquivo que termina em .pub"
    O `id_ed25519`, sem `.pub`, é a chave privada. Nunca envie a ninguém.

**c) Cadastre no GitHub**, em [github.com/settings/keys](https://github.com/settings/keys):

![Página SSH keys do GitHub com o botão New SSH key marcado](../img/instalacao/inst-12-github-nova-chave.png)

![Formulário Add new SSH key: título, chave colada e botão Add SSH key](../img/instalacao/inst-13-github-colar-chave.png)

**d) Teste:**

```bash
ssh -T git@github.com
```

Na primeira vez, compare o código exibido com as [chaves oficiais do GitHub](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) e digite `yes`. Deu certo quando aparece:

```text
Hi <SEU_USUARIO>! You've successfully authenticated, but GitHub does not provide shell access.
```

Apareceu `Permission denied` ou `Connection timed out`? Veja [erros comuns](conexao-HTTPS-vs-SSH.md#erros-comuns).

---

## 6. Primeiro Pull Request

Faça o [pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino): ele explica fork, branch e Pull Request e guia você passo a passo. O começo é sempre este, na página do repositório:

![Página de um repositório no GitHub: botão Fork e, depois, botão Code para copiar o endereço SSH](../img/instalacao/inst-19-fork.png)

O seu Pull Request espera a revisão de alguém da equipe. Enquanto isso, siga para as etapas 7 e 8.

---

## 7. Python com uv

O **uv** instala o Python e as bibliotecas de cada projeto. Não baixe o Python separadamente.

**a) Instale o uv** no terminal do Ubuntu:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

![Terminal com a instalação do uv terminando em everything's installed](../img/instalacao/inst-14-uv-instalar.png)

**b) Feche e abra o terminal** e instale o Python do trainee:

```bash
uv --version
uv python install 3.12
uv run --python 3.12 python --version
```

![Terminal com o Python 3.12 instalado pelo uv](../img/instalacao/inst-15-python.png)

Para criar projetos e adicionar bibliotecas, siga as seções 5 a 7 do guia de [Python com uv](python-uv.md#7-criando-e-gerenciando-um-projeto-com-uv).

---

## 8. Docker

O Docker roda programas já prontos em caixas isoladas, os *containers*. Na trilha de SQL, o banco de dados roda assim.

!!! warning "Já usa o Docker Desktop com o WSL?"
    Então não instale de novo. Vá direto para o teste (c).

**a) Instale** no terminal do Ubuntu:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker $USER
```

**b) Reinicie o WSL.** Abra o PowerShell, rode `wsl --shutdown` e abra o Ubuntu de novo. Em Linux ou macOS, veja as [instruções do seu sistema](docker.md#passo-1-instalacao).

**c) Teste:**

```bash
docker run hello-world
```

![Terminal do docker run hello-world com a frase Hello from Docker marcada](../img/instalacao/inst-16-docker-hello.png)

**d) Suba um site de teste:**

```bash
mkdir -p ~/projetos/teste-docker
cd ~/projetos/teste-docker
code .
```

No VS Code, crie o arquivo `compose.yaml`:

```yaml
services:
  site:
    image: nginx:alpine
    ports:
      - "8080:80"
```

E, no terminal:

```bash
docker compose version
docker compose up -d
```

![Terminal do docker compose up com o container iniciado](../img/instalacao/inst-17-docker-compose.png)

Abra <http://localhost:8080>:

![Página Welcome to nginx no navegador](../img/instalacao/inst-18-docker-site.png)

Para desligar, rode `docker compose down`. Se algo falhar, veja [desafios comuns do Docker](docker.md#6-desafios-comuns-e-solucoes).

!!! success "Nivelamento concluído"
    Se a página abriu e o seu PR do pi-treino aparece como **Merged**, comece a primeira trilha da [jornada](https://github.com/Pijunior-TRAINEE#nossa-jornada). Para enviar os módulos, veja [como entregar](como-entregar.md).

---

## Sobre as imagens

- **WSL (etapa 1):** adaptadas da [documentação do WSL](https://learn.microsoft.com/windows/wsl/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) e da [documentação do VS Code](https://code.visualstudio.com/docs/remote/wsl-tutorial) ([CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)), © Microsoft. Marcações nossas.
- **VS Code (etapa 3):** telas da documentação do VS Code, com a mesma licença, e da página oficial de download.
- **GitHub (etapas 5 e 6):** capturas do próprio site, em dezembro de 2026.
- **Terminais (etapas 2, 4, 5, 7 e 8):** saída real dos comandos em um Ubuntu 24.04. Versões e nomes podem mudar.
