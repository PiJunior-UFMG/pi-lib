# Visualização de dados

!!! info "Para quem é este guia"
    Para quem já sabe carregar e preparar dados com [Pandas](pandas.md) e agora precisa
    **comunicar** o que encontrou.

**Ao final, você será capaz de:**

- explicar o papel da visualização na análise e na comunicação de resultados;
- escolher o tipo de gráfico adequado a cada pergunta;
- construir gráficos de linhas e barras com Matplotlib;
- construir histogramas e gráficos de dispersão com Seaborn;
- interpretar um gráfico sem confundir associação com causa;
- aplicar princípios de uma boa visualização empresarial.

!!! tip "Antes de começar: preparação do ambiente"
    ```bash
    uv add matplotlib seaborn
    ```

    Os exemplos assumem que você já tem um `DataFrame` chamado `df` (como o do guia de [Pandas](pandas.md)). Quando um
    exemplo usar uma coluna que não existe na sua base, adapte o nome da coluna.

## Apresentação

Após organizar e preparar os dados, surge uma nova necessidade: **compreender e comunicar** os resultados
encontrados.

Uma tabela pode conter milhares de registros e diversas variáveis, tornando difícil identificar rapidamente
padrões e tendências. A visualização de dados permite representar informações por meio de elementos gráficos,
facilitando a interpretação e a comunicação dos resultados.

Em projetos empresariais, essa competência é especialmente importante porque gestores nem sempre precisam
conhecer os detalhes técnicos de uma análise. Eles precisam compreender **o que os resultados significam e
quais decisões podem ser tomadas** a partir deles.

## O que é visualização de dados?

Visualização de dados é o processo de representar informações visualmente para facilitar sua exploração,
interpretação e comunicação.

Uma boa visualização deve permitir que o observador compreenda rapidamente:

- O que está sendo apresentado?
- Quais variáveis estão sendo analisadas?
- Quais padrões podem ser identificados?
- Existem diferenças importantes?
- Qual conclusão pode ser extraída?

!!! note "Visualização não substitui estatística"
    A visualização **não substitui a análise estatística**. Ela funciona como uma ferramenta complementar
    para investigar e apresentar informações.

## Principais bibliotecas utilizadas

### Matplotlib

Matplotlib é uma biblioteca Python utilizada para produzir gráficos e visualizações de diferentes tipos. É
bastante flexível e permite controlar diversos elementos da representação visual.

```python
import matplotlib.pyplot as plt
```

### Seaborn

Seaborn é uma biblioteca de visualização estatística construída sobre o Matplotlib. Ela se integra ao Pandas
e oferece funções que facilitam a criação de gráficos estatísticos.

```python
import seaborn as sns
```

As duas bibliotecas podem ser utilizadas **em conjunto**.

## Escolha adequada dos gráficos

Um dos erros mais comuns na visualização de dados é escolher um gráfico **apenas pela aparência**. A
representação precisa estar relacionada à pergunta que desejamos responder.

| Tipo de gráfico | Finalidade | Exemplo empresarial |
|-----------------|------------|---------------------|
| Barras | Comparar categorias. | Faturamento por produto. |
| Linhas | Observar mudanças ao longo do tempo. | Evolução mensal das vendas. |
| Dispersão | Investigar relações entre variáveis. | Investimento em marketing e vendas. |
| Histograma | Observar a distribuição de uma variável. | Distribuição do ticket médio. |
| Boxplot | Comparar distribuições e identificar possíveis valores atípicos. | Distribuição de vendas por região. |
| Setores | Mostrar participação em um total. | Participação percentual das categorias. |

!!! tip "Ideia central"
    Não existe um gráfico universalmente melhor. A escolha depende **da natureza dos dados e da pergunta**
    que precisa ser respondida.

## Construindo gráficos com Matplotlib

Considere os seguintes dados:

```python
import matplotlib.pyplot as plt

meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"]
faturamento = [12000, 15000, 14000, 18000, 22000, 20000]
```

### Gráfico de linhas

```python
plt.figure(figsize=(10, 5))
plt.plot(
    meses,
    faturamento,
    marker="o",
)
plt.title("Evolução do Faturamento")
plt.xlabel("Mês")
plt.ylabel("Faturamento (R$)")
plt.grid(True)
plt.show()
```

O gráfico permite observar a evolução do faturamento ao longo dos meses. Observe que utilizamos **título e
identificação dos eixos**: esses elementos são essenciais para evitar ambiguidades.

### Gráfico de barras

```python
produtos = ["Notebook", "Mouse", "Teclado", "Monitor"]
vendas = [45, 120, 90, 35]

plt.figure(figsize=(8, 5))
plt.bar(produtos, vendas)
plt.title("Quantidade Vendida por Produto")
plt.xlabel("Produto")
plt.ylabel("Quantidade")
plt.show()
```

Esse gráfico permite comparar o desempenho das categorias.

## Visualizações estatísticas com Seaborn

O Seaborn oferece ferramentas específicas para investigar distribuições e relações entre variáveis.

### Histograma

```python
sns.histplot(
    data=df,
    x="Faturamento",
    bins=15,
    kde=True,
)
plt.title("Distribuição do Faturamento")
plt.show()
```

O histograma permite observar **como os valores estão distribuídos**. O parâmetro `kde=True` acrescenta uma
curva suavizada da distribuição.

### Gráfico de dispersão

```python
sns.scatterplot(
    data=df,
    x="Investimento_Marketing",
    y="Faturamento",
)
plt.title("Marketing e Faturamento")
plt.show()
```

Esse gráfico permite investigar se existe alguma **associação** entre investimento em marketing e
faturamento.

!!! warning "Associação não é causa"
    Uma associação observada **não demonstra, por si só**, que uma variável causa alterações na outra.

## Como interpretar uma visualização?

Produzir um gráfico é apenas uma parte do processo. O analista também precisa **interpretar** o que está
sendo apresentado.

Considere um gráfico de faturamento mensal que demonstra crescimento entre janeiro e junho.

!!! failure "Interpretação superficial"
    "O faturamento aumentou ao longo do período."

!!! success "Interpretação mais adequada"
    "O faturamento apresentou crescimento no período analisado, com maior valor registrado em maio.
    Entretanto, seria necessário investigar fatores como sazonalidade, campanhas comerciais e mudanças na
    quantidade de vendas para compreender as possíveis razões desse comportamento."

A segunda interpretação é mais cuidadosa porque **diferencia o padrão observado de uma explicação causal
ainda não comprovada**.

## Princípios de uma boa visualização

Uma visualização empresarial precisa apresentar:

### Clareza

O gráfico deve comunicar uma mensagem compreensível.

### Precisão

Escalas, valores e proporções não devem distorcer os resultados.

### Contextualização

Títulos, unidades de medida e períodos precisam estar identificados.

### Simplicidade

Elementos decorativos desnecessários devem ser evitados.

### Adequação

O gráfico precisa ser compatível com a pergunta analisada.

### Acessibilidade

A informação não deve depender **exclusivamente** da distinção entre cores para ser compreendida.

## Visualização e dashboards empresariais

Um **dashboard** é uma interface que reúne indicadores e visualizações relevantes para acompanhar
determinada atividade ou desempenho. Um dashboard comercial pode apresentar:

- faturamento total;
- quantidade de vendas;
- ticket médio;
- desempenho por produto;
- evolução temporal;
- resultados por região.

Entretanto, a quantidade de gráficos não determina a qualidade de um dashboard. Cada elemento precisa possuir
uma finalidade e contribuir para responder às necessidades do usuário.

!!! tip "Na prática, na Pi Júnior"
    Isso significa compreender **previamente quais decisões o cliente deseja apoiar** antes de começar a
    desenvolver a interface.

## Desafio: construção de uma análise visual de vendas

Utilize a base [`vendas.csv`](bases/vendas.csv) (colunas `Cliente`, `Produto`, `Quantidade`, `Valor`, `Regiao` e `Data`). Os exemplos acima usam colunas ilustrativas (`Faturamento`, `Investimento_Marketing`): na base real, crie `Faturamento = Quantidade * Valor` e use `Quantidade` × `Faturamento` no gráfico de dispersão.

!!! warning "Trate a coluna `Valor` antes de multiplicar"
    Há valores como `R$ 3500` e `150,00` (texto). Padronize-os antes de converter para número, por exemplo:

    ```python
    df["Valor"] = (
        df["Valor"].astype(str)
        .str.replace("R$", "", regex=False)
        .str.replace(",", ".", regex=False)
        .str.strip()
        .astype(float)
    )
    ```

    Converta `Data` com `pd.to_datetime` para agrupar por mês. Linhas com `Quantidade` ou `Valor` ausentes devem ser tratadas e justificadas.

Com a base tratada, produza:

1. Um **gráfico de barras** para comparar o faturamento por produto.
2. Um **gráfico de linhas** para demonstrar a evolução mensal.
3. Um **histograma** para investigar a distribuição dos valores de venda.
4. Um **gráfico de dispersão** para analisar a relação entre duas variáveis numéricas.

Para **cada gráfico**, deverá responder:

- Qual pergunta está sendo investigada?
- Por que esse tipo de gráfico foi escolhido?
- Qual padrão pode ser observado?
- Quais limitações existem na interpretação?

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** que **você cria do zero**, com as visualizações, suas respectivas
    interpretações e uma proposta de indicadores que poderiam compor um dashboard empresarial. Exporte os
    gráficos para `entregaveis/` se quiser.

## Checklist

Marque o que você já consegue fazer:

- [ ] Escolho o tipo de gráfico a partir da pergunta, e não da aparência.
- [ ] Construo um gráfico de linhas e um de barras com Matplotlib, com título e eixos identificados.
- [ ] Construo um histograma e um gráfico de dispersão com Seaborn.
- [ ] Interpreto um gráfico separando o padrão observado de uma explicação causal.
- [ ] Reconheço problemas de clareza, precisão e acessibilidade em uma visualização.
- [ ] Proponho indicadores para um dashboard a partir de uma necessidade do cliente.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [Matplotlib: Tutorials](https://matplotlib.org/stable/tutorials/) | Documentação oficial | en | Construção e personalização de gráficos. Comece pelo **Pyplot tutorial**. |
| [Seaborn: User guide and tutorial](https://seaborn.pydata.org/tutorial.html) | Documentação oficial | en | Gráficos estatísticos, distribuições e relações entre variáveis. |

*Links verificados em: [06/12/2026]*

## Veja também

- [Pandas: manipulação, limpeza e filtragem](pandas.md)
- [Probabilidade](probabilidade.md)
- [Estudo de caso: diagnóstico de uma campanha comercial](diagnostico-de-campanha.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/03-visualizacao.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
