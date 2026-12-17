# Dados

Conceitos e ferramentas para transformar dados em análises úteis à compreensão de problemas e à tomada de decisão. O
material combina fundamentos conceituais, manipulação de dados, visualização e noções introdutórias de estatística.

Cada guia funciona sozinho. Para estudar o tema do começo ao fim, siga a ordem da tabela.

| Ordem | Guia | Conteúdo principal |
|---|---|---|
| 1 | [Introdução à Ciência de Dados](introducao.md) | Conceitos, fluxo de trabalho e aplicações em projetos. |
| 2 | [Pandas: manipulação, limpeza e filtragem](pandas.md) | Leitura, inspeção, limpeza e transformação de dados. |
| 3 | [Visualização de dados](visualizacao.md) | Construção e interpretação de gráficos. |
| 4 | [Probabilidade](probabilidade.md) | Incerteza, eventos, probabilidade condicional e distribuições. |
| 5 | [Amostragem e distribuições](amostragem.md) | População, amostra, métodos de amostragem e variabilidade. |
| 6 | [Intervalos de confiança](intervalos-de-confianca.md) | Estimativas e quantificação da incerteza. |
| 7 | [Testes de hipótese e p-valor](testes-de-hipotese.md) | Hipóteses, significância estatística e interpretação de evidências. |

Ao final, o **[estudo de caso da campanha comercial](diagnostico-de-campanha.md)** reúne todos os guias em uma análise
completa, com funil, simulação, bootstrap e relatório executivo.

## Bases de dados

Baixe e salve em `data/`, na pasta do seu projeto. Os dados são fictícios.

| Base | Usada em |
|---|---|
| [`vendas.csv`](bases/vendas.csv) | Pandas e Visualização de dados |
| [`avaliacoes_atendimento.csv`](bases/avaliacoes_atendimento.csv) | Intervalos de confiança |
| [`tempos_atendimento.csv`](bases/tempos_atendimento.csv) | Testes de hipótese e p-valor |
| [`leads_campanha.csv`](bases/leads_campanha.csv) | Estudo de caso da campanha comercial |

## Como utilizar os materiais

1. Execute os exemplos de código em um ambiente Python compatível.
2. Realize os exercícios e registre as interpretações, não apenas os resultados numéricos.
3. Sempre relacione as análises a uma pergunta de negócio ou a um problema que poderia surgir em um projeto de consultoria.

!!! tip "Preparando o ambiente"
    Na pasta do seu projeto, rode `uv init --bare` e `uv add pandas openpyxl numpy matplotlib seaborn scipy statsmodels jupyter`.
    Veja [Ambientes virtuais Python e uv](../../tools/python-uv.md) e [Notebooks Jupyter](../../tools/jupyter-notebook.md).

Os guias iniciais não exigem experiência prévia em Ciência de Dados. Para acompanhar os exemplos de Pandas e as atividades
computacionais, é recomendável conhecer os [fundamentos de Python](../../fundamentos/python.md).

## Relação com a prática da Pi Júnior

Os exemplos procuram aproximar os conceitos de situações de consultoria, como análise comercial, experiência do cliente,
operações, indicadores e construção de relatórios. O objetivo é desenvolver o raciocínio necessário para justificar
escolhas analíticas e comunicar resultados de forma responsável.

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/tree/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs).*
