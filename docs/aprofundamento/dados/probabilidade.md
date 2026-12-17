# Probabilidade

!!! info "Para quem é este guia"
    Para quem já tem uma noção de [Ciência de Dados](introducao.md), [Pandas](pandas.md) e [visualização](visualizacao.md).
    Esses guias ajudam, mas não são obrigatórios.

**Ao final, você será capaz de:**

- explicar o conceito de probabilidade e sua relação com a incerteza;
- identificar experimentos aleatórios, espaços amostrais e eventos;
- calcular probabilidades simples e complementares;
- diferenciar eventos independentes e dependentes;
- interpretar uma probabilidade condicional;
- reconhecer variáveis aleatórias discretas e contínuas;
- compreender, em nível introdutório, as distribuições binomial e normal;
- relacionar probabilidade a amostragem e inferência estatística.

## Apresentação

Em projetos de análise de dados, nem sempre temos acesso a todas as informações necessárias para conhecer uma realidade com certeza. Muitas vezes trabalhamos com uma amostra, observamos ocorrências anteriores ou precisamos estimar a possibilidade de determinado resultado acontecer.

Imagine que uma empresa júnior realizou 100 contatos comerciais e recebeu 20 respostas positivas. A taxa observada de respostas positivas foi de 20%. Esse resultado oferece uma referência para compreender o desempenho da abordagem, mas não garante que os próximos 100 contatos produzirão exatamente 20 respostas positivas.

A probabilidade é uma ferramenta matemática para representar e estudar situações de incerteza. Ela será importante para compreender como os resultados variam, como amostras se comportam e por que intervalos de confiança e testes de hipótese são necessários.

!!! tip "Ideia central"
    Probabilidade não é uma previsão infalível. É uma forma de quantificar a incerteza a partir de um modelo, de hipóteses e das informações disponíveis.

## O que é probabilidade?

Probabilidade é uma medida numérica da possibilidade de ocorrência de um evento. Seu valor varia de 0 a 1, ou de 0% a 100%.

- **Probabilidade 0:** o evento é impossível dentro do modelo considerado.
- **Probabilidade 0,5:** o evento tem probabilidade de 50%.
- **Probabilidade 1:** o evento é certo dentro do modelo considerado.

Em situações simples, quando todos os resultados possíveis são igualmente prováveis, podemos calcular:

$$
P(A)=\frac{\text{número de resultados favoráveis a }A}
{\text{número total de resultados possíveis}}
$$

!!! note "Exemplo: avaliação de projetos"
    Uma empresa possui 10 projetos concluídos. Sete receberam avaliação positiva dos clientes. Se cada projeto tiver a mesma chance de ser selecionado, a probabilidade de selecionar um projeto com avaliação positiva é:

    $$
    P(A)=\frac{7}{10}=0{,}7=70\%
    $$

!!! warning "Atenção à interpretação"
    A fórmula de casos favoráveis sobre casos possíveis pressupõe resultados igualmente prováveis. Em situações empresariais reais, essa condição nem sempre existe. Nesses casos, a probabilidade pode ser estimada a partir de dados ou definida por um modelo apropriado.

## Experimentos aleatórios, espaço amostral e eventos

Para estudar probabilidades, precisamos compreender três conceitos fundamentais.

- **Experimento aleatório:** processo cujo resultado não pode ser conhecido com certeza antes de sua realização, embora os resultados possíveis sejam identificáveis.
- **Espaço amostral:** conjunto de todos os resultados possíveis de um experimento.
- **Evento:** resultado ou conjunto de resultados do espaço amostral que desejamos estudar.

!!! note "Exemplo: seleção de um projeto"
    Considere a seleção aleatória de um projeto entre os projetos concluídos pela Pi Júnior.

    - Espaço amostral: todos os projetos concluídos.
    - Evento A: o projeto foi entregue dentro do prazo.
    - Evento B: o projeto recebeu avaliação positiva do cliente.

    Podemos investigar a probabilidade de selecionar um projeto entregue no prazo ou de selecionar um projeto que tenha sido entregue no prazo e recebido avaliação positiva.

## Operações básicas com eventos

Além de calcular a probabilidade de um evento isolado, podemos estudar relações entre eventos.

### Evento complementar

O complemento de um evento A, representado por \(A^c\), corresponde à situação em que A não ocorre.

$$
P(A^c)=1-P(A)
$$

Se a probabilidade estimada de um contato comercial resultar em resposta positiva é de 20%, a probabilidade complementar de não obter uma resposta positiva é:

$$
P(A^c)=1-0{,}20=0{,}80=80\%
$$

### União de eventos

A união \(A\cup B\) representa a ocorrência de A, de B ou de ambos.

$$
P(A\cup B)=P(A)+P(B)-P(A\cap B)
$$

Subtraímos a interseção porque ela seria contada duas vezes ao somar \(P(A)\) e \(P(B)\).

### Interseção de eventos

A interseção \(A\cap B\) representa a ocorrência simultânea dos eventos A e B.

Por exemplo, podemos estudar a probabilidade de um projeto ter sido entregue no prazo **e** ter recebido uma avaliação positiva.

!!! tip "Como reconhecer as operações"
    - **Complementar:** A não acontece.
    - **União:** A ou B acontece, incluindo a possibilidade de ambos.
    - **Interseção:** A e B acontecem simultaneamente.

## Eventos independentes e dependentes

Dois eventos são independentes quando a ocorrência de um não altera a probabilidade de ocorrência do outro. São dependentes quando essa ocorrência altera a probabilidade do outro.

Para eventos independentes:

$$
P(A\cap B)=P(A)\cdot P(B)
$$

!!! note "Exemplo: seleção sem reposição"
    Imagine uma lista com 10 projetos, dos quais 4 são de análise de dados. Selecionamos um projeto e, sem devolvê-lo à lista, selecionamos outro.

    A segunda seleção depende da primeira, pois a composição da lista muda após a retirada do primeiro projeto. Portanto, não devemos tratar as duas seleções como independentes.

!!! warning "Cuidado com a independência"
    Não basta que dois eventos sejam diferentes para que sejam independentes. A independência é uma propriedade da relação entre suas probabilidades e precisa ser justificada pelo contexto ou pelo modelo adotado.

## Probabilidade condicional

A probabilidade condicional representa a probabilidade de um evento ocorrer sabendo que outro evento já ocorreu. É representada por \(P(A\mid B)\), lida como “probabilidade de A dado B”.

Quando \(P(B)>0\):

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)}
$$

!!! note "Exemplo: segmentação de clientes"
    Uma empresa analisa seus clientes e deseja saber se a contratação de projetos varia conforme o segmento de atuação.

    Podemos investigar:

    - a probabilidade de um cliente contratar um projeto;
    - a probabilidade de um cliente contratar um projeto sabendo que pertence a determinado segmento.

    A segunda pergunta é condicional: restringimos a análise aos clientes daquele segmento.

A probabilidade condicional é útil em análises de segmentação, comportamento de clientes e identificação de padrões. Entretanto, uma associação entre eventos não demonstra, por si só, que um deles causa o outro.

## Variáveis aleatórias

Uma variável aleatória associa um valor numérico ao resultado de um experimento aleatório. Em termos práticos, ela permite representar quantitativamente um resultado incerto.

### Variável aleatória discreta

Assume valores contáveis, geralmente inteiros.

**Exemplos:**

- quantidade de clientes que responderam a uma campanha;
- número de projetos contratados em um mês;
- quantidade de chamados recebidos em um dia.

### Variável aleatória contínua

Pode assumir qualquer valor em um intervalo, conforme a precisão da medição.

**Exemplos:**

- tempo de conclusão de um projeto;
- duração de um atendimento;
- valor de faturamento de uma empresa.

!!! tip "Por que essa distinção importa?"
    O tipo de variável influencia a maneira como descrevemos os dados e escolhemos modelos estatísticos. Uma contagem de ocorrências e uma medida de tempo, por exemplo, não precisam seguir a mesma distribuição.

## Distribuições de probabilidade

Uma distribuição de probabilidade descreve como as probabilidades estão associadas aos possíveis valores de uma variável aleatória. Aqui, vamos conhecer duas distribuições que aparecem também nos outros guias.

### Distribuição binomial

A distribuição binomial descreve a quantidade de sucessos em um número fixo de tentativas, quando cada tentativa tem dois resultados possíveis, as tentativas são independentes e a probabilidade de sucesso permanece constante.

**Exemplo:** quantidade de respostas positivas em uma campanha com 20 contatos, considerando que cada contato pode resultar em resposta positiva ou não.

Se \(X\) representa a quantidade de sucessos, \(n\) o número de tentativas e \(p\) a probabilidade de sucesso em cada tentativa, então:

$$
P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}
$$

Não é necessário memorizar ou desenvolver essa fórmula neste momento. O mais importante é reconhecer quando o cenário pode ser descrito por um modelo binomial.

### Distribuição normal

A distribuição normal é uma distribuição contínua, simétrica e com formato de sino. É caracterizada por dois parâmetros:

- **Média (\(\mu\)):** indica o centro da distribuição.
- **Desvio padrão (\(\sigma\)):** representa a dispersão dos valores em torno da média.

A distribuição normal aparece em diversos modelos estatísticos e é especialmente importante para compreender a distribuição amostral, os intervalos de confiança e alguns testes de hipótese.

!!! warning "Não confunda"
    Nem todo conjunto de dados apresenta distribuição normal. A normalidade não deve ser presumida apenas porque uma análise estatística será realizada. É necessário considerar o método, os dados e os pressupostos envolvidos.

## Aplicação computacional em Python

Python permite simular experimentos e comparar frequências observadas com probabilidades teóricas. A simulação não substitui a compreensão dos conceitos, mas ajuda a visualizar a variabilidade de resultados aleatórios.

### Simulando uma campanha comercial

Considere, apenas para fins didáticos, que cada contato tenha probabilidade de 20% de resultar em uma resposta positiva. Vamos simular 100 contatos.

```python
import numpy as np

# Reprodutibilidade dos resultados
np.random.seed(42)

# Simula 100 contatos:
# 1 representa resposta positiva; 0, ausência de resposta positiva
resultados = np.random.binomial(n=1, p=0.20, size=100)

sucessos = resultados.sum()
frequencia_observada = sucessos / len(resultados)

print("Respostas positivas:", sucessos)
print("Frequencia observada:", frequencia_observada)
```

A frequência observada pode ser diferente de 20%. Isso não significa necessariamente que o modelo esteja errado: resultados aleatórios variam de uma simulação para outra.

### Comparando várias campanhas simuladas

```python
import numpy as np

np.random.seed(42)

# 1.000 campanhas, cada uma com 100 contatos
campanhas = np.random.binomial(
    n=100,
    p=0.20,
    size=1000
)

taxas = campanhas / 100

print("Media das taxas:", taxas.mean())
print("Menor taxa observada:", taxas.min())
print("Maior taxa observada:", taxas.max())
```

Ao repetir a simulação muitas vezes, a média das taxas tende a se aproximar da probabilidade utilizada no modelo. Ainda assim, cada campanha individual pode apresentar um resultado diferente.

!!! tip "O que observar"
    A probabilidade teórica de sucesso foi definida como 20%, mas a taxa observada em uma campanha específica pode ficar acima ou abaixo desse valor. Essa diferença é uma manifestação da variabilidade aleatória, conceito retomado em [Amostragem](amostragem.md).

## Relação com amostragem e inferência

A probabilidade é uma base conceitual para a inferência estatística. Sua conexão com os outros guias pode ser resumida da seguinte forma:

1. **Probabilidade:** incerteza, eventos e distribuições.
2. **[Amostragem e distribuições](amostragem.md):** como os resultados variam entre amostras?
3. **[Intervalos de confiança](intervalos-de-confianca.md):** como estimar parâmetros considerando a incerteza?
4. **[Testes de hipótese e p-valor](testes-de-hipotese.md):** como avaliar evidências sobre afirmações?

Na amostragem, estudaremos como selecionar observações e como estatísticas variam de uma amostra para outra. Nos intervalos de confiança, utilizaremos essa variabilidade para construir estimativas. Nos testes de hipótese, avaliaremos se os dados oferecem evidências contra uma hipótese de referência.

## Aplicação na Pi Júnior

A probabilidade pode apoiar análises em diferentes contextos de consultoria e gestão:

- **Comercial:** estimar a frequência de respostas positivas em campanhas de prospecção.
- **Experiência do cliente:** analisar a ocorrência de avaliações positivas ou negativas.
- **Operações:** estudar a frequência de atrasos, retrabalhos ou chamados.
- **Segmentação:** comparar probabilidades de contratação entre grupos de clientes.
- **Planejamento:** representar cenários incertos e discutir riscos associados a decisões.

A probabilidade ajuda a organizar o raciocínio sobre incerteza, mas suas conclusões dependem da qualidade dos dados, da forma de coleta e das hipóteses utilizadas.

## Exercício de fixação

!!! question "Desafio: análise de uma campanha comercial"
    Uma empresa realizou uma campanha com 50 contatos. Para fins do exercício, considere que a probabilidade de cada contato resultar em uma resposta positiva seja de 20%.

    **O que fazer:**

    1. Explique qual é o experimento aleatório e identifique um possível espaço amostral.
    2. Defina uma variável aleatória para representar a quantidade de respostas positivas.
    3. Calcule a probabilidade de um contato não resultar em resposta positiva.
    4. Explique por que a quantidade de respostas positivas em 50 contatos pode ser representada por uma distribuição binomial, desde que os pressupostos sejam válidos.
    5. Simule uma campanha de 50 contatos em Python e calcule a frequência observada de respostas positivas.
    6. Repita a simulação 1.000 vezes e compare a distribuição dos resultados.
    7. Explique por que nem todas as campanhas simuladas apresentam exatamente 10 respostas positivas.
    8. Discuta quais condições reais poderiam fazer com que o modelo de 20% não fosse adequado.

    **Base de dados:** não é necessária. O exercício utiliza simulação computacional.

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** que **você cria do zero**, contendo a definição do problema, os cálculos,
    a simulação em Python, visualizações dos resultados e uma interpretação escrita em linguagem acessível.

## Checklist

Marque os itens que você já consegue realizar:

- [ ] Explico o que é probabilidade e interpreto seus valores entre 0 e 1.
- [ ] Diferencio experimento aleatório, espaço amostral e evento.
- [ ] Calculo probabilidades simples e complementares.
- [ ] Compreendo união e interseção de eventos.
- [ ] Diferencio eventos independentes e dependentes.
- [ ] Interpreto uma probabilidade condicional.
- [ ] Diferencio variáveis aleatórias discretas e contínuas.
- [ ] Reconheço situações que podem ser modeladas por distribuições binomial e normal.
- [ ] Simulo um experimento probabilístico em Python e interpreto a variação dos resultados.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [OpenStax — Introductory Statistics](https://openstax.org/books/introductory-statistics-2e/pages/1-introduction) | Livro didático aberto | en | Referência para fundamentos de estatística e probabilidade. |
| [Penn State — STAT 414](https://online.stat.psu.edu/stat414/) | Material universitário | en | Probabilidade, variáveis aleatórias e distribuições. |
| [NumPy — Random sampling](https://numpy.org/doc/stable/reference/random/index.html) | Documentação oficial | en | Geração de números aleatórios e simulação computacional. |
| [SciPy — Statistics](https://docs.scipy.org/doc/scipy/reference/stats.html) | Documentação oficial | en | Funções estatísticas e distribuições de probabilidade em Python. |

*Links de referência consultados em: 03/12/2026.*

## Veja também

- [Amostragem e distribuições](amostragem.md)
- [Intervalos de confiança](intervalos-de-confianca.md)
- [Testes de hipótese e p-valor](testes-de-hipotese.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/04-probabilidade.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
