# Bem-vindo à Pi lib


![Pi Júnior](https://img.shields.io/badge/Pi_Júnior-Gestão_de_Conhecimento-blue)
![Status](https://img.shields.io/badge/Status-Ativa-success)
![Contribuições](https://img.shields.io/badge/Contribuições-Abertas-orange)

A **Pi lib** é a wiki técnica da **Pi Júnior**: guias para aprender uma tecnologia, configurar o computador e consultar durante um projeto.

Cada guia funciona sozinho. Procure pelo tema na **busca**, no topo da página, ou escolha um caminho abaixo.

---

## O que você precisa?

| Quero... | Vá para |
|---|---|
| Preparar meu computador | [Guia visual de instalação](tools/instalacao-visual.md) |
| Entregar uma atividade do trainee | [Como entregar](tools/como-entregar.md) |
| Aprender a programar | [Lógica de Programação](fundamentos/logica-programacao.md) e [Python](fundamentos/python.md) |
| Criar uma página web | [HTML e CSS](fundamentos/html-css.md) e [JavaScript](fundamentos/javascript.md) |
| Analisar dados | [Guias de Dados](aprofundamento/dados/index.md) e [R](fundamentos/r.md) |
| Usar IA em um projeto | [Como escolher a solução](aprofundamento/ia/escolher-a-solucao.md) |
| Trabalhar em equipe no código | [Git](tools/git.md) e [GitHub](tools/github.md) |
| Testar código sem instalar nada | [Notebooks Jupyter no Colab](tools/jupyter-notebook.md) |
| Ver exemplos de projetos | [Chatbot Pi Importadora](poc/piimportadora/index.md), [extração de dados Pi Delivery](poc/pidelivery/index.md) e [automação de documentos Pi Editais](poc/pieditais/index.md) |

---

## Novidades

- **Fundamentos de Web e Estatística:** primeiros passos em [HTML e CSS](fundamentos/html-css.md), [JavaScript](fundamentos/javascript.md) e [R](fundamentos/r.md), com exemplos, exercícios e indicação de cursos.
- **Aprofundamento em IA:** 11 guias, dos [fundamentos de LLM](aprofundamento/ia/fundamentos-de-llm.md) a [RAG](aprofundamento/ia/rag.md), [agentes](aprofundamento/ia/agentes.md) e [testes](aprofundamento/ia/suite-de-testes-llm.md).
- **Aprofundamento em Dados:** 7 guias, de [Pandas](aprofundamento/dados/pandas.md) a [testes de hipótese](aprofundamento/dados/testes-de-hipotese.md), e um [estudo de caso completo](aprofundamento/dados/diagnostico-de-campanha.md), com bases para baixar.
- **[Notebooks Jupyter](tools/jupyter-notebook.md):** do primeiro uso no Colab ao VS Code.

---

## Comece por aqui

Primeira vez na Pi lib? Prepare seu computador nesta ordem. O [guia visual de instalação](tools/instalacao-visual.md) mostra as oito etapas em uma página só, com um print por passo; os guias abaixo trazem os detalhes.

1. **[WSL](tools/wsl-windows.md)**: obrigatório para quem usa Windows. Em Linux ou macOS, pule esta etapa.
2. **[Terminal Bash](tools/terminal-bash.md)**: até a seção 4.2.
3. **[VS Code](tools/vscode.md)**: editor e extensões.
4. **[Git](tools/git.md)**: instalação e primeiros commits.
5. **[Conectar ao GitHub](tools/conexao-HTTPS-vs-SSH.md)**: chave SSH.
6. **[GitHub](tools/github.md)**: fork e seu primeiro Pull Request no [pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino).
7. **[Python com uv](tools/python-uv.md)**: seções 5 a 7.
8. **[Docker](tools/docker.md)**: seção 3.

!!! info "Padrão no Windows"
    Os guias partem do WSL. Rode os comandos no terminal do **Ubuntu** e siga sempre as instruções de **Linux**.

---

## Como o site está organizado

| Seção | O que tem |
|---|---|
| **Fundamentos** | A primeira visão de cada linguagem, com exercícios |
| **Ferramentas** | Instalação e uso de Git, Docker, VS Code, WSL e outras |
| **[Aprofundamento](aprofundamento/index.md)** | Guias de IA e Dados para quando o projeto pedir |
| **Projetos Conceito** | Provas de conceito que a equipe construiu, documentadas |

---

## Como contribuir

Resolveu um problema difícil, testou uma ferramenta ou terminou uma prova de conceito? **Documente.** O que ajuda você hoje ajuda a empresa inteira amanhã.

- **Corrigir uma página:** clique no ícone de edição, ao lado do título.
- **Criar um guia:** veja [MkDocs](tools/docs.md) e o [modelo de guia](aprofundamento/index.md#como-adicionar-um-tema), e abra um Pull Request.
