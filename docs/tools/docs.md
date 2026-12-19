# Manual de Documentação

Este manual define o processo padrão para **criar, organizar, revisar e publicar documentação** no `pi-lib`, nosso portal de documentação técnica hospedado pelo GitHub Pages.

O objetivo é manter a documentação da PI Junior organizada, consistente e fácil de manter.

---

## 1. O que é o `pi-lib`?

O `pi-lib` é o repositório utilizado para armazenar e publicar a documentação técnica da PI Junior.

Os documentos são escritos em **Markdown** e transformados em um site utilizando o **MkDocs**.

O processo de publicação é simples:

```mermaid
flowchart LR
    A["Documentação<br/>docs/"] --> B["MkDocs"]
    B --> C["GitHub Actions"]
    C --> D["gh-pages"]
    D --> E["GitHub Pages"]
    E --> F["Site online"]
```

O site está disponível em:

**https://pijunior-ufmg.github.io/pi-lib/**

---

## 2. Estrutura do projeto

A estrutura principal do projeto é:

```text
pi-lib/
├── docs/
│   ├── index.md
│   ├── fundamentos/
│   │   ├── logica-programacao.md
│   │   └── python.md
│   ├── tools/
│   │   ├── git.md
│   │   ├── github.md
│   │   └── ...
│   ├── poc/
│   │   ├── pidelivery/
│   │   ├── pieditais/
│   │   └── piimportadora/
│   ├── img/
│   └── stylesheets/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
├── mkdocs.yml
├── requirements.txt
└── .gitignore
```

### `docs/`

É a pasta onde ficam os arquivos da documentação.

Todo novo conteúdo deve ser criado dentro dela.

Exemplo:

```text
docs/
├── index.md
├── fundamentos/
│   ├── logica-programacao.md
│   └── python.md
├── tools/
│   ├── git.md
│   ├── github.md
│   └── docker.md
└── poc/
    ├── pidelivery/
    ├── pieditais/
    └── piimportadora/
```

### `mkdocs.yml`

É o arquivo de configuração do MkDocs.

Nele são definidos elementos como:

- nome do site;
- tema;
- navegação;
- extensões;
- configurações gerais.

### `requirements.txt`

Lista as dependências Python necessárias para gerar o site (por exemplo, `mkdocs-material`). O workflow de deploy instala essas dependências antes do build.

### `.github/workflows/deploy.yml`

Define a publicação automática: a cada `push` na `master`, o GitHub Actions instala as dependências, valida o build em modo estrito e publica o site na branch `gh-pages`.

### `site/`

A pasta `site/` contém os arquivos gerados pelo MkDocs.

**Não edite essa pasta manualmente.**

Ela é criada localmente por `mkdocs build`/`mkdocs serve` e não precisa ser versionada: a publicação é gerada pelo workflow a partir dos arquivos em `docs/`.

---

## 3. Organização das branches

O projeto possui duas branches importantes:

- `master`: arquivos originais da documentação;
- `gh-pages`: versão compilada do site, atualizada automaticamente pelo GitHub Actions.

O fluxo é:

```mermaid
flowchart LR
    A["master<br/>Documentação"] -->|"push"| B["GitHub Actions"]
    B -->|"mkdocs gh-deploy"| C["gh-pages<br/>Site gerado"]
    C --> D["GitHub Pages"]
```

### `master`

É onde o trabalho deve ser realizado.

Contém:

```text
docs/
.github/
mkdocs.yml
requirements.txt
.gitignore
```

### `gh-pages`

É utilizada pelo GitHub Pages para disponibilizar o site.

A `gh-pages` é atualizada automaticamente pelo workflow de deploy.

**Não faça alterações manuais nessa branch.**

Também não é necessário fazer:

```bash
git switch gh-pages
```

para adicionar uma nova página.

---

## 4. Criando uma nova página

Crie o arquivo dentro de `docs/`.

Por exemplo:

```bash
touch docs/tools/docker.md
```

Depois edite o arquivo:

```markdown
# Docker

Docker é uma plataforma utilizada para criar e executar aplicações
em ambientes isolados chamados containers.

## Instalação

...

## Comandos básicos

...
```

---

## 5. Organização dos arquivos

Evite colocar todos os documentos diretamente dentro de `docs/`.

Organize os arquivos de acordo com o assunto.

Por exemplo:

```text
docs/
├── index.md
│
├── fundamentos/
│   ├── logica-programacao.md
│   └── python.md
│
├── tools/
│   ├── git.md
│   ├── github.md
│   ├── docker.md
│   └── python-uv.md
│
└── poc/
    ├── pidelivery/
    ├── pieditais/
    └── piimportadora/
```

Uma regra simples:

> **Organize as pastas de acordo com o assunto da documentação.**

---

## 6. Adicionando uma página ao menu

Criar um arquivo `.md` não significa que ele aparecerá automaticamente no menu.

A navegação é definida no `mkdocs.yml`.

Por exemplo:

```yaml
nav:
  - Início: index.md

  - Fundamentos:
      - Lógica de Programação: fundamentos/logica-programacao.md
      - "Python: Fundamentos": fundamentos/python.md

  - Ferramentas:
      - Versionamento e colaboração:
          - "Git: Fundamentos": tools/git.md
          - "GitHub: Colaboração e Code Review": tools/github.md
      - Contêineres e deploy:
          - Docker: tools/docker.md

  - Projetos Conceito:
      - Chatbots - Pi Importadora: poc/piimportadora/index.md
```

O resultado será:

```text
Início

Fundamentos
├── Lógica de Programação
└── Python: Fundamentos

Ferramentas
└── Versionamento e colaboração
    ├── Git: Fundamentos
    └── GitHub: Colaboração e Code Review

Projetos Conceito
└── Chatbots - Pi Importadora
```

Portanto, para adicionar uma nova página:

1. Crie o arquivo dentro de `docs/`;
2. Adicione o arquivo ao `nav` no `mkdocs.yml`.

---

## 7. Testando a documentação

Antes de publicar qualquer alteração, teste o site localmente.

Execute:

```bash
mkdocs serve
```

O MkDocs iniciará um servidor local, normalmente em:

```text
http://127.0.0.1:8000/
```

Abra o endereço no navegador.

O site local será atualizado automaticamente enquanto você editar os arquivos.

---

### O que verificar?

Antes de publicar, confira:

- conteúdo;
- ortografia;
- títulos;
- navegação;
- links;
- imagens;
- exemplos de código;
- formatação.

---

## 8. Fluxo de trabalho

O fluxo recomendado é:

```mermaid
flowchart TD
    A["Criar ou editar documentação"] --> B["Testar com mkdocs serve"]
    B --> C["git add"]
    C --> D["git commit"]
    D --> E["git push"]
    E --> F["GitHub Actions"]
    F --> G["Site atualizado"]
```

Esse é o fluxo principal que os membros devem seguir.

---

## 9. Salvando alterações

Depois de terminar uma alteração, verifique:

```bash
git status
```

Adicione os arquivos:

```bash
git add .
```

Faça o commit:

```bash
git commit -m "docs: adiciona documentação sobre Docker"
```

Depois envie para o GitHub:

```bash
git push origin master
```

---

## 10. Padrão de commits

Utilize mensagens de commit claras.

### Nova documentação

```bash
git commit -m "docs: adiciona documentação sobre Docker"
```

### Atualização

```bash
git commit -m "docs: atualiza guia de Git"
```

### Correção

```bash
git commit -m "docs: corrige links da documentação"
```

### Configuração

```bash
git commit -m "chore: atualiza configuração do MkDocs"
```

Os principais prefixos são:

| Prefixo | Utilização |
|---|---|
| `docs:` | Documentação |
| `fix:` | Correções |
| `feat:` | Novas funcionalidades |
| `chore:` | Configuração e manutenção |
| `refactor:` | Reorganização |

---

## 11. Publicando o site

A publicação é **automática**. Depois que as alterações chegam à `master`, o workflow `.github/workflows/deploy.yml` é executado e:

1. instala as dependências de `requirements.txt`;
2. valida o build em modo estrito (`mkdocs gh-deploy --strict`);
3. gera o site e atualiza a `gh-pages`;
4. envia a nova versão para o GitHub Pages.

O processo é:

```mermaid
flowchart LR
    A["master"] --> B["GitHub Actions"]
    B --> C["MkDocs"]
    C --> D["gh-pages"]
    D --> E["GitHub Pages"]
    E --> F["Site atualizado"]
```

Também é possível disparar a publicação manualmente pela aba **Actions** do repositório, usando o workflow **Deploy da documentação** (`workflow_dispatch`).

O site fica disponível em:

**https://pijunior-ufmg.github.io/pi-lib/**

Pode levar alguns minutos para a atualização aparecer.

---

## 12. Trabalhando em equipe

Quando várias pessoas estiverem trabalhando na documentação, recomenda-se criar uma branch específica para cada alteração.

Por exemplo:

```bash
git switch master
git pull origin master

git switch -c docs/guia-docker
```

Faça as alterações e teste:

```bash
mkdocs serve
```

Depois:

```bash
git add .
git commit -m "docs: adiciona guia de Docker"
git push origin docs/guia-docker
```

No GitHub, abra um **Pull Request** para a `master`.

O fluxo será:

```mermaid
flowchart LR
    A["master"] --> B["Branch da documentação"]
    B --> C["Alterações"]
    C --> D["Pull Request"]
    D --> E["Revisão"]
    E --> F["Merge"]
    F --> A
```

Depois que o Pull Request for mesclado na `master`, o GitHub Actions publica o site automaticamente.

---

## 13. Adicionando imagens

Imagens podem ser organizadas dentro da pasta `docs`.

Por exemplo:

```text
docs/
├── img/
│   ├── git-flow.png
│   └── github-pr.png
└── tools/
    └── git.md
```

No Markdown de `docs/tools/git.md`:

```markdown
![Fluxo do Git](../img/git-flow.png)
```

Utilize caminhos relativos ao arquivo Markdown.

---

## 14. Padrão recomendado para documentos

Sempre que possível, utilize uma estrutura organizada:

```markdown
# Nome do Documento

Breve descrição sobre o objetivo deste documento.

---

## 1. Introdução

Explique o assunto.

## 2. Pré-requisitos

Liste o que é necessário.

## 3. Configuração

Explique como configurar.

## 4. Utilização

Explique como utilizar.

## 5. Exemplos

Apresente exemplos práticos.

## 6. Problemas comuns

Liste problemas e suas soluções.

## 7. Referências

Links e materiais complementares.
```

Essa estrutura não é obrigatória. O mais importante é que o conteúdo seja **claro, organizado e fácil de consultar**.

Para projetos conceito, há um modelo mais detalhado, com regras de anonimização e de documentação de IA: [Como documentar POCs?](documentar-pocs.md)

---

## 15. O que não fazer

### Não editar a `gh-pages`

A documentação deve ser alterada na `master`.

Não faça:

```bash
git switch gh-pages
```

para editar documentos.

---

### Não fazer merge manual com `gh-pages`

Não faça:

```bash
git switch gh-pages
git merge master
```

A publicação é feita pelo workflow `.github/workflows/deploy.yml`, que executa o `mkdocs gh-deploy` automaticamente.

---

### Não editar arquivos dentro de `site/`

Arquivos como:

```text
site/index.html
site/assets/
site/search/
```

são gerados automaticamente.

Altere o arquivo Markdown correspondente dentro de `docs/`.

---

### Não publicar sem testar

Antes de publicar, teste localmente:

```bash
mkdocs serve
```

E valide o build como o workflow fará:

```bash
mkdocs build --strict
```

---

## 16. Documentação como conhecimento da empresa

A documentação do `pi-lib` deve funcionar como uma **base de conhecimento da PI Junior**.

Sempre que possível, documente:

- processos técnicos;
- ferramentas utilizadas;
- padrões de desenvolvimento;
- procedimentos de configuração;
- soluções para problemas recorrentes;
- decisões importantes;
- tutoriais;
- conhecimentos necessários para novos membros.

O objetivo é evitar que informações importantes fiquem restritas a uma única pessoa.

Uma boa documentação deve permitir que outro membro consiga entender e executar uma tarefa sem depender diretamente de quem realizou o trabalho anteriormente.

---
*Documentação mantida pela Diretoria de Projetos/TI.*