# GitHub Actions: CI, testes e deploy

Guia para automatizar lint, testes, build e deploy com o GitHub Actions, e para controlar essas automações pelo terminal com o `gh`. O exemplo principal é um deploy de site estático numa VPS por `rsync`, como o usado num projeto da Pi Júnior.

!!! warning "Rascunho"
    Esta página é uma **primeira versão para estudo**, ainda sem revisão técnica aprofundada. Use-a como mapa do assunto e confira os detalhes na [documentação oficial](#7-referencias) antes de aplicar num projeto de cliente. Correções são bem-vindas por PR.

---

## 1. Introdução

**CI** (*Continuous Integration*, integração contínua) é rodar verificações automáticas, como lint, testes e build, a cada mudança enviada ao repositório. O objetivo é descobrir o erro no PR, antes do merge, e não em produção.

**CD** (*Continuous Delivery/Deployment*, entrega contínua) é o passo seguinte: quando a mudança entra na branch principal e as verificações passam, a publicação acontece sozinha.

O **GitHub Actions** é o serviço do GitHub que executa essas automações. Você descreve o que deve acontecer num arquivo YAML dentro do repositório, e o GitHub roda isso em máquinas temporárias a cada evento (push, PR, clique manual).

```mermaid
flowchart LR
    A[Branch de trabalho] -->|abre PR| B[CI: lint + testes + build]
    B -->|vermelho| A
    B -->|verde + revisão| C[Merge no main]
    C --> D[CI de novo no main]
    D -->|verde| E[CD: deploy automático]
```

### Vocabulário

| Termo | O que é | No arquivo |
|---|---|---|
| **Workflow** | Uma automação completa. Um arquivo `.yml` em `.github/workflows/` | o arquivo inteiro |
| **Evento** (*trigger*) | O que dispara o workflow: push, PR, horário, clique manual | `on:` |
| **Job** | Um grupo de passos que roda numa mesma máquina. Jobs diferentes rodam em paralelo, a não ser que um dependa do outro | `jobs:` |
| **Step** | Um comando (`run:`) ou uma action pronta (`uses:`) | `steps:` |
| **Runner** | A máquina temporária que executa o job. Ela é criada do zero e apagada no fim | `runs-on:` |
| **Action** | Um passo pronto e reutilizável, publicado por alguém (ex.: `actions/checkout`) | `uses:` |
| **Artifact** | Um arquivo gerado num job e guardado para outro job ou para download | `upload-artifact` |
| **Secret** | Valor sigiloso (chave, token). Criptografado e escondido nos logs | `${{ secrets.NOME }}` |
| **Variable** | Valor de configuração não sigiloso (domínio, usuário) | `${{ vars.NOME }}` |
| **Environment** | Uma "caixa" de secrets e variables com regras de acesso (ex.: só o `main`) | `environment:` |

## 2. Pré-requisitos

- Git e GitHub no nível dos guias [Git: Fundamentos](git.md) e [GitHub: Colaboração e Code Review](github.md), em especial o fluxo de branch, PR e merge.
- [Chave SSH](conexao-HTTPS-vs-SSH.md) e noções do [terminal Bash](terminal-bash.md).
- Para os exemplos em Python, o [uv](python-uv.md).
- Para o deploy em VPS: acesso SSH com `sudo` ao servidor e **permissão de admin** no repositório, porque só admins criam environments e secrets.
- O **GitHub CLI (`gh`)** instalado e autenticado (seção 3.3).

## 3. Configuração

### 3.1. Anatomia de um workflow

O arquivo fica em `.github/workflows/<nome>.yml`. Exemplo mínimo comentado:

```yaml
name: CI                         # nome que aparece na aba Actions

on:                              # quando rodar
  push:
    branches: [main]             # a cada push no main
  pull_request:                  # a cada PR (e a cada novo commit no PR)
  workflow_dispatch:             # botão "Run workflow" e `gh workflow run`

permissions:
  contents: read                 # o token do workflow só lê o repositório

jobs:
  testes:                        # id do job (usado em `needs:`)
    name: Lint e testes          # nome exibido
    runs-on: ubuntu-latest       # tipo de máquina
    steps:
      - uses: actions/checkout@v4          # baixa o código do commit
      - uses: astral-sh/setup-uv@v6        # instala o uv
      - run: uv sync --locked              # instala as dependências do uv.lock
      - run: uv run ruff check .           # lint
      - run: uv run --with pytest python -m pytest tests/
```

Regras que costumam confundir:

- A indentação é de **2 espaços**, sem tabulação, como em todo YAML.
- Se qualquer comando terminar com erro (código de saída diferente de zero), o step falha, o job falha e o PR fica com um ❌.
- Cada job começa numa máquina limpa. Se o job B precisa de um arquivo gerado pelo job A, use `needs:` e um *artifact* (seção 5.2).
- `if:` decide se um job ou step roda. Exemplo: `if: github.ref == 'refs/heads/main'` faz o deploy rodar só no `main`.

### 3.2. Secrets, variables e environments

**O problema:** para publicar numa VPS, o GitHub precisa "entrar" nela, e para isso precisa de uma chave. A chave não pode ficar no código: qualquer pessoa com acesso ao repositório a veria, e ela ficaria para sempre no histórico do Git.

**A solução** é guardar a chave como **secret** no GitHub.

- Depois de salvo, o valor **não pode ser lido de volta** pela interface, nem pelo admin. Só dá para substituir ou apagar.
- O workflow recebe o valor na hora de rodar, e o GitHub troca por `***` se ele aparecer no log.
- **Variables** funcionam igual, mas não são sigilosas: servem para configuração (domínio, usuário) e aparecem nos logs.

Secrets e variables podem ficar em três níveis:

| Nível | Quem enxerga | Quando usar |
|---|---|---|
| Organização | Repositórios escolhidos da organização | Um token usado por vários projetos |
| Repositório | Qualquer workflow do repositório, inclusive de branches de trabalho | Valores sem risco, como uma URL de teste |
| **Environment** | Só os jobs que declaram `environment: <nome>` e passam nas regras dele | **Chaves de deploy** |

Um **environment** é uma caixa com regras de acesso. A regra mais útil é a de branch: com "só o `main`", um PR (mesmo de alguém da equipe) roda os testes, mas **não recebe a chave**. Assim, só é possível publicar passando pelo merge. Também é possível exigir aprovação manual de um revisor antes de cada deploy.

!!! danger "Nunca"
    - Coloque chave, token ou senha no YAML, no código ou na descrição do PR.
    - Imprima um secret com `echo` para "conferir". Se ele vazar, gere outro.
    - Use a mesma chave para deploy e para o seu acesso pessoal. Crie uma chave só para o workflow.

### 3.3. Instalar e autenticar o `gh`

O `gh` é o GitHub CLI: faz pelo terminal quase tudo que a interface faz, incluindo PRs, workflows e secrets.

```bash
# Ubuntu / WSL: instruções atualizadas em https://github.com/cli/cli/blob/trunk/docs/install_linux.md
sudo apt install gh

gh auth login        # escolha GitHub.com, SSH e login pelo navegador
gh auth status       # confere a conta ativa
```

Dentro da pasta de um repositório clonado, o `gh` descobre sozinho qual é o repositório. Fora dela, use `--repo <ORG>/<REPO>`.

## 4. Utilização

### 4.1. O fluxo do dia a dia

```mermaid
sequenceDiagram
    participant Dev as Você
    participant GH as GitHub
    participant CI as Actions
    participant VPS as Servidor
    Dev->>GH: git push da branch + gh pr create
    GH->>CI: evento pull_request
    CI-->>GH: ✅ ou ❌ nos checks do PR
    Dev->>GH: revisão + gh pr merge
    GH->>CI: evento push no main
    CI->>CI: lint + testes + build
    CI->>VPS: deploy (só no main, com o secret do environment)
    CI-->>GH: ✅ deploy concluído
```

Na prática:

```bash
git switch -c feat/minha-mudanca
# ... edita, testa localmente ...
git push -u origin feat/minha-mudanca
gh pr create --fill              # abre o PR com o título e a mensagem do commit
gh pr checks --watch             # acompanha o CI até terminar
gh pr merge --merge              # depois da revisão e com o CI verde
```

### 4.2. Controlar workflows pelo `gh`

| Para quê | Comando |
|---|---|
| Listar os workflows do repositório | `gh workflow list` |
| Rodar um workflow manualmente (precisa de `workflow_dispatch`) | `gh workflow run CI --ref main` |
| Pausar ou reativar um workflow | `gh workflow disable CI` / `gh workflow enable CI` |
| Últimas execuções | `gh run list --limit 10` |
| Execuções de uma branch | `gh run list --branch main --workflow CI` |
| Acompanhar uma execução ao vivo | `gh run watch <ID>` |
| Ver o resumo de uma execução | `gh run view <ID>` |
| **Ver só o log do que falhou** | `gh run view <ID> --log-failed` |
| Rodar de novo só os jobs que falharam | `gh run rerun <ID> --failed` |
| Cancelar uma execução | `gh run cancel <ID>` |
| Baixar os artifacts | `gh run download <ID>` |
| Checks do PR atual | `gh pr checks` (com `--watch` para esperar) |
| Abrir a execução no navegador | `gh run view <ID> --web` |

O `<ID>` aparece no `gh run list`. Truque para pegar o da execução mais recente:

```bash
gh run watch "$(gh run list --workflow CI --limit 1 --json databaseId -q '.[0].databaseId')"
```

### 4.3. Secrets, variables e environments pelo `gh`

| Para quê | Comando |
|---|---|
| Listar secrets do repositório / de um environment | `gh secret list` / `gh secret list --env <ENV>` |
| Criar ou trocar um secret a partir de um arquivo | `gh secret set NOME --env <ENV> < arquivo` |
| Criar ou trocar um secret digitando (não fica no histórico do shell) | `gh secret set NOME --env <ENV>` e cole o valor |
| Apagar um secret | `gh secret delete NOME --env <ENV>` |
| Criar ou trocar uma variable | `gh variable set NOME --env <ENV> --body "valor"` |
| Listar variables (mostra os valores) | `gh variable list --env <ENV>` |
| Listar environments | `gh api repos/<ORG>/<REPO>/environments -q '.environments[].name'` |

Não existe `gh environment create`. Environments são criados pela API, com `gh api` (exemplo completo na seção 5.3).

### 4.4. Proteger a branch principal

Sem proteção, alguém pode dar merge com o CI vermelho ou fazer push direto no `main`. Em **Settings → Branches** (ou **Rules → Rulesets**), crie uma regra para o `main` com:

- **Require a pull request before merging**: nada entra sem PR.
- **Require status checks to pass**: escolha os jobs do CI (ex.: "Lint e testes" e "Build da documentação"). O botão de merge fica bloqueado enquanto eles não passarem.

!!! note "Plano da organização"
    Em repositórios **privados**, a proteção de branch pode exigir um plano pago do GitHub. Se a opção não aparecer, combine a regra com a equipe: PR com CI vermelho não é mergeado.

## 5. Exemplos

### 5.1. CI de Python com uv: lint e testes

```yaml
jobs:
  qualidade:
    name: Lint e testes
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
        with:
          enable-cache: true                 # reaproveita downloads entre execuções
      - run: uv sync --locked                # falha se o uv.lock estiver desatualizado
      - run: uv run --no-sync ruff check .
      - run: uv run --no-sync --with pytest python -m pytest tests/ -v
```

- `--locked` garante que o CI usa exatamente as versões do `uv.lock`. Se alguém mudou o `pyproject.toml` e esqueceu o lock, o CI avisa.
- `python -m pytest` (e não só `pytest`) coloca a raiz do projeto no caminho de importação. Sem isso, `import app` costuma falhar.

### 5.2. Build estrito do MkDocs e artifact

```yaml
  docs:
    name: Build da documentação
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v6
      - run: uv sync --locked --only-dev     # só o grupo dev (mkdocs)
      - run: uv run --no-sync mkdocs build --strict --site-dir site
      - uses: actions/upload-artifact@v4
        with:
          name: site
          path: site/
          retention-days: 7
```

O `--strict` transforma qualquer aviso (link quebrado, página fora do `nav`) em erro. O artifact `site` fica disponível para o job de deploy e para download por 7 dias.

### 5.3. Deploy de site estático numa VPS com rsync

**Por que rsync:** um site gerado (MkDocs, React buildado etc.) é só uma pasta de arquivos. O `rsync` envia apenas o que mudou, apaga do servidor o que saiu e pode trocar os arquivos só no fim da transferência, sem deixar o site pela metade. Não precisa de Docker, de agente nem do repositório no servidor.

```text
push no main ──> Actions ──build──> site/ ──rsync por SSH──> deploy@VPS ──rrsync──> /var/www/<SITE>
```

**A ideia de segurança:** criamos na VPS um usuário só para o deploy, cuja chave **só consegue escrever numa pasta**. Isso é feito com o `rrsync` (*restricted rsync*), que já vem com o pacote `rsync` em distribuições recentes (Debian 12+, Ubuntu 22.04+). Se a chave vazar, o estrago máximo é trocarem os arquivos do site: ela não abre terminal, não lê nada e não sai da pasta.

#### Roteiro

Rode na sua máquina, dentro da pasta do repositório. O passo 2 usa `ssh` porque o `gh` não acessa servidores; o resto é `gh`.

**0. Variáveis**

```bash
DOMINIO=<DOMINIO_DO_SITE>        # ex.: docs.exemplo.com.br
VPS=<ALIAS_SSH_DA_VPS>           # o Host do seu ~/.ssh/config
REPO=<ORG>/<REPO>
PASTA=/var/www/<SITE>
```

**1. Gerar uma chave só para o workflow**

```bash
ssh-keygen -t ed25519 -N "" -f deploykey -C github-actions-deploy
```

Ela fica sem senha porque o workflow não tem como digitá-la. A proteção vem da restrição do passo 2 e do environment.

**2. Criar o usuário de deploy na VPS e liberar a chave**

```bash
ssh $VPS "id deploy || sudo useradd --system --create-home --home-dir /var/lib/deploy --shell /bin/sh deploy
sudo install -d -o deploy -g deploy -m 700 /var/lib/deploy/.ssh
echo 'restrict,command=\"/usr/bin/rrsync -wo $PASTA\" $(cat deploykey.pub)' | sudo tee /var/lib/deploy/.ssh/authorized_keys
sudo chown deploy:deploy /var/lib/deploy/.ssh/authorized_keys
sudo chmod 600 /var/lib/deploy/.ssh/authorized_keys
sudo install -d -o deploy -g deploy -m 755 $PASTA"
```

- `restrict`: desliga terminal, redirecionamento de portas e afins para essa chave.
- `command="/usr/bin/rrsync -wo <pasta>"`: qualquer comando que a chave tente rodar vira um rsync preso à pasta. O `-wo` (*write-only*) proíbe leitura.

**3. Pegar a identidade da VPS**

```bash
echo "$DOMINIO $(ssh $VPS cat /etc/ssh/ssh_host_ed25519_key.pub | cut -d' ' -f1-2)" > known_hosts
```

O workflow usa esse arquivo para ter certeza de que está falando com a sua VPS, e não com um impostor no meio do caminho. Pegue a chave por um canal que você já confia (o seu `ssh`), e não com `ssh-keyscan` dentro do workflow.

**4. Criar o environment liberado só para o `main`**

```bash
gh api -X PUT repos/$REPO/environments/deploy-vps \
  -F 'deployment_branch_policy[protected_branches]=false' \
  -F 'deployment_branch_policy[custom_branch_policies]=true'
gh api -X POST repos/$REPO/environments/deploy-vps/deployment-branch-policies \
  -f name=main -f type=branch
```

Se o environment já existir, o segundo comando avisa que a regra é duplicada. Pode ignorar.

**5. Cadastrar secrets e variables**

```bash
gh secret set DEPLOY_SSH_KEY --env deploy-vps < deploykey
gh secret set DEPLOY_KNOWN_HOSTS --env deploy-vps < known_hosts
gh variable set DEPLOY_HOST --env deploy-vps --body "$DOMINIO"
gh variable set DEPLOY_USER --env deploy-vps --body deploy
```

**6. Testar a restrição antes de confiar nela**

```bash
SSH="ssh -i deploykey -o IdentitiesOnly=yes -o UserKnownHostsFile=known_hosts -o StrictHostKeyChecking=yes"
rsync -rlptz --delete-after --delay-updates -e "$SSH" site/ deploy@$DOMINIO:/   # deve funcionar
$SSH deploy@$DOMINIO id                                                          # deve falhar: "does not run rsync"
rsync -e "$SSH" deploy@$DOMINIO:/index.html /tmp/x                               # deve falhar: "write-only"
```

**7. Apagar a chave local e rodar o workflow**

```bash
shred -u deploykey               # a chave privada passa a existir só no GitHub
gh workflow run CI --ref main
gh run watch "$(gh run list --workflow CI --limit 1 --json databaseId -q '.[0].databaseId')"
```

#### O job de deploy

Ele entra no mesmo workflow das seções 5.1 e 5.2:

```yaml
  deploy:
    name: Deploy na VPS
    needs: [qualidade, docs]                 # só roda se lint, testes e build passarem
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    runs-on: ubuntu-latest
    environment:
      name: deploy-vps                       # abre a "caixa" (só funciona no main)
      url: https://${{ vars.DEPLOY_HOST }}
    concurrency:
      group: deploy                          # um deploy por vez, sem cancelar o que está rodando
      cancel-in-progress: false
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: site
          path: site

      - name: Configurar SSH
        env:
          SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: ${{ secrets.DEPLOY_KNOWN_HOSTS }}
        run: |
          install -d -m 700 ~/.ssh
          printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy_key
          chmod 600 ~/.ssh/deploy_key
          printf '%s\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts

      - name: rsync
        env:
          DEPLOY_HOST: ${{ vars.DEPLOY_HOST }}
          DEPLOY_USER: ${{ vars.DEPLOY_USER }}
        run: |
          rsync -rlptz --delete-after --delay-updates --stats \
            -e "ssh -i ~/.ssh/deploy_key -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o BatchMode=yes" \
            site/ "$DEPLOY_USER@$DEPLOY_HOST:/"

      - name: Conferir se o site responde
        env:
          DEPLOY_HOST: ${{ vars.DEPLOY_HOST }}
        run: test "$(curl -s -o /dev/null -w '%{http_code}' "https://$DEPLOY_HOST/")" = "200"

      - name: Apagar a chave
        if: always()
        run: rm -f ~/.ssh/deploy_key
```

| Opção do rsync | Para quê |
|---|---|
| `-rlpt` | Copia pastas, links, permissões e datas (sem tentar trocar o dono, que o usuário de deploy não pode) |
| `-z` | Comprime durante o envio |
| `--delete-after` | Apaga do servidor os arquivos que saíram do site, depois da transferência |
| `--delay-updates` | Grava os arquivos novos em local temporário e troca todos no fim |
| `site/ ... :/` | A barra no fim de `site/` envia o **conteúdo** da pasta. O destino `/` é a raiz da pasta liberada pelo `rrsync` |

Se o site fica atrás de login, a página inicial responde com redirecionamento (`302`) em vez de `200`. Ajuste o teste do último passo.

#### Manutenção

| Situação | O que fazer |
|---|---|
| Trocar a chave | Passos 1, 2, o primeiro comando do 5 e o 7 |
| Revogar o acesso já | `ssh $VPS "sudo rm /var/lib/deploy/.ssh/authorized_keys"` |
| Mudar de VPS ou de domínio | Passos 2 e 3 na nova máquina, depois atualize `DEPLOY_HOST` e `DEPLOY_KNOWN_HOSTS` |
| Forçar um deploy sem commit novo | `gh workflow run CI --ref main` |

### 5.4. Publicar no GitHub Pages

Quando o site pode ser público, o GitHub Pages dispensa VPS e chaves. O próprio pi-lib é publicado assim, com `mkdocs gh-deploy` (veja `.github/workflows/deploy.yml` no repositório e o guia de [MkDocs](docs.md)). Em repositórios privados, o site do Pages continua **público**, a menos que a organização tenha um plano que permita restringir o acesso.

## 6. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| O workflow não aparece na aba Actions | O arquivo não está em `.github/workflows/` ou tem erro de YAML | Confira o caminho e valide com o [actionlint](https://github.com/rhysd/actionlint) |
| `gh workflow run` diz que não há `workflow_dispatch` | O evento não está no `on:` **da branch padrão** | Adicione `workflow_dispatch:` e faça merge no `main` |
| O deploy aparece como *skipped* no PR | É o esperado: o `if:` limita o deploy ao `main` | Nada a fazer |
| Secret vazio no job | O job não declarou o `environment:` certo, ou a branch não passa na regra do environment | Confira o nome em `environment:` e a regra em **Settings → Environments** |
| `Permission denied (publickey)` | A chave do secret não bate com a do `authorized_keys`, ou o secret foi colado com quebra de linha errada | Gere de novo e cadastre com `gh secret set ... < arquivo` |
| `Host key verification failed` | O `KNOWN_HOSTS` não tem o mesmo nome usado na conexão (domínio vs. IP), ou a VPS foi recriada | Refaça o passo 3 com o mesmo nome usado em `DEPLOY_HOST` |
| `rrsync error: ... does not run rsync` | Alguém tentou abrir um terminal com a chave de deploy | Esperado: a restrição está funcionando |
| `rrsync error: do not use .. in arg` | Destino fora da pasta liberada | Use caminhos relativos à raiz da pasta (`:/`) |
| `Connection timed out` na porta 22 | Firewall da VPS ou do provedor bloqueia acesso externo | Libere a porta 22 (só chave, com fail2ban) ou use uma VPN no runner |
| `The lockfile at uv.lock needs to be updated` | `pyproject.toml` mudou sem atualizar o lock | Rode `uv lock` e faça commit do `uv.lock` |
| `ModuleNotFoundError: No module named 'app'` no pytest | O `pytest` direto não põe a raiz no caminho | Use `python -m pytest` |

## 7. Referências

### Documentação oficial

- [Início rápido do GitHub Actions](https://docs.github.com/pt/actions/writing-workflows/quickstart)
- [Sintaxe de workflow](https://docs.github.com/pt/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Usar secrets no GitHub Actions](https://docs.github.com/pt/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)
- [Gerenciar environments para implantação](https://docs.github.com/pt/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment)
- [Boas práticas de segurança no Actions](https://docs.github.com/pt/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [Manual do `gh`](https://cli.github.com/manual/): [`gh run`](https://cli.github.com/manual/gh_run), [`gh workflow`](https://cli.github.com/manual/gh_workflow), [`gh secret`](https://cli.github.com/manual/gh_secret), [`gh variable`](https://cli.github.com/manual/gh_variable)
- [uv no GitHub Actions](https://docs.astral.sh/uv/guides/integration/github/)
- [Manual do rsync](https://download.samba.org/pub/rsync/rsync.1) e [do rrsync](https://download.samba.org/pub/rsync/rrsync.1)

### Vídeos

Em português:

- [GitHub Actions: Primeiros Passos (Microsoft Reactor)](https://www.youtube.com/watch?v=ecXzb6az1rg): introdução à plataforma. Bom primeiro vídeo.
- [CI e CD com GitHub Actions (Glaucia Lemos)](https://www.youtube.com/watch?v=-mfSUpLsx6c): conceitos de CI/CD aplicados ao Actions.
- [CI/CD com GitHub Actions: pipeline completa (testes + build + deploy) em 30 minutos (TBX Tech)](https://www.youtube.com/watch?v=vh4XtEmOp8k): monta um pipeline do zero.

Em inglês:

- [GitHub Actions Tutorial: Basic Concepts and CI/CD Pipeline with Docker (TechWorld with Nana)](https://www.youtube.com/watch?v=R8_veQiYBjI): o tutorial mais conhecido. É antigo, então a interface mudou um pouco, mas os conceitos continuam valendo.
- [Secrets & Environment Variables in GitHub Actions (DevTips Daily)](https://www.youtube.com/watch?v=1mKJjQStGmg): diferença entre secrets e variables.
- [Stop SSH-ing Into Your Server Every Time You Push Code (AyyazTech)](https://www.youtube.com/watch?v=YkAEg5e7MBE): deploy automático em servidor por SSH.

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

1. Explique a diferença entre CI e CD com um exemplo de um projeto da Pi Júnior.
2. Num workflow com os jobs `testes`, `docs` e `deploy`, quais rodam em paralelo? O que faz o `deploy` esperar os outros?
3. Por que a chave de deploy fica num **environment** e não num secret do repositório? O que um PR consegue fazer em cada caso?
4. Um colega propõe colocar `echo ${{ secrets.DEPLOY_SSH_KEY }}` no workflow para "ver se o secret chegou". O que você responde?
5. Para que servem `restrict` e `command="rrsync -wo ..."` no `authorized_keys`? O que aconteceria sem eles se a chave vazasse?
6. O CI falhou no seu PR. Escreva os comandos `gh` para ver só o log do erro e, depois de corrigir, acompanhar a nova execução.
7. Explique a diferença entre `site/` e `site` no comando do rsync.

### Checklist de Aprendizagem

- [ ] Ler um workflow e apontar eventos, jobs, steps e condições (`if:`).
- [ ] Criar um workflow de lint e testes e vê-lo rodar num PR.
- [ ] Acompanhar, investigar e reexecutar uma execução com `gh run`.
- [ ] Cadastrar secrets e variables num environment com `gh`.
- [ ] Explicar por que a chave de deploy é restrita e onde ela existe.
- [ ] Configurar (ou revisar) um deploy por rsync de ponta a ponta.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
