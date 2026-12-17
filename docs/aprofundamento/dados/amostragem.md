# Amostragem e distribuições

!!! info "Para quem é este guia"
    Para quem vai planejar uma pesquisa ou trabalhar com parte de uma base.
    **Não é necessário conhecimento prévio de estatística.**

**Ao final, você será capaz de:**

- diferenciar **população**, **amostra**, **parâmetro** e **estatística**;
- escolher um método de amostragem e justificar a escolha;
- reconhecer o **viés de seleção**;
- descrever uma distribuição usando média, mediana e desvio-padrão;
- distinguir a distribuição dos dados da **distribuição amostral**;
- planejar uma amostra para um projeto empresarial.

## Apresentação

Em muitos projetos empresariais, não é possível coletar ou analisar informações de todos os indivíduos,
clientes ou operações de uma organização.

Imagine uma empresa com 50 mil clientes que deseja avaliar o nível de satisfação de sua base. Entrar em contato
com todos pode exigir tempo, recursos financeiros e uma estrutura operacional considerável.

Uma alternativa é selecionar uma parcela desses clientes e utilizar suas respostas para compreender
características da população. Esse processo está relacionado à **amostragem**.

A amostragem é um dos fundamentos da estatística inferencial e precisa ser compreendida antes de avançarmos para
intervalos de confiança e testes de hipóteses.

## População e amostra

| Conceito | Definição | Exemplo |
|----------|-----------|---------|
| **População** | Conjunto completo de elementos sobre os quais desejamos obter informações. | Todos os clientes ativos de uma empresa. |
| **Amostra** | Parcela da população selecionada para uma pesquisa ou análise. | 500 clientes selecionados entre os ativos. |
| **Parâmetro** | Medida numérica que descreve uma característica da população. | A verdadeira proporção de clientes satisfeitos. |
| **Estatística** | Medida calculada com os dados de uma amostra. | A proporção de satisfeitos entre os 500 participantes. |

!!! tip "Ideia central"
    Normalmente o **parâmetro** populacional é desconhecido. Usamos a **estatística** amostral para estimá-lo.

## Por que utilizar amostras?

A amostragem pode proporcionar:

- redução de custos;
- economia de tempo;
- maior viabilidade operacional;
- facilidade na coleta de informações;
- possibilidade de estudar populações numerosas.

!!! warning "Amostra traz incerteza"
    Uma amostra pode apresentar características diferentes da população, mesmo quando selecionada adequadamente.
    Os resultados mudam de uma amostra para outra: é a **variabilidade amostral**.

## Tipos de amostragem

### Amostragem aleatória simples

Todos os elementos da população têm a mesma probabilidade de serem selecionados.

*Exemplo:* selecionar aleatoriamente 200 clientes de uma base com 5 mil registros.

```python
import pandas as pd

# Base fictícia com 5 mil clientes
df = pd.DataFrame({"id_cliente": range(1, 5001)})

amostra = df.sample(n=200, random_state=42)
amostra.head()
```

O parâmetro `random_state` permite reproduzir a seleção quando os dados e o procedimento permanecem iguais.

### Amostragem estratificada

A população é dividida em grupos, chamados **estratos**, e são selecionados elementos de cada grupo.

*Exemplo:* selecionar clientes proporcionalmente às regiões de atuação da empresa.

É útil quando determinados grupos precisam estar representados na amostra.

### Amostragem sistemática

Os elementos são selecionados seguindo um intervalo definido, após um ponto inicial.

*Exemplo:* selecionar um cliente a cada 20 registros de uma lista previamente organizada.

Exige cuidado com possíveis padrões existentes na ordenação da lista.

### Amostragem por conveniência

Os participantes são selecionados pela facilidade de acesso.

*Exemplo:* pesquisar apenas os clientes que visitaram a loja em determinado dia.

Embora simples, pode gerar amostras pouco representativas e **limita a generalização** dos resultados.

## Viés de seleção

Um dos maiores riscos de uma pesquisa é selecionar participantes que não representam adequadamente a população
estudada.

!!! note "Exemplo: a pesquisa no evento promocional"
    Uma empresa quer avaliar a satisfação de **todos** os seus clientes, mas pesquisa apenas quem participou de
    um evento promocional. Esse grupo pode ser diferente dos demais clientes, e os resultados podem não
    representar a percepção da população.

Esse problema é conhecido como **viés de seleção**.

!!! warning "Amostra grande não corrige viés"
    A qualidade do processo de seleção é tão importante quanto o tamanho da amostra.

## Distribuição dos dados

Uma distribuição representa como os valores de uma variável estão organizados. Ela permite observar:

- frequência dos valores;
- concentração de observações;
- dispersão;
- assimetria;
- possíveis valores extremos.

*Exemplo:* ao analisar o valor das compras, uma empresa pode descobrir que a maioria dos clientes faz transações
de baixo valor, enquanto uma pequena parcela faz compras muito elevadas. Isso afeta a interpretação da média.

| Formato | Característica |
|---------|----------------|
| **Simétrica** | Comportamento aproximadamente equilibrado em torno do centro. |
| **Assimétrica** | Observações concentradas em uma região e uma cauda mais alongada em outra. |
| **Normal** | Formato aproximadamente simétrico e de sino. |

A distribuição normal é muito usada em modelos estatísticos, mas **não deve ser presumida** para qualquer
conjunto de dados.

## Média, mediana e desvio-padrão

**Média:** soma dos valores dividida pela quantidade de observações.

$$
\bar{x}=\frac{\sum_{i=1}^{n}x_i}{n}
$$

**Mediana:** valor central de uma sequência ordenada.

**Desvio-padrão:** medida da dispersão dos valores em relação à média.

```python
import pandas as pd

df = pd.DataFrame({"Valor": [80, 95, 100, 110, 120, 130, 2500]})

print("Média:", df["Valor"].mean())
print("Mediana:", df["Valor"].median())
print("Desvio-padrão:", df["Valor"].std())
```

Essas medidas devem ser **interpretadas em conjunto**.

!!! tip "Ticket médio pode enganar"
    Poucas transações muito altas podem elevar o ticket médio. Nesse cenário, a **mediana** pode representar
    melhor o comportamento típico dos clientes. Compare os dois valores no exemplo acima.

## Distribuição amostral e erro-padrão

A distribuição dos **dados observados** não é a mesma coisa que a **distribuição amostral** de uma estatística.

Imagine que selecionamos várias amostras de uma mesma população e calculamos a média de cada uma. As médias
obtidas formam a **distribuição amostral da média**, que mostra como essa estatística varia entre amostras.

Quando as condições do **Teorema Central do Limite** são atendidas, a distribuição amostral da média tende a se
aproximar de uma normal à medida que o tamanho da amostra aumenta.

No caso usual de observações independentes e variância populacional finita, o **erro-padrão da média** pode ser
estimado por:

$$
EP(\bar{x})=\frac{s}{\sqrt{n}}
$$

Em que:

- \(s\) é o desvio-padrão amostral;
- \(n\) é o tamanho da amostra.

!!! note "Erro-padrão e desvio-padrão"
    O erro-padrão descreve a variabilidade esperada da **estimativa** entre amostras, não a dispersão individual
    dos dados.

## Aplicação na Pi Júnior

A Pi Júnior foi contratada para fazer uma pesquisa de satisfação em uma empresa com 10 mil clientes. Antes da
coleta, será necessário definir:

1. Quem compõe a população?
2. Qual característica será investigada?
3. Como os participantes serão selecionados?
4. Qual será o tamanho da amostra?
5. Existem grupos que precisam estar representados?
6. Quais limitações podem comprometer a pesquisa?

!!! warning "Lembre-se"
    Uma amostra inadequada pode comprometer todo o projeto, mesmo que os cálculos posteriores estejam corretos.

## Exercício de fixação

!!! question "Desafio: planejamento de uma pesquisa de satisfação"
    Uma empresa possui 8 mil clientes ativos distribuídos em quatro regiões. Ela deseja avaliar a satisfação dos
    clientes e compreender se existem diferenças entre as regiões.

**O que fazer:**

1. Identifique a população.
2. Defina uma estratégia de amostragem.
3. Justifique a escolha do método.
4. Identifique possíveis vieses.
5. Simule a seleção de uma amostra em Python.
6. Calcule média, mediana e desvio-padrão das respostas.
7. Construa uma visualização da distribuição das avaliações.

!!! tip "Dados para a simulação"
    Use a base fictícia abaixo como ponto de partida. As notas são sorteadas, então não representam clientes reais.

    ```python
    import numpy as np
    import pandas as pd

    rng = np.random.default_rng(42)
    clientes = pd.DataFrame({
        "id_cliente": range(1, 8001),
        "regiao": rng.choice(["Norte", "Sul", "Leste", "Oeste"], size=8000),
        "nota": rng.integers(0, 11, size=8000),
    })
    ```

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** que **você cria do zero**, com o planejamento amostral, a justificativa
    metodológica e a análise descritiva dos resultados.

## Checklist

Marque o que você já consegue fazer:

- [ ] Diferencio população, amostra, parâmetro e estatística.
- [ ] Comparo amostragem aleatória simples, estratificada, sistemática e por conveniência.
- [ ] Identifico um viés de seleção e sei que aumentar a amostra não o elimina.
- [ ] Interpreto média, mediana e desvio-padrão em conjunto.
- [ ] Explico a diferença entre desvio-padrão e erro-padrão.
- [ ] Planejo a amostra de uma pesquisa simples.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [OpenStax: Introductory Statistics 2e](https://openstax.org/books/introductory-statistics-2e/pages/preface) | Livro didático aberto | en | Amostragem, distribuições e Teorema Central do Limite. |

*Links verificados em: 03/12/2026*

## Veja também

- [Probabilidade](probabilidade.md)
- [Intervalos de confiança](intervalos-de-confianca.md)
- [Testes de hipótese e p-valor](testes-de-hipotese.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/05-amostragem.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
