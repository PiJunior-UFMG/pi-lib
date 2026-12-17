# Introdução à Ciência de Dados

!!! info "Para quem é este guia"
    Para quem está desenvolvendo suas primeiras competências em Ciência de Dados.
    **Não é necessário conhecimento prévio de estatística ou de Python.**

**Ao final, você será capaz de:**

- explicar o que é Ciência de Dados e qual é o seu propósito;
- diferenciar **dado**, **informação** e **conhecimento**;
- classificar dados em estruturados, não estruturados e semiestruturados;
- descrever as etapas de um projeto de Ciência de Dados;
- distinguir análise exploratória de análise inferencial;
- relacionar necessidades empresariais a entregáveis que a Pi Júnior pode desenvolver.

## Apresentação

Empresas produzem e armazenam dados constantemente. Informações sobre vendas, clientes, operações,
estoque, marketing e desempenho financeiro podem ser utilizadas para compreender o funcionamento de uma
organização e identificar oportunidades de melhoria.

Entretanto, **possuir dados não significa possuir conhecimento sobre o negócio**. Uma planilha com milhares
de registros pode conter informações importantes, mas dificilmente será útil se não houver um processo
adequado para organizá-las, analisá-las e interpretá-las.

É nesse contexto que surge a **Ciência de Dados**.

A Ciência de Dados reúne conhecimentos de estatística, programação, matemática e compreensão de negócios
para extrair informações relevantes de conjuntos de dados. Seu propósito não se limita à produção de
gráficos ou à execução de algoritmos: busca **responder perguntas, investigar problemas e apoiar decisões**.

Para a Pi Júnior, essa competência representa a possibilidade de transformar dados empresariais em
entregáveis que auxiliem organizações a compreender seu desempenho e a tomar decisões mais fundamentadas.

## O que é Ciência de Dados?

A Ciência de Dados pode ser compreendida como um **campo interdisciplinar** que utiliza métodos científicos,
processos computacionais e conhecimentos estatísticos para extrair informações de dados.

!!! note "Exemplo: o faturamento que caiu"
    Uma empresa percebeu que seu faturamento diminuiu nos últimos meses. Entretanto, seus gestores não sabem
    identificar se o problema está relacionado à redução da quantidade de clientes, à diminuição do ticket
    médio ou ao desempenho de determinados produtos.

    A equipe responsável pela análise precisará investigar os dados disponíveis para compreender o problema.

Esse processo envolve:

1. Entender a necessidade apresentada pela empresa.
2. Identificar quais dados podem ajudar a responder à questão.
3. Organizar e preparar os dados.
4. Explorar as informações disponíveis.
5. Aplicar métodos de análise.
6. Interpretar os resultados.
7. Comunicar conclusões e recomendações.

!!! tip "Ideia central"
    A Ciência de Dados **não começa necessariamente com programação**. Começa com a compreensão de um problema.

## Dados, informações e conhecimento

Embora frequentemente utilizados como sinônimos, dados, informações e conhecimento representam **níveis
diferentes de interpretação**.

| Conceito | Definição | Exemplo |
|----------|-----------|---------|
| **Dado** | Registro isolado de um acontecimento ou característica. | Uma venda de R$ 500. |
| **Informação** | Dado organizado e contextualizado. | A empresa faturou R$ 50 mil em determinado mês. |
| **Conhecimento** | Interpretação das informações para compreender uma situação. | A queda do faturamento está concentrada em uma categoria de produtos. |

Essa distinção é importante porque o objetivo de um projeto de análise de dados não deve ser simplesmente
apresentar números. O verdadeiro valor está em transformar registros em informações interpretáveis e,
posteriormente, em **conhecimento útil para o negócio**.

## Tipos de dados

Antes de iniciar uma análise, é necessário compreender quais informações estão disponíveis e como elas podem
ser representadas.

### Dados estruturados

São organizados em formatos definidos, geralmente **tabelas com linhas e colunas**.

Exemplos:

- planilhas de vendas;
- cadastros de clientes;
- registros financeiros;
- bases de estoque.

### Dados não estruturados

Não seguem necessariamente uma organização tabular previamente definida.

Exemplos:

- documentos textuais;
- imagens;
- áudios;
- vídeos;
- comentários de clientes.

### Dados semiestruturados

Possuem alguma organização, mas não necessariamente seguem um modelo tabular rígido.

Exemplos:

- arquivos JSON;
- documentos XML;
- registros de APIs.

Essa classificação ajuda a determinar **quais ferramentas e métodos** podem ser utilizados durante um projeto.

## As etapas de um projeto de Ciência de Dados

Embora diferentes projetos possam seguir processos distintos, existe uma sequência de atividades
frequentemente utilizada:

1. **Compreensão do problema:** identificar a necessidade empresarial e definir as perguntas que precisam ser respondidas.
2. **Coleta de dados:** obter informações de planilhas, bancos de dados, sistemas ou outras fontes.
3. **Preparação dos dados:** corrigir inconsistências, tratar valores ausentes e organizar as informações.
4. **Análise exploratória:** investigar padrões, distribuições, tendências e relações entre variáveis.
5. **Análise e interpretação:** aplicar métodos adequados e interpretar os resultados encontrados.
6. **Comunicação:** apresentar resultados, limitações e recomendações aos responsáveis pela decisão.

!!! warning "O processo não é linear"
    Durante uma análise, pode ser necessário **retornar** à coleta ou à preparação dos dados quando forem
    identificados problemas. Isso é normal e faz parte do trabalho.

## Análise exploratória e análise inferencial

Dois conceitos importantes aparecem em toda análise.

### Análise Exploratória de Dados (EDA)

Consiste na investigação inicial dos dados para compreender suas características, identificar padrões,
verificar inconsistências e formular possíveis explicações.

*Exemplo:* analisar o histórico de vendas para descobrir quais produtos apresentam maior faturamento.

### Análise inferencial

Utiliza informações provenientes de uma **amostra** para realizar estimativas ou avaliar hipóteses sobre uma
**população**.

*Exemplo:* pesquisar uma parcela dos clientes de uma empresa para estimar o nível de satisfação de toda a sua base.

A primeira permite compreender **o que está presente nos dados observados**. A segunda permite realizar
**inferências**, desde que os métodos e pressupostos sejam adequados.

## Aplicação na Pi Júnior

A Ciência de Dados pode aparecer em diferentes entregáveis da carta de serviços da empresa.

| Necessidade empresarial | Possível solução |
|-------------------------|------------------|
| Dificuldade para acompanhar vendas | Dashboard comercial. |
| Falta de organização dos dados | Limpeza e estruturação de bases. |
| Ausência de indicadores | Construção de métricas e relatórios. |
| Desconhecimento do comportamento dos clientes | Análise exploratória. |
| Necessidade de avaliar resultados de pesquisas | Análise estatística. |

!!! tip "Lembre-se"
    Uma solução técnica precisa estar relacionada a uma **necessidade real do cliente**.

## Exercício de fixação

!!! question "Situação-problema"
    Uma empresa de pequeno porte possui uma planilha com registros de vendas dos últimos dois anos.
    Apesar de armazenar essas informações, seus gestores não conseguem identificar os períodos de maior
    faturamento, os produtos mais vendidos ou as regiões com melhor desempenho.

**Responda:**

1. Qual é o problema empresarial apresentado?
2. Quais informações seriam importantes para investigar a situação?
3. Quais etapas de um projeto de Ciência de Dados seriam necessárias?
4. Quais entregáveis poderiam ser desenvolvidos pela Pi Júnior?
5. Como esses entregáveis poderiam contribuir para a tomada de decisão?

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** criado por você, com as respostas em células de texto (Markdown),
    demonstrando a compreensão do problema e a relação entre Ciência de Dados e necessidades empresariais.

## Checklist

Marque o que você já consegue fazer:

- [ ] Explico com minhas palavras o que é Ciência de Dados.
- [ ] Diferencio dado, informação e conhecimento, com um exemplo de cada.
- [ ] Classifico uma fonte de dados como estruturada, não estruturada ou semiestruturada.
- [ ] Descrevo as seis etapas de um projeto de dados e sei que o processo pode voltar atrás.
- [ ] Diferencio análise exploratória de análise inferencial.
- [ ] Relaciono uma necessidade de um cliente a um possível entregável.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [Harvard CS109: Data Science](https://github.com/cs109) | Curso universitário (materiais abertos) | en | Referência de organização pedagógica: coleta, preparação, amostragem e análise exploratória. |
| [pandas: User Guide](https://pandas.pydata.org/docs/user_guide/) | Documentação oficial | en | Visão geral das estruturas de dados usadas no guia de Pandas. |

*Links verificados em: [06/12/2026]*

## Veja também

- [Pandas: manipulação, limpeza e filtragem](pandas.md)
- [Visualização de dados](visualizacao.md)
- [Amostragem e distribuições](amostragem.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/01-introducao.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
