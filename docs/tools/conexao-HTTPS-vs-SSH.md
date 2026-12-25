# Conectar ao GitHub (SSH e HTTPS)

!!! tip "Só quer instalar?"
    Siga a [etapa deste assunto no guia visual](instalacao-visual.md#5-chave-ssh-no-github), com um print por passo. Esta página traz a explicação completa.

Para enviar código, o GitHub precisa saber quem você é. A senha da conta **não funciona** no terminal: usa-se uma **chave SSH** ou um **token**, com HTTPS.

**Na Pi Júnior, use SSH.** A configuração é feita uma vez por computador e leva cerca de 5 minutos.

| O que você precisa | Onde está |
| :--- | :--- |
| Conectar pela primeira vez | [Configurar o SSH](#configurar-o-ssh) |
| Resolver um erro | [Erros comuns](#erros-comuns) |
| Trocar um repositório de HTTPS para SSH | [Trocar de HTTPS para SSH](#trocar-de-https-para-ssh) |
| Usar uma rede que bloqueia o SSH | [A porta 22 está bloqueada](#connection-timed-out-na-porta-22) |
| Entender a diferença entre os dois | [SSH ou HTTPS?](#ssh-ou-https) |

!!! warning "No Windows, use o terminal do Ubuntu"
    Rode todos os comandos no Ubuntu, dentro do [WSL](wsl-windows.md), e não no Git Bash nem no PowerShell. Uma chave criada no Windows não é encontrada pelo Ubuntu.

---

## Configurar o SSH

Antes, tenha uma [conta no GitHub](https://github.com/signup) e o [Git](git.md) instalado.

A chave SSH é um par de arquivos: a **privada** fica no seu computador e a **pública** é cadastrada no GitHub.

### 1. Verifique se já existe uma chave

```bash
ls ~/.ssh/id_ed25519.pub
```

Se o arquivo aparecer, vá para o passo 3. Se a resposta for `No such file or directory`, continue.

### 2. Crie a chave

```bash
ssh-keygen -t ed25519 -C "<SEU_EMAIL@EXEMPLO.COM>"
```

1. Na pergunta sobre o local do arquivo, aperte **Enter** para aceitar o padrão.
2. Escolha uma senha para a chave e repita. Nada aparece enquanto você digita; isso é normal. A senha é opcional, mas protege a chave se alguém acessar seu computador.

### 3. Copie a chave pública

```bash
cat ~/.ssh/id_ed25519.pub
```

Copie a linha inteira, que começa com `ssh-ed25519`.

!!! danger "Copie o arquivo certo"
    Compartilhe apenas o arquivo que termina em **`.pub`**. O `id_ed25519`, sem extensão, é a chave privada: nunca o envie a ninguém nem o coloque em um repositório.

### 4. Cadastre no GitHub

1. Abra [github.com/settings/keys](https://github.com/settings/keys) e clique em **New SSH key**.
2. Em **Title**, identifique o computador, como `Notebook - WSL`.
3. Mantenha **Key type** em `Authentication Key`, cole a chave em **Key** e clique em **Add SSH key**.

### 5. Teste

```bash
ssh -T git@github.com
```

Na primeira vez, o terminal pergunta se você confia no servidor. Compare o código exibido com as [chaves oficiais do GitHub](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) e digite `yes`.

!!! success "Pronto quando aparecer"
    ```text
    Hi <SEU_USUARIO>! You've successfully authenticated, but GitHub does not provide shell access.
    ```

Ao clonar, copie o endereço em **Code → SSH**. Ele começa com `git@github.com:`. O próximo passo é o guia de [GitHub](github.md).

??? tip "A senha da chave é pedida toda hora?"
    Guarde a chave na memória até fechar o terminal:

    ```bash
    eval "$(ssh-agent -s)"
    ssh-add ~/.ssh/id_ed25519
    ```

---

## Trocar de HTTPS para SSH

Não é preciso clonar de novo. Na pasta do projeto, veja o endereço atual:

```bash
git remote -v
```

Se ele começar com `https://`, troque e confira:

```bash
git remote set-url origin git@github.com:<DONO>/<REPOSITORIO>.git
git remote -v
```

`<DONO>` é o seu usuário, se você trabalha em um fork, ou a organização, se tem acesso direto ao repositório.

---

## Erros comuns

### Permission denied (publickey)

O GitHub não reconheceu sua chave. Confira, nesta ordem:

1. **A chave existe?** `ls ~/.ssh/id_ed25519.pub` deve mostrar o arquivo. No Windows, rode no Ubuntu. Se não existir, [crie a chave](#2-crie-a-chave).
2. **Ela está no GitHub?** Compare o resultado de `cat ~/.ssh/id_ed25519.pub` com as chaves em [github.com/settings/keys](https://github.com/settings/keys).
3. **O arquivo tem outro nome?** O SSH só procura os nomes padrão. Carregue o seu com `eval "$(ssh-agent -s)"` e `ssh-add ~/.ssh/<NOME_DA_CHAVE>`.

Depois, repita `ssh -T git@github.com`.

### O Git pede usuário e senha

O repositório foi clonado por HTTPS. [Troque para SSH](#trocar-de-https-para-ssh).

### Support for password authentication was removed

Você usou a senha da conta em um endereço HTTPS. [Troque para SSH](#trocar-de-https-para-ssh) ou use um [token](#usar-https-com-token).

### Permission to ... denied to ...

A conexão funciona, mas você não pode escrever nesse repositório. Em geral, é o oficial clonado no lugar do seu fork. Aponte para o fork:

```bash
git remote set-url origin git@github.com:<SEU_USUARIO>/<REPOSITORIO>.git
```

### Repository not found

O endereço está errado ou sua conta não tem acesso ao repositório privado. Confira o endereço com `git remote -v` e, se estiver certo, peça acesso ao líder do projeto.

### Connection timed out na porta 22

A mensagem completa é `ssh: connect to host github.com port 22: Connection timed out`. A rede bloqueia o SSH, o que é comum em universidades e empresas. Use o SSH pela porta 443. Abra o arquivo de configuração:

```bash
nano ~/.ssh/config
```

Cole o trecho abaixo, salve com `Ctrl + O` e **Enter**, e saia com `Ctrl + X`:

```text
Host github.com
    Hostname ssh.github.com
    Port 443
    User git
```

Teste com `ssh -T git@github.com`. Os endereços dos repositórios continuam os mesmos.

---

## Usar HTTPS com token

Use apenas se o SSH não funcionar nem pela porta 443, ou em um computador temporário.

1. No GitHub, abra **Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Clique em **Generate new token (classic)**, dê um nome, escolha um prazo curto e marque **`repo`**.
3. Clique em **Generate token** e copie o código. Ele não será exibido de novo.
4. Clone pelo endereço de **Code → HTTPS**:

    ```bash
    git clone https://github.com/<DONO>/<REPOSITORIO>.git
    ```

5. Quando o Git pedir `Username`, informe seu usuário. Em `Password`, cole o **token**.

!!! danger "O token vale como uma senha"
    Não o coloque em código, mensagens ou repositórios. Se ele vazar, apague-o na mesma página do GitHub.

---

## SSH ou HTTPS?

| Critério | SSH | HTTPS |
| :--- | :--- | :--- |
| **Como identifica você** | Par de chaves | Token de acesso (PAT) |
| **Configuração** | Uma vez por computador | Novo token sempre que o prazo vence |
| **No dia a dia** | Não pede usuário nem token | Pode pedir o token de novo |
| **Endereço** | `git@github.com:...` | `https://github.com/...` |
| **Porta** | 22, ou 443 com ajuste | 443 |
| **Na Pi Júnior** | **Padrão** | Alternativa |

```mermaid
flowchart LR
    PC[Seu computador] -->|"SSH: chave privada"| GH[GitHub]
    PC -->|"HTTPS: token"| GH
    GH --- K["Chave pública cadastrada<br/>na sua conta"]
```

---

## Referências

- [Conexão com o GitHub por SSH](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh)
- [Solução de problemas de SSH](https://docs.github.com/pt/authentication/troubleshooting-ssh)
- [SSH pela porta 443](https://docs.github.com/pt/authentication/troubleshooting-ssh/using-ssh-over-the-https-port)
- [Tokens de acesso pessoal](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
