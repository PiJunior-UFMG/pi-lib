# Conexão Local com GitHub (HTTPS vs. SSH)

A conexão entre o computador do desenvolvedor e os servidores do **GitHub** exige um protocolo seguro de autenticação para validar sua identidade antes de permitir o envio (`push`) ou a atualização (`pull`) de códigos. Sem essa configuração, qualquer tentativa de sincronização remota resulta em falhas de permissão e bloqueio de acesso aos repositórios da equipe.

Para estabelecer esse vínculo, o GitHub disponibiliza dois protocolos distintos: **HTTPS** (baseado em tokens de acesso e gerenciadores de credenciais) e **SSH** (baseado em criptografia assimétrica com par de chaves). Dominar o funcionamento de ambos permite conectar sua máquina ao GitHub de forma segura e manter um fluxo contínuo de trabalho sem interrupções.

---

## 1. Introdução

Para configurar a comunicação remota de forma estruturada, é necessário compreender como a máquina local (*cliente*) prova sua identidade para o servidor remoto do GitHub (*host*). O processo ocorre por meio de uma etapa inicial de verificação (*handshake*) antes de qualquer transferência de arquivos.

Os pilares das conexões remotas incluem:

- **Protocolo HTTPS:** Comunicação sobre o protocolo web seguro (porta `443`). Exige a apresentação de um *Personal Access Token (PAT)* ou autenticação via navegador para validar cada operação remota.
- **Personal Access Token (PAT):** Credencial gerada no painel do GitHub que substitui a senha tradicional da conta em conexões HTTPS, possuindo escopo de permissões e prazo de validade definidos.
- **Protocolo SSH (*Secure Shell*):** Protocolo de rede criptografado (porta `22`) que autentica a máquina localmente por meio de criptografia assimétrica, dispensando o envio de senhas ou tokens pela rede.
- **Chave Privada (`id_ed25519`):** Arquivo criptográfico secreto armazenado exclusivamente no computador do desenvolvedor. Funciona como a assinatura digital da máquina e nunca deve ser compartilhada.
- **Chave Pública (`id_ed25519.pub`):** Arquivo criptográfico derivado da chave privada que é cadastrado na conta do GitHub para reconhecer e autorizar conexões vindas da sua máquina.
- **Agente SSH (`ssh-agent`):** Serviço executado em segundo plano no sistema operacional que mantém a chave privada carregada na memória durante a sessão do terminal.
- **URL Remota (`origin`):** Endereço salvo na configuração do repositório local que define qual protocolo (`https://...` ou `git@github.com:...`) será utilizado na comunicação com o GitHub.

```mermaid
flowchart LR
    pc["Computador Local (Terminal / Git)"]
    ssh["Conexão SSH<br>(Chave Privada + Chave Pública)"]
    https["Conexão HTTPS<br>(Token PAT / Credential Manager)"]
    gh["Servidor GitHub<br>(Repositório Remoto)"]

    pc -->|"git@github.com:..."| ssh
    pc -->|"[https://github.com/](https://github.com/)..."| https
    ssh -->|"Autenticação Criptográfica"| gh
    https -->|"Autenticação via Credencial"| gh
```

---

## 2. Pré-requisitos e Contexto

Antes de iniciar a configuração da conexão com o GitHub, os seguintes requisitos devem estar estabelecidos:

### Infraestrutura e Software

- Cliente **Git** instalado na máquina hospedeira (no Windows, recomenda-se o uso do **Git Bash**; no Linux e macOS, o terminal nativo já inclui o cliente **OpenSSH**).
- Acesso ao terminal do sistema operacional (Bash, Zsh, PowerShell ou terminal integrado do VS Code).

### Acessos e Permissões

- Conta ativa no [GitHub](https://github.com/) (caso ainda não possua, realize o cadastro gratuito em [github.com/signup](https://github.com/signup)) com acesso ao painel de configurações (*Settings*).
- Permissão de leitura e escrita (ou *Fork* próprio) no repositório remoto que será sincronizado.

### Conhecimento Prático Necessário

- Noções básicas de navegação entre diretórios e execução de comandos via linha de comando (CLI).
- Identidade local configurada no Git (`user.name` e `user.email`) correspondente ao e-mail da conta GitHub.

### Comparativo: Conexão HTTPS vs. Conexão SSH

| Critério | Conexão HTTPS | Conexão SSH |
| :--- | :--- | :--- |
| **Método de autenticação** | Personal Access Token (PAT) ou Git Credential Manager | Par de chaves criptográficas (pública + privada) |
| **Segurança** | Depende do armazenamento local e do prazo de expiração do token | Alta: a chave privada nunca trafega na rede e aceita senha extra (*passphrase*) |
| **Configuração inicial** | Rápida na primeira conexão, mas exige gerar e renovar tokens periodicamente | Única por máquina (gerar o par de chaves e cadastrar a `.pub` no GitHub) |
| **Praticidade no dia a dia** | Pode voltar a pedir credenciais se o token expirar ou o cache falhar | Automática e contínua em todas as operações de `push` e `pull` |
| **Porta de rede utilizada** | Porta `443` (padrão web, raramente bloqueada em firewalls) | Porta `22` (pode sofrer bloqueio em redes corporativas restritas) |
| **Recomendação Pi Júnior** | Alternativa para redes que bloqueiam SSH ou uso temporário | **Padrão recomendado** para conectar computadores pessoais ao GitHub |

---

## 3. Estruturação e Setup

Você pode conectar seu computador ao GitHub escolhendo **uma das duas opções** abaixo. A **Opção A (SSH)** é o padrão recomendado para uso contínuo; a **Opção B (HTTPS)** serve como alternativa rápida ou para redes com bloqueio de porta.

### Opção A: Conectando via SSH (Recomendado)

#### Passo 1: Verificar chaves existentes e gerar o par de chaves (`ssh-keygen`)

No terminal (Linux, macOS ou Git Bash no Windows), verifique se já existe um par de chaves na pasta `~/.ssh`:

```bash
ls -al ~/.ssh
```

Caso não existam arquivos `id_ed25519` e `id_ed25519.pub`, gere uma nova chave utilizando o algoritmo **Ed25519** vinculado ao e-mail da sua conta GitHub:

```bash
ssh-keygen -t ed25519 -C "seu-email@exemplo.com"
```

Responda às três solicitações no terminal:

1. **`Enter file in which to save the key (~/.ssh/id_ed25519):`** Pressione **Enter** para salvar no diretório padrão.
2. **`Enter passphrase (empty for no passphrase):`** Digite uma senha opcional para proteger a chave (os caracteres ficam ocultos ao digitar) ou pressione **Enter** para deixar sem senha.
3. **`Enter same passphrase again:`** Repita a senha ou pressione **Enter** novamente.

#### Passo 2: Iniciar o `ssh-agent` e adicionar a chave privada

Inicialize o agente SSH em segundo plano e registre sua chave privada na sessão atual (no Windows, execute estes comandos no **Git Bash**):

```bash
# 1. Inicia o serviço ssh-agent
eval "$(ssh-agent -s)"

# 2. Adiciona a chave privada ao agente
ssh-add ~/.ssh/id_ed25519
```

#### Passo 3: Cadastrar a chave pública na conta do GitHub

Exiba o conteúdo da sua **chave pública** (arquivo com extensão **`.pub`**) no terminal e copie toda a linha exibida:

```bash
cat ~/.ssh/id_ed25519.pub
```

*(Atalhos para copiar direto para a área de transferência: `clip < ~/.ssh/id_ed25519.pub` no Windows Git Bash, `pbcopy < ~/.ssh/id_ed25519.pub` no macOS ou `xclip -selection clipboard < ~/.ssh/id_ed25519.pub` no Linux).*

No navegador, conclua o cadastro no GitHub:

1. Acesse o [GitHub](https://github.com/), clique na sua **foto de perfil** (canto superior direito) e entre em **Settings**.
2. No menu lateral esquerdo, clique em **SSH and GPG keys** e depois em **New SSH key**.
3. Preencha o campo **Title** identificando o equipamento (ex.: `Notebook Pessoal`), mantenha **Key type** como `Authentication Key` e cole o texto copiado no campo **Key**.
4. Clique em **Add SSH key**.

#### Passo 4: Testar a conexão SSH

Valide se a autenticação entre o seu computador e o GitHub está funcionando:

```bash
ssh -T git@github.com
```

Na primeira execução, digite **`yes`** quando o terminal perguntar se deseja confiar na autenticidade do servidor. A resposta esperada é:

```text
Hi seu-usuario! You've successfully authenticated, but GitHub does not provide shell access.
```

---

### Opção B: Conectando via HTTPS (Token / Credential Manager)

Caso opte por conectar via **HTTPS**, lembre-se de que o GitHub não aceita mais a senha comum da conta no terminal.

#### Passo 1: Gerar um Personal Access Token (PAT)

1. No [GitHub](https://github.com/), acesse **Settings → Developer settings** (última opção do menu lateral esquerdo).
2. Clique em **Personal access tokens → Tokens (classic) → Generate new token (classic)**.
3. Defina um nome em **Note**, escolha o prazo de expiração (**Expiration**) e marque a caixa **`repo`** (acesso completo aos repositórios).
4. Clique em **Generate token** e **copie o código gerado imediatamente** (ele não será exibido novamente).

#### Passo 2: Autenticar na primeira operação remota

Ao executar o primeiro `git clone` ou `git push` usando uma URL `https://github.com/...`:

- **Com Git Credential Manager (padrão no Windows/macOS):** Uma janela do navegador será aberta automaticamente para autorizar a conexão com um clique.
- **No terminal Linux sem interface gráfica:** O terminal solicitará `Username` (seu usuário do GitHub) e `Password` — neste campo, **cole o Personal Access Token** gerado no Passo 1.

---

### Caminho de estudo recomendado

A equipe sugere seguir esta ordem na documentação oficial do GitHub para aprofundar o tema:

1. Ler o guia [About authentication to GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github) para revisar as recomendações oficiais de segurança.
2. Estudar a seção [Connecting to GitHub with SSH](https://docs.github.com/en/authentication/connecting-to-github-with-ssh) para aprender a gerenciar múltiplas chaves SSH no mesmo computador.
3. Consultar [Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) caso precise criar tokens com permissões restritas para automações.

---

## 4. Aplicação Prática

Com a conexão configurada, o fluxo integrado de sincronização entre o computador local e o GitHub ocorre de forma contínua por meio dos comandos de clonagem, atualização e envio.

```mermaid
sequenceDiagram
    participant PC as Computador Local
    participant GH as GitHub (Remoto)

    PC->>GH: git clone git@github.com:org/repo.git
    GH-->>PC: Baixa repositório via conexão autenticada
    PC->>GH: git pull origin main
    GH-->>PC: Sincroniza alterações recentes
    Note over PC: Edita arquivos, executa git add e git commit
    PC->>GH: git push origin main
    GH-->>PC: Valida chave SSH / Token e grava alterações
```

### Comandos Essenciais de Conexão e Sincronização

| Comando | O que faz |
| :--- | :--- |
| `ssh -T git@github.com` | Testa se a chave SSH do computador está autenticando corretamente no GitHub. |
| `git remote -v` | Exibe as URLs remotas configuradas no projeto e mostra se usam `SSH` ou `HTTPS`. |
| `git remote set-url origin <url>` | Altera o protocolo de conexão de um repositório já clonado (ex.: de HTTPS para SSH). |
| `git clone git@github.com:org/repo.git` | Clona um repositório do GitHub para o computador utilizando a conexão SSH. |
| `git pull origin <branch>` | Baixa e integra as alterações mais recentes do GitHub para o repositório local. |
| `git add .` | Prepara todos os arquivos criados ou modificados para o próximo registro. |
| `git commit -m "<mensagem>"` | Registra no histórico local o pacote de alterações preparadas. |
| `git push origin <branch>` | Envia os registros locais para o GitHub através da conexão configurada. |

---

## 5. Casos de Uso e Exemplos

Abaixo estão cenários práticos demonstrando como conectar o computador e manter a sincronização contínua com o GitHub.

### Exemplo 1: Fluxo Completo Conectado via SSH

No GitHub, clique no botão verde **`<> Code`**, selecione a aba **SSH**, copie o endereço (`git@github.com:...`) e execute o fluxo contínuo:

```bash
# 1. Clonar o repositório via SSH
git clone git@github.com:Pijunior-TRAINEE/trainee-SQL.git
cd trainee-SQL

# 2. Nos dias seguintes, antes de iniciar novas alterações, sincronize o repositório local
git pull origin main

# 3. Adicionar alterações, registrar e enviar ao GitHub sem pedir senha
git add .
git commit -m "docs: adiciona entrega da atividade"
git push origin main
```

### Exemplo 2: Clonando e Enviando Alterações via HTTPS

Caso esteja em uma rede que bloqueia a porta SSH (`22`), copie o endereço na aba **HTTPS** do botão **`<> Code`**:

```bash
# 1. Clonar o repositório via HTTPS
git clone [https://github.com/Pijunior-TRAINEE/trainee-SQL.git](https://github.com/Pijunior-TRAINEE/trainee-SQL.git)
cd trainee-SQL

# 2. Enviar alterações (ao solicitar senha no terminal, informe o Personal Access Token)
git add .
git commit -m "docs: atualiza documentacao"
git push origin main
```

### Exemplo 3: Migrar um Repositório já Clonado de HTTPS para SSH

Se você clonou um projeto via HTTPS anteriormente e deseja passar a usar sua chave SSH sem precisar baixar o repositório novamente:

```bash
# 1. Verificar o protocolo atual (exibirá [https://github.com/](https://github.com/)...)
git remote -v

# 2. Substituir a URL remota pelo endereço SSH
git remote set-url origin git@github.com:Pijunior-TRAINEE/trainee-SQL.git

# 3. Confirmar a alteração (exibirá git@github.com:...)
git remote -v
```

---

## 6. Desafios Comuns e Soluções

### Problema 1: Erro "Permission denied (publickey)" ao executar push, pull ou clone

**Causa:** O `ssh-agent` não está rodando ou não possui a chave privada carregada na sessão atual do terminal, ou a chave pública (`.pub`) não foi salva na conta do GitHub.

**Solução:** Inicie o agente SSH, carregue a chave privada e teste a conexão antes de repetir o comando:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
ssh -T git@github.com
```

### Problema 2: Erro "Support for password authentication was removed" no HTTPS

**Causa:** O repositório está configurado com URL **HTTPS** e foi digitada a senha comum da conta do GitHub no lugar de um *Personal Access Token*.

**Solução:** Gere um **Personal Access Token (PAT)** nas configurações do GitHub para usar como senha ou converta a conexão do repositório para SSH com `git remote set-url origin git@github.com:usuario/repositorio.git`.

### Problema 3: Erro "ssh: connect to host github.com port 22: Connection timed out"

**Causa:** A rede Wi-Fi ou firewall local (comum em redes universitárias ou corporativas) está bloqueando conexões de saída na porta `22` utilizada pelo SSH.

**Solução:** Utilize a conexão via **HTTPS** (`https://github.com/...`) ou configure o arquivo `~/.ssh/config` para conectar via SSH através da porta `443` (`ssh.github.com`).

---

## 7. Glossário de Termos

- **Agente SSH (`ssh-agent`):** Programa executado em segundo plano que armazena chaves privadas descriptografadas em memória durante a sessão do terminal.
- **Chave Privada:** Arquivo criptográfico secreto (`id_ed25519`) mantido exclusivamente no computador local para autenticar o usuário.
- **Chave Pública:** Arquivo criptográfico (`id_ed25519.pub`) compartilhado com o GitHub para validar a identidade da chave privada correspondente.
- **Handshake:** Processo inicial de negociação e verificação de identidade entre o cliente local e o servidor remoto antes da transferência de dados.
- **HTTPS:** Protocolo seguro de comunicação web utilizado pelo GitHub para conexões autenticadas por token ou navegador.
- **Origin:** Nome padrão atribuído ao repositório remoto principal vinculado a uma pasta local.
- **Personal Access Token (PAT):** Chave alfanumérica gerada no GitHub com permissões específicas para substituir senhas em conexões HTTPS.
- **SSH (*Secure Shell*):** Protocolo de rede criptografado utilizado para estabelecer comunicação segura entre dispositivos sem expor senhas.

---

## 8. Referências Principais

- Documentação Oficial GitHub — Conectando ao GitHub com SSH: <https://docs.github.com/en/authentication/connecting-to-github-with-ssh>
- Documentação Oficial GitHub — Gerenciando Personal Access Tokens (HTTPS): <https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens>
- Documentação Oficial GitHub — Solução de Problemas de SSH: <https://docs.github.com/en/authentication/troubleshooting-ssh>