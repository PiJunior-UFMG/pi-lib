# Intervalos de confiança

!!! info "Para quem é este guia"
    Para quem já conhece os conceitos de amostra e erro-padrão, explicados em [Amostragem](amostragem.md).

**Ao final, você será capaz de:**

- explicar o que é um intervalo de confiança;
- interpretar corretamente o nível de confiança;
- calcular o intervalo de confiança para uma média e para uma proporção;
- identificar o que torna um intervalo mais largo ou mais estreito;
- comunicar a incerteza de uma estimativa a um gestor.

## Apresentação

Ao trabalhar com amostras, raramente conhecemos exatamente o valor de uma característica da população.

Imagine que uma empresa quer descobrir o nível médio de satisfação de seus clientes. Após selecionar uma amostra,
encontramos uma média de 8,2 pontos.

Seria incorreto afirmar que a satisfação média de **todos** os clientes é exatamente 8,2. A estimativa vem de uma
amostra e está sujeita à variabilidade amostral.

Os **intervalos de confiança** permitem expressar essa incerteza por meio de uma faixa de valores plausíveis para
um parâmetro populacional.

## O que é um intervalo de confiança?

É uma estimativa intervalar construída a partir de dados amostrais, por um procedimento que possui determinada
cobertura de longo prazo.

Em vez de apresentar somente uma estimativa pontual, apresentamos um limite inferior e um limite superior.

!!! note "Exemplo"
    - Média amostral: 8,2
    - Limite inferior: 7,9
    - Limite superior: 8,5

$$
IC=[7{,}9;\ 8{,}5]
$$

Assim, o leitor vê a estimativa e também a sua incerteza.

## Nível de confiança

Um dos níveis mais utilizados é o de **95%**.

Na interpretação frequentista, se repetíssemos muitas vezes o procedimento de amostragem e construção dos
intervalos, aproximadamente 95% dos intervalos produzidos conteriam o verdadeiro parâmetro, desde que os
pressupostos do método fossem atendidos.

!!! warning "Interpretação equivocada comum"
    Isso **não** significa que há 95% de probabilidade de o parâmetro estar dentro de um intervalo específico já
    calculado.

## Estimativa pontual e margem de erro

A estrutura geral de um intervalo é:

$$
IC=\text{Estimativa}\pm\text{Margem de erro}
$$

Nos procedimentos simétricos mais comuns, a **margem de erro** é a distância entre a estimativa central e cada
limite. Ela depende principalmente de:

- variabilidade dos dados;
- tamanho da amostra;
- nível de confiança;
- método estatístico utilizado.

Quanto menor a incerteza da estimativa, mais estreito tende a ser o intervalo.

## Intervalo de confiança para uma média

Quando o desvio-padrão populacional é desconhecido, é comum usar o intervalo baseado na **distribuição t de
Student**:

$$
IC=\bar{x}\pm t_{\alpha/2,\,n-1}\,\frac{s}{\sqrt{n}}
$$

Em que:

- \(\bar{x}\): média amostral;
- \(t_{\alpha/2,\,n-1}\): valor crítico da distribuição t;
- \(s\): desvio-padrão amostral;
- \(n\): tamanho da amostra.

!!! warning "Pressupostos"
    O procedimento pressupõe observações independentes e condições adequadas para usar a distribuição t. Em
    amostras pequenas, avalie com atenção a distribuição dos dados e os valores extremos.

### Exemplo empresarial

Uma empresa selecionou 36 clientes para avaliar a satisfação com um serviço: média 8,0, desvio-padrão 1,5 e
nível de confiança de 95%.

**Erro-padrão:**

$$
EP=\frac{1{,}5}{\sqrt{36}}=0{,}25
$$

**Margem de erro** (com 35 graus de liberdade, o valor crítico bilateral é aproximadamente 2,030):

$$
ME=2{,}030\times0{,}25\approx0{,}508
$$

**Intervalo:**

$$
IC=8{,}0\pm0{,}508\approx[7{,}49;\ 8{,}51]
$$

O resultado comunica uma estimativa intervalar da satisfação média da população de clientes.

## Fatores que influenciam o intervalo

| Fator | Efeito |
|-------|--------|
| **Tamanho da amostra** | Em condições semelhantes, aumentá-lo reduz o erro-padrão e tende a estreitar o intervalo. |
| **Variabilidade dos dados** | Quanto maior a dispersão, maior tende a ser a incerteza. |
| **Nível de confiança** | Aumentá-lo geralmente alarga o intervalo. |

Com os mesmos dados e o mesmo procedimento, um intervalo de 99% tende a ser mais amplo que um de 95%, porque
buscamos maior cobertura de longo prazo.

## Calculando intervalos com Python

Podemos usar a biblioteca **SciPy**:

```python
import numpy as np
from scipy import stats

dados = np.array([
    8, 7, 9, 8, 10, 7,
    9, 8, 8, 9, 7, 10,
    8, 9, 8, 7, 9, 8,
])

media = np.mean(dados)
n = len(dados)
desvio = np.std(dados, ddof=1)
erro_padrao = desvio / np.sqrt(n)

ic = stats.t.interval(
    confidence=0.95,
    df=n - 1,
    loc=media,
    scale=erro_padrao,
)

print("Média:", media)
print("Intervalo de confiança:", ic)
```

O parâmetro `ddof=1` calcula o desvio-padrão **amostral**. O resultado apresenta os limites inferior e superior.

!!! tip "O software não decide por você"
    Ele executa os cálculos, mas a escolha do procedimento e a interpretação são responsabilidade do analista.

## Intervalo de confiança para uma proporção

Uma empresa pesquisou 200 clientes e 160 demonstraram satisfação. A proporção amostral é:

$$
\hat{p}=\frac{160}{200}=0{,}8
$$

Ou seja, 80% dos participantes.

Uma **aproximação normal**, sob condições apropriadas, tem a estrutura:

$$
IC=\hat{p}\pm z_{\alpha/2}\sqrt{\frac{\hat{p}(1-\hat{p})}{n}}
$$

Essa aproximação pode ter desempenho inadequado em amostras pequenas ou quando a proporção está muito próxima de
zero ou um. Nesses casos, métodos como o **intervalo de Wilson** são preferíveis.

```python
from statsmodels.stats.proportion import proportion_confint

sucessos = 160
total = 200

ic = proportion_confint(
    count=sucessos,
    nobs=total,
    alpha=0.05,
    method="wilson",
)

print(ic)  # aproximadamente (0.739, 0.850)
```

## Cuidados na interpretação

Um intervalo de confiança **não corrige** problemas na coleta. Com viés de seleção, o intervalo pode estar
matematicamente correto dentro do modelo e ainda não representar a população desejada.

!!! warning "Intervalo estreito não garante qualidade"
    Uma estimativa pode ser muito precisa e, ainda assim, estar sistematicamente distante do verdadeiro parâmetro.

Considere sempre:

- como a amostra foi selecionada;
- se há observações dependentes;
- se os pressupostos do método foram atendidos;
- qual população está sendo representada;
- se o procedimento usado foi o adequado.

## Aplicação na Pi Júnior

Em uma pesquisa de satisfação, o relatório final não deveria apresentar somente a média. Uma entrega mais
completa pode conter:

- média das respostas;
- quantidade de participantes;
- método de amostragem;
- intervalo de confiança;
- distribuição das avaliações;
- limitações da pesquisa;
- recomendações para a empresa.

Assim o cliente compreende o resultado observado **e** a incerteza da estimativa.

## Exercício de fixação

!!! question "Desafio: estimando a satisfação dos clientes"
    Uma empresa pesquisou 80 clientes selecionados para avaliar a qualidade do atendimento.

**Com as respostas recebidas:**

1. Calcule a média das avaliações.
2. Calcule o desvio-padrão amostral.
3. Calcule o erro-padrão.
4. Construa um intervalo de confiança de 95%.
5. Construa um intervalo de confiança de 99%.
6. Compare a amplitude dos intervalos.
7. Explique o significado dos resultados para o gestor.

**Base de respostas:** [`avaliacoes_atendimento.csv`](bases/avaliacoes_atendimento.csv) (colunas `cliente_id` e `nota`, de 0 a 10).

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** que **você cria do zero**, com os cálculos, a interpretação dos
    resultados e uma breve recomendação empresarial.

## Checklist

Marque o que você já consegue fazer:

- [ ] Explico o que um intervalo de confiança comunica.
- [ ] Interpreto "95% de confiança" sem tratá-lo como probabilidade do parâmetro.
- [ ] Calculo o intervalo para uma média usando a distribuição t.
- [ ] Sei quando preferir o intervalo de Wilson para uma proporção.
- [ ] Explico o efeito do tamanho da amostra, da variabilidade e do nível de confiança.
- [ ] Reconheço que o intervalo não corrige uma coleta enviesada.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [OpenStax: Confidence Intervals](https://openstax.org/books/introductory-statistics/pages/8-introduction) | Livro didático aberto | en | Intervalos para médias e proporções. |
| [SciPy: scipy.stats.t](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.t.html) | Documentação oficial | en | Distribuição t e o método `interval`. |
| [statsmodels: proportion_confint (v0.13.5)](https://www.statsmodels.org/v0.13.5/generated/statsmodels.stats.proportion.proportion_confint.html) | Documentação oficial | en | Intervalos para proporções, incluindo Wilson. |

*Links verificados em: 03/12/2026*

## Veja também

- [Amostragem e distribuições](amostragem.md)
- [Testes de hipótese e p-valor](testes-de-hipotese.md)
- [Estudo de caso: diagnóstico de uma campanha comercial](diagnostico-de-campanha.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/06-intervalos-confianca.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
