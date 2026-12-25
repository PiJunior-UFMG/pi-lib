# 📚 Pi-lib

[![Documentação online](https://img.shields.io/badge/documenta%C3%A7%C3%A3o-online-2ea44f)](https://pijunior-ufmg.github.io/pi-lib/)
[![Status](https://img.shields.io/badge/status-ativo-success)](#)
[![Markdown](https://img.shields.io/badge/Markdown-conte%C3%BAdo-000000?logo=markdown&logoColor=white)](#)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](#)
[![MkDocs Material](https://img.shields.io/badge/MkDocs-Material-526CFE)](#)
[![Deploy](https://github.com/PiJunior-UFMG/pi-lib/actions/workflows/deploy.yml/badge.svg)](https://github.com/PiJunior-UFMG/pi-lib/actions/workflows/deploy.yml)

A **Pi-lib** é a base de conhecimento técnica da **Pi Júnior UFMG**, publicada como site estático em **[pijunior-ufmg.github.io/pi-lib](https://pijunior-ufmg.github.io/pi-lib/)**. O repositório reúne guias de fundamentos, ferramentas, padrões de documentação e projetos conceito utilizados pelos times da empresa.

O projeto existe para preservar conhecimento entre semestres, acelerar o onboarding de novos membros e padronizar práticas de desenvolvimento. A arquitetura é intencionalmente simples: o conteúdo fica em Markdown, a navegação é declarada manualmente no `mkdocs.yml` e o deploy é automático via GitHub Actions para a branch `gh-pages`. Não há plugins ou customizações complexas; o principal ponto de atenção é manter `nav`, caminhos relativos e links externos atualizados. O build em modo estrito cobre parte desse risco, mas não valida links externos nem substitui a revisão humana.

## Conteúdo e funcionalidades

| Item | Descrição |
| --- | --- |
| Início | Apresenta o propósito da Pi-lib, o público-alvo e os tipos de conteúdo disponíveis. |
| Fundamentos | Guias de Lógica de Programação, Python, HTML e CSS, JavaScript e R, com exercícios e checklists de aprendizagem. |
| Versionamento e colaboração | Git: Fundamentos, Conectar ao GitHub (SSH e HTTPS), GitHub: Colaboração e Code Review, incluindo branches, conflitos e Pull Requests, e Como entregar uma atividade do trainee. |
| Instalação | Guia visual com as oito etapas de preparação do computador, um print por passo. |
| Contêineres e deploy | Docker, Docker Compose e Docker Hub aplicados ao fluxo dos projetos, e GitHub Actions para CI, testes e deploy automático (rascunho). |
| Desenvolvimento e depuração | WSL no Windows, Terminal Bash, VS Code, Notebooks Jupyter (Colab e VS Code) e Chrome DevTools. |
| Ambientes e dependências | Ambiente virtual Python e uso do `uv` para gerenciar projetos e dependências. |
| Documentação | Manual de MkDocs, estrutura de pastas, navegação, imagens e publicação. |
| Inteligência artificial | Engenharia de contexto, skills e agentes com LLMs no dia a dia da Pi Júnior. |
| Aprofundamento | Guias independentes de IA (fundamentos, extração, RAG, memória, agentes, arquitetura de assistentes, ranking, operação, avaliação e testes) e de Dados (introdução, Pandas, visualização, probabilidade, amostragem, intervalos de confiança, testes de hipótese e um estudo de caso completo). |
| Projetos conceito | Chatbot Pi Importadora, extração/processamento de dados com IA (Pi Delivery) e automação de documentos com IA (Pi Editais). |
| Site publicado | Versão navegável da documentação em [pijunior-ufmg.github.io/pi-lib](https://pijunior-ufmg.github.io/pi-lib/). |

## Uso e importância

- **Consulta diária:** serve como referência rápida para comandos, configurações e fluxos usados nos projetos.
- **Onboarding:** reduz a dependência de conhecimento oral e acelera a autonomia de novos membros.
- **Memória técnica:** evita que soluções, decisões e aprendizados se percam a cada semestre.
- **Padronização:** concentra convenções de Git, Docker, Python, documentação e uso de IA.
- **Fonte única:** o site publicado é a versão oficial; o repositório é a fonte editável desse conteúdo.

## Como Executar

### Pré-requisitos

- **Git** 2.x ou superior.
- **[uv](docs/tools/python-uv.md)**, que instala o Python 3.12 e as dependências.
- Conta no **GitHub** com acesso ao repositório, caso vá contribuir.

### Passos gerais

No Windows, execute os comandos no terminal do Ubuntu, dentro do [WSL](docs/tools/wsl-windows.md).

```bash
# 1. Clonar o repositório
git clone git@github.com:PiJunior-UFMG/pi-lib.git
cd pi-lib

# 2. Criar e ativar o ambiente virtual
uv venv --python 3.12
source .venv/bin/activate

# 3. Instalar as dependências
uv pip install -r requirements.txt

# 4. Rodar localmente com hot reload em http://127.0.0.1:8000
mkdocs serve

# 5. Compilar e validar o site como o CI faz
mkdocs build --strict

# 6. Publicar manualmente (opcional; a master já publica via GitHub Actions)
mkdocs gh-deploy --force --strict
```

## Como contribuir

1. Crie uma branch a partir da `master` com nome descritivo:
   ```bash
   git switch master
   git pull origin master
   git switch -c docs/guia-docker
   ```
2. Edite os arquivos dentro de `docs/` e, se criar uma página nova, adicione-a ao `nav` do `mkdocs.yml`.
3. Teste localmente com `mkdocs serve` e valide com `mkdocs build --strict`.
4. Use mensagens de commit no padrão Conventional Commits (`docs:`, `fix:`, `feat:`, `chore:`).
5. Envie a branch e abra um **Pull Request** para a `master`, descrevendo o que mudou e como validou.
6. Aguarde a revisão obrigatória do **Diretor de Projetos** antes do merge.

## Regras de contribuição

- ✅ A branch `master` é protegida: **não são permitidos pushes diretos**.
- ✅ Toda alteração entra via **Pull Request** com **revisão obrigatória do Diretor de Projetos**.
- ✅ O build `mkdocs build --strict` deve passar antes do merge.
- ✅ Toda página nova precisa ser incluída no `nav` do `mkdocs.yml`.
- ✅ Links relativos, âncoras e imagens devem ser verificados na revisão.
- ✅ Não edite a pasta `site/` nem a branch `gh-pages` manualmente.
- ✅ Não altere o workflow de deploy sem justificativa e revisão.
- ✅ Mantenha o conteúdo em português, direto e alinhado ao padrão dos documentos existentes.

## Documentação online

Acesse a versão publicada em: **https://pijunior-ufmg.github.io/pi-lib/**
