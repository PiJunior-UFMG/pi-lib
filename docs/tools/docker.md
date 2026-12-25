# Docker

!!! tip "Só quer instalar?"
    Siga a [etapa deste assunto no guia visual](instalacao-visual.md#8-docker), com um print por passo. Esta página traz a explicação completa.

O Docker é uma plataforma de virtualização de nível de sistema
operacional projetada para criar, implantar e gerenciar aplicações
dentro de ambientes isolados conhecidos como containers. Seu principal
objetivo é resolver o clássico problema de inconsistência entre
ambientes ("funciona na minha máquina"), garantindo que uma aplicação
rode da mesma forma no ambiente de desenvolvimento, teste e produção.

Diferente das máquinas virtuais (VMs) tradicionais, que exigem a
emulação de um sistema operacional completo para cada aplicação, os
containers Docker compartilham o kernel do sistema operacional
hospedeiro. Isso torna o processo de virtualização muito mais leve,
rápido e eficiente em termos de consumo de recursos de infraestrutura.

------------------------------------------------------------------------

## 1. Introdução

Para compreender o Docker de forma estruturada, é necessário dominar
seus componentes fundamentais. A arquitetura baseia-se em um modelo
cliente-servidor onde o Docker Engine atua como o núcleo, gerenciando a
construção e execução dos containers.

Os pilares da tecnologia incluem:

-   **Imagem:** Um pacote estático e de leitura (*read-only*) que contém
    o código-fonte, bibliotecas, dependências e ferramentas necessárias
    para a aplicação funcionar. Funciona como um "molde" ou fotografia
    do ambiente.
-   **Container:** A instância em execução de uma imagem. É o ambiente
    isolado onde o processo da aplicação efetivamente ocorre. Múltiplos
    containers podem ser gerados a partir de uma única imagem. Uma regra
    importante: um container só continua ativo enquanto existir um
    processo rodando dentro dele; quando o processo termina, o container
    para.
-   **Dockerfile:** Um arquivo de texto puro contendo a "receita"
    (instruções passo a passo) para automatizar a criação de uma imagem.
-   **Registry:** Um repositório centralizado de imagens (ex.: Docker
    Hub). Permite o armazenamento e o compartilhamento de imagens
    prontas com a equipe ou comunidade.
-   **Docker Engine:** Parte do Docker que executa e gerencia os
    containers.
-   **Docker Desktop:** Aplicativo com interface gráfica que já inclui o
    Docker Engine. No trainee, não é necessário: usamos o Docker Engine
    pelo terminal.

``` mermaid
flowchart TD
    A[Cliente Docker / CLI] -->|Comunica via API| B(Docker Engine / Daemon)
    B -->|Baixa imagens| C[(Docker Registry / Hub)]
    B -->|Constrói| D[Imagens]
    D -->|Instancia| E[Containers]
    E -->|Executa| F[Processos da Aplicação]
```

------------------------------------------------------------------------

## 2. Pré-requisitos e Contexto

Antes de iniciar a estruturação de um ambiente Dockerizado, os seguintes
requisitos e conhecimentos devem estar estabelecidos:

### Infraestrutura e Software

-   No Windows, [WSL](wsl-windows.md) com Ubuntu, obrigatório no trainee.
    Todos os comandos são executados no terminal do Ubuntu.
-   Acesso ao terminal (Bash ou Zsh). A instalação do Docker está na
    seção 3.

### Acessos e Permissões

-   Privilégios de administrador (`root` ou `sudo`) na máquina para
    execução inicial e configuração de grupos de usuário.
-   Conta no Docker Hub apenas para publicar imagens. Ela não é
    necessária no nivelamento.

### Conhecimento Prévio Necessário

-   Noções básicas de navegação e manipulação de arquivos via linha de
    comando (CLI).
-   Nenhum conhecimento prévio de redes. O essencial sobre portas está na
    seção 3.

### Comparativo: Máquina Virtual vs. Container

  | **Critério** | **Máquina Virtual** | **Container** |
|---|---|---|
| **Sistema Operacional** | Tem um sistema operacional completo próprio | Usa o sistema operacional da máquina hospedeira |
| **Peso** | Mais pesada | Mais leve |
| **Isolamento** | Total | Isolado dos outros processos, mas compartilha o kernel do sistema |

## 3. Estruturação e Setup

O processo de implementação inicia-se com a validação do ambiente e a
posterior criação da primeira "receita" de infraestrutura (o
Dockerfile).

### Passo 1: Instalação

Instale o **Docker Engine** e o **Docker Compose** pelo terminal.

=== "Windows com WSL"

    No terminal do **Ubuntu**:

    ```bash
    sudo apt update
    sudo apt install -y docker.io docker-compose-v2
    sudo usermod -aG docker $USER
    ```

    O último comando permite usar o Docker sem `sudo`. Para ele valer, abra o **PowerShell**, rode `wsl --shutdown` e abra o Ubuntu de novo.

    Se o Docker não estiver ativo, inicie o serviço no Ubuntu:

    ```bash
    sudo service docker start
    ```

=== "Linux (Ubuntu)"

    ```bash
    sudo apt update
    sudo apt install -y docker.io docker-compose-v2
    sudo usermod -aG docker $USER
    sudo systemctl enable --now docker
    ```

    Encerre a sessão e entre de novo, para usar o Docker sem `sudo`. Em outras distribuições, siga a [documentação oficial](https://docs.docker.com/engine/install/).

=== "macOS"

    Com o [Homebrew](https://brew.sh/):

    ```bash
    brew install docker docker-compose colima
    colima start
    ```

    Se `docker compose version` não funcionar, siga as instruções exibidas pelo Homebrew ao final da instalação.

!!! warning "Escolha uma instalação só"
    Se você já usa o Docker Desktop com a integração do WSL ativada, não instale o Docker de novo no Ubuntu.

### Passo 2: Validação da Instalação

Para garantir que o Docker Engine está operando corretamente e capaz de
se comunicar com o Registry padrão (Docker Hub), execute o comando de
teste oficial:

``` bash
docker run hello-world
```

Se a instalação estiver correta, este comando fará o download de uma
imagem de teste, criará um container, exibirá uma mensagem de sucesso no
terminal e será encerrado.

Confira também o Compose, usado nas trilhas para subir bancos de dados:

``` bash
docker compose version
```

### Portas: como acessar o que está no container

Uma **porta** é um número que identifica um programa na máquina. O
endereço `localhost:8080` significa "o programa que atende na porta 8080
deste computador".

O container é isolado, e suas portas não ficam acessíveis de fora. Para
liberar uma, ligue uma porta do computador a uma porta do container:

``` text
-p 8080:80
   │    └── porta dentro do container
   └─────── porta no seu computador
```

Cada porta do computador só pode ser usada por um programa por vez.

### Teste completo: um site em container

Este teste confirma que o Docker, o Compose e as portas funcionam.

**1.** Crie uma pasta e abra-a no VS Code:

``` bash
mkdir -p ~/projetos/teste-docker
cd ~/projetos/teste-docker
code .
```

**2.** Crie o arquivo `compose.yaml`:

``` yaml
services:
  site:
    image: nginx:alpine
    ports:
      - "8080:80"
```

**3.** No terminal, suba o container e confira se ele está ativo:

``` bash
docker compose up -d
docker compose ps
```

**4.** Abra <http://localhost:8080> no navegador. Deve aparecer a página
**Welcome to nginx!**. No Windows, o navegador acessa o container do WSL
pelo mesmo endereço.

**5.** Ao terminar, remova o container:

``` bash
docker compose down
```

!!! success "Nivelamento concluído"
    Se a página apareceu, seu Docker está pronto para as trilhas. O
    restante deste guia serve para quando você precisar criar as próprias
    imagens.

### Passo 3: Criação do Dockerfile

Na raiz do seu projeto, crie um arquivo com o nome exato de `Dockerfile`
(sem extensão). Este arquivo ditará como a imagem da sua aplicação será
montada.

``` dockerfile
# Define a imagem base a ser utilizada
FROM ubuntu:latest

# Executa comandos de atualização no sistema isolado
RUN apt-get update && apt-get install -y curl

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Comando padrão que manterá o container em execução
CMD ["bash"]
```

### Caminho de estudo recomendado

A equipe sugere seguir esta ordem no site oficial
(<https://docs.docker.com/get-started/>):

1.  Ler a página **What is Docker?**. As primeiras partes bastam. A
    parte sobre a arquitetura do Docker pode ficar para depois.
2.  Estudar a seção **Docker concepts → The basics**. Ela explica
    container, imagem, registry e Docker Compose, e ensina a criar um
    repositório no Docker Hub e enviar uma imagem. Cada página tem um
    vídeo, caso você prefira assistir a ler. Esta parte é essencial.
3.  Depois, você pode aprofundar-se nos outros tópicos disponíveis nesse
    link.

------------------------------------------------------------------------

## 4. Aplicação Prática

No fluxo de trabalho diário de desenvolvimento e operações, a interação
com o Docker ocorre primordialmente através da Interface de Linha de
Comando (CLI). O ciclo de vida de um container depende de processos
ativos; se o processo principal de um container for concluído ou
interrompido, o container será desligado.

``` mermaid
sequenceDiagram
    participant Dev as Desenvolvedor
    participant CLI as Docker CLI
    participant Engine as Docker Engine

    Dev->>CLI: docker build -t .
    CLI->>Engine: Processa Dockerfile
    Engine-->>Dev: Imagem Criada

    Dev->>CLI: docker run
    CLI->>Engine: Inicia Container isolado
    Engine-->>Dev: Container em execução
```

### Comandos Essenciais de Gestão Diária

  -----------------------------------------------------------------------
  Comando                             O que faz
  ----------------------------------- -----------------------------------
  `docker run hello-world`            Cria e executa um container de
                                      teste para confirmar a instalação.

  `docker run -it ubuntu bash`        Cria e executa um container Ubuntu
                                      interativo, abrindo o terminal
                                      (bash).

  `docker ps`                         Lista os containers que estão
                                      atualmente em execução.

  `docker ps -a`                      Lista todos os containers da
                                      máquina, incluindo os parados ou
                                      que falharam.

  `docker stop <ID>`                  Interrompe graciosamente a execução
                                      de um container ativo.

  `docker start <ID>`                 Reinicia a execução de um container
                                      que estava parado.

  `docker exec -it <ID> bash`         Abre um terminal interativo dentro
                                      de um container que já está
                                      rodando, permitindo investigar o
                                      ambiente interno sem pará-lo.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Casos de Uso e Exemplos

Abaixo estão cenários práticos de como o Docker resolve problemas
operacionais de forma isolada e previsível.

### Exemplo 1: Ambiente de testes limpo com Ubuntu interativo

Muitas vezes é necessário testar comandos em um sistema operacional
específico sem afetar a máquina física:

``` bash
# A flag -it (interativo e alocação de TTY) permite que o terminal não feche.
docker run -it ubuntu bash
```

### Exemplo 2: Execução de um banco de dados temporário

Para desenvolver aplicações sem instalações complexas na máquina host:

``` bash
# Executa um container do PostgreSQL em segundo plano (-d) e expõe a porta 5432.
docker run -d --name meu-postgres -p 5432:5432 -e POSTGRES_PASSWORD=senha_segura postgres
```

### Exemplo 3: Envio da imagem para um Registry (Docker Hub)

Após construir a aplicação, o deploy exige enviar a imagem final para um
registro:

``` bash
# 1. Autenticar no Docker Hub
docker login

# 2. Renomear (tagear) a imagem com o padrão do usuário
docker tag minha-app:latest meu-usuario/minha-app:v1.0

# 3. Enviar para a nuvem
docker push meu-usuario/minha-app:v1.0
```

------------------------------------------------------------------------

## 6. Desafios Comuns e Soluções

### Problema 1: O Container inicia e para (morre) imediatamente

**Causa:** Um container Docker só permanece ativo enquanto houver um
processo rodando em primeiro plano (*foreground*) dentro dele. Se o
comando padrão da imagem for apenas um script que termina rapidamente, o
container é encerrado.

**Solução:** Garanta que o `CMD` no seu Dockerfile chame um serviço
contínuo (como um servidor web) ou execute o container com uma flag
interativa (`-it`) caso precise que ele aguarde comandos.

### Problema 2: Erro "Permission denied" ao executar comandos do Docker

**Causa:** O Docker Daemon (Engine) se comunica via soquetes do Unix que
exigem privilégios de administrador (`root`).

**Solução:** Execute utilizando `sudo` ou adicione seu usuário padrão ao
grupo `docker`:

``` bash
sudo usermod -aG docker $USER
```

Em seguida, reinicie a sessão. No WSL, rode `wsl --shutdown` no
PowerShell e abra o Ubuntu de novo.

### Problema 3: "Cannot connect to the Docker daemon"

**Causa:** o serviço do Docker está parado. No WSL, isso pode acontecer
depois de reiniciar o Windows.

**Solução:** inicie o serviço com `sudo service docker start`. No macOS,
use `colima start`.

### Problema 4: Erro "Port is already allocated" ou "Address already in use"

**Causa:** A porta da máquina hospedeira mapeada com a flag `-p` já está
sendo utilizada por outra aplicação ou container.

**Solução:** Pare a aplicação concorrente ou altere o mapeamento (ex.:
de `-p 80:80` para `-p 8080:80`).

------------------------------------------------------------------------

## 7. Glossário de Termos

-   **Container:** Ambiente isolado que executa uma aplicação a partir
    de uma imagem.
-   **Docker Compose:** Ferramenta para gerenciar múltiplos containers
    simultaneamente.
-   **Docker Hub:** Registry público oficial para armazenamento de
    imagens Docker.
-   **Kernel:** Núcleo do sistema operacional compartilhado entre o
    container e a máquina hospedeira.
-   **Registry:** Serviço de distribuição e armazenamento de imagens.
-   **WSL 2:** Subsistema do Windows para Linux. No trainee, é onde o
    Docker é instalado no Windows.

------------------------------------------------------------------------

## 8. Referências Principais

-   **Documentação Oficial - Guia Inicial:**
    <https://docs.docker.com/get-started/>
-   **Manuais e Conceitos Docker:** <https://docs.docker.com/>
-   **Guia prático da DIO:** <https://www.dio.me/>