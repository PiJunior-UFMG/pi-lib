# Testes de hipótese e p-valor

!!! info "Para quem é este guia"
    Para quem já conhece [amostragem](amostragem.md) e [intervalos de confiança](intervalos-de-confianca.md).

**Ao final, você será capaz de:**

- formular a hipótese nula e a hipótese alternativa;
- explicar nível de significância, erros tipo I e II e poder estatístico;
- interpretar corretamente o p-valor;
- executar um teste t de uma amostra em Python;
- separar significância estatística de relevância empresarial.

## Apresentação

Em projetos empresariais, frequentemente precisamos avaliar afirmações sobre o comportamento de uma organização.

Imagine que uma empresa implementou um novo processo de atendimento e quer saber se o tempo médio de espera
realmente diminuiu. A equipe observa uma redução na média, mas essa diferença pode vir da variabilidade natural
dos dados, e não do novo processo.

Como avaliar se há evidência estatística suficiente? Uma das ferramentas para isso é o **teste de hipótese**.

## O que é um teste de hipótese?

É um procedimento estatístico para avaliar uma afirmação sobre um parâmetro populacional usando informações de
uma amostra. Envolve formular hipóteses, escolher um método e interpretar os resultados.

!!! tip "Ideia central"
    O teste **não comprova** uma afirmação. Ele avalia se os dados fornecem evidências suficientes para
    **rejeitar** uma hipótese, considerando um modelo estatístico e critérios definidos previamente.

## Hipótese nula e hipótese alternativa

| Hipótese | Papel |
|----------|-------|
| **Nula** (\(H_0\)) | Hipótese de referência. Frequentemente expressa ausência de diferença, efeito ou associação. |
| **Alternativa** (\(H_1\) ou \(H_a\)) | Afirmação que investigamos como alternativa à nula. |

!!! note "Exemplo: tempo de atendimento"
    Uma empresa afirma que o tempo médio de atendimento é de 20 minutos. Após uma nova metodologia, quer avaliar
    se o tempo foi reduzido.

$$
H_0:\mu=20 \qquad H_1:\mu<20
$$

Aqui, \(\mu\) é o tempo médio de atendimento da população. É um teste **unilateral à esquerda**, pois investigamos
especificamente uma redução.

!!! warning "Formule antes de olhar os resultados"
    Isso evita adaptar o teste ao resultado que se deseja encontrar.

## Nível de significância

Representado por \(\alpha\), é um limite definido **antes** do teste. Estabelece a probabilidade máxima tolerada de
cometer um erro do tipo I, dentro do procedimento.

Valores frequentes: 0,10 (10%), 0,05 (5%) e 0,01 (1%).

!!! warning "O que \(\alpha = 0{,}05\) não significa"
    Não significa que há 5% de probabilidade de a hipótese nula ser verdadeira.

## Erros em testes de hipótese

| Tipo | Definição | Exemplo empresarial |
|------|-----------|---------------------|
| **Erro tipo I** | Rejeitar uma hipótese nula verdadeira. | Concluir que o novo processo reduziu o tempo quando não houve redução. |
| **Erro tipo II** | Não rejeitar uma hipótese nula falsa. | Não identificar uma redução que de fato existe. |

O erro tipo I está associado a \(\alpha\); o tipo II, à probabilidade \(\beta\).

A capacidade de o teste identificar um efeito existente é o **poder estatístico**:

$$
\text{Poder}=1-\beta
$$

O tamanho da amostra, a variabilidade dos dados e a magnitude do efeito influenciam o poder.

## O que é o p-valor?

É uma medida da compatibilidade dos dados observados com a hipótese nula e o modelo estatístico adotado.

Mais precisamente: é a probabilidade de obter um resultado **tão extremo quanto o observado, ou mais extremo**,
supondo verdadeiros a hipótese nula e os pressupostos do teste.

*Exemplo:* \(p=0{,}03\) significa que, sob \(H_0\) e o modelo do teste, a probabilidade de um resultado tão extremo
quanto o obtido, ou mais, é de 3%.

!!! warning "O p-valor NÃO representa"
    - a probabilidade de a hipótese nula ser verdadeira;
    - a probabilidade de os resultados terem ocorrido "por acaso", sem especificar um modelo;
    - a magnitude do efeito observado;
    - a importância empresarial de uma diferença.

Um p-valor pequeno pode indicar incompatibilidade dos dados com \(H_0\), mas não demonstra que o efeito é relevante
para o negócio.

## Como interpretar o p-valor?

| Condição | Decisão |
|----------|---------|
| \(p\leq\alpha\) | Rejeitar \(H_0\). |
| \(p>\alpha\) | Não rejeitar \(H_0\). |

Considerando \(\alpha=0{,}05\):

- **Situação A,** \(p=0{,}02\): rejeitamos \(H_0\). Há evidência estatística, segundo o teste, em favor de \(H_1\).
- **Situação B,** \(p=0{,}12\): não rejeitamos \(H_0\).

!!! warning "Não rejeitar não é comprovar"
    Significa apenas que os dados não forneceram evidências suficientes para rejeitar \(H_0\) pelo critério adotado.

## Etapas de um teste de hipótese

1. **Definir o problema:** identificar a afirmação a investigar.
2. **Formular as hipóteses:** definir \(H_0\) e \(H_1\).
3. **Escolher o nível de significância:** definir \(\alpha\) previamente.
4. **Selecionar o teste:** considerar o tipo de variável, o desenho da pesquisa e os pressupostos.
5. **Calcular a estatística e o p-valor:** usar os dados e o método escolhido.
6. **Tomar a decisão estatística:** rejeitar ou não rejeitar \(H_0\).
7. **Interpretar o resultado:** explicar o que foi encontrado e as limitações.

## Exemplo prático: um novo atendimento

Uma empresa quer saber se uma nova metodologia reduziu o tempo médio de atendimento. A referência histórica é de
20 minutos. Após a mudança, foram coletadas 25 observações, com média de 18 minutos e desvio-padrão amostral de
4 minutos.

Usaremos um **teste t de uma amostra**, com \(\alpha=0{,}05\).

$$
H_0:\mu=20 \qquad H_1:\mu<20
$$

**Estatística de teste:**

$$
t=\frac{\bar{x}-\mu_0}{s/\sqrt{n}}=\frac{18-20}{4/\sqrt{25}}=-2{,}5
$$

A média amostral está 2,5 erros-padrão abaixo do valor de referência.

**P-valor em Python:**

```python
from scipy import stats

media = 18
media_referencia = 20
desvio = 4
n = 25

t_stat = (media - media_referencia) / (desvio / n**0.5)
p_valor = stats.t.cdf(t_stat, df=n - 1)

print("Estatística t:", t_stat)
print("P-valor:", p_valor)
```

Como o teste é unilateral à esquerda, usamos a função de distribuição acumulada (`cdf`).

O p-valor é aproximadamente **0,0098**. Como \(0{,}0098<0{,}05\), **rejeitamos \(H_0\)**: há evidência estatística de
que o tempo médio é inferior a 20 minutos, considerando o modelo e os pressupostos utilizados.

!!! warning "Contextualize a conclusão"
    Se as observações não forem independentes ou a coleta tiver problemas, o resultado pode não representar a
    empresa. Também é preciso avaliar se reduzir dois minutos é **operacionalmente relevante**.

## Significância estatística e relevância empresarial

!!! tip "Um dos pontos mais importantes para a Pi Júnior"
    **Significativo não é sinônimo de importante.**

Com uma amostra muito grande, uma diferença de apenas 0,1 ponto na satisfação média pode ser estatisticamente
significativa sem representar melhoria relevante para o negócio. Já uma diferença expressiva pode não atingir
significância quando a amostra é pequena ou muito variável.

Uma análise profissional considera:

- magnitude da diferença;
- intervalo de confiança;
- tamanho da amostra;
- variabilidade;
- pressupostos do teste;
- impacto financeiro ou operacional;
- relevância da decisão para a empresa.

A decisão não deve se basear exclusivamente no p-valor.

## Cuidados metodológicos

| Erro a evitar | Por quê |
|---------------|---------|
| Ler o p-valor como probabilidade de \(H_0\) | Ele é calculado **supondo** \(H_0\). |
| Confundir correlação com causalidade | Uma relação observada não demonstra que uma variável causou a outra. |
| Mudar \(\alpha\) depois de ver os resultados | A decisão passa a ser guiada pelo resultado desejado. |
| Ignorar a magnitude do efeito | A diferença pode ser pequena demais para justificar uma intervenção. |
| Fazer muitos testes sem considerar multiplicidade | Aumenta a chance de achados aparentemente significativos por acaso. Pode ser necessário corrigir para comparações múltiplas. |

## Aplicação na Pi Júnior

Testes de hipótese podem aparecer em projetos como:

- comparação do desempenho de duas campanhas;
- avaliação de mudanças no tempo de atendimento;
- investigação de diferenças entre unidades de uma empresa;
- comparação de indicadores antes e depois de uma intervenção;
- avaliação de diferenças na satisfação dos clientes.

!!! warning "Estudo observacional não é experimento"
    Uma comparação antes e depois pode refletir sazonalidade, mudança de público ou fatores externos. Para atribuir
    causalidade à intervenção, o desenho da pesquisa precisa permitir essa interpretação.

## Exercício de fixação

!!! question "Desafio: avaliação de uma intervenção empresarial"
    Uma empresa modificou seu processo de atendimento e quer investigar se o tempo médio de espera diminuiu. A base
    traz os tempos registrados antes e depois da intervenção.

**O que fazer:**

1. Compreenda as características da base.
2. Identifique as variáveis relevantes.
3. Formule as hipóteses estatísticas.
4. Defina o nível de significância.
5. Verifique qual teste é adequado ao desenho da pesquisa.
6. Execute o teste em Python.
7. Interprete o p-valor.
8. Avalie a magnitude da diferença observada.
9. Apresente uma conclusão direcionada à gestão.

**Base de tempos:** [`tempos_atendimento.csv`](bases/tempos_atendimento.csv) (colunas `atendente_id`, `tempo_antes_min` e `tempo_depois_min`, em minutos).

!!! tip "Dica para o passo 5"
    O exemplo do [novo atendimento](#exemplo-pratico-um-novo-atendimento) compara **uma** amostra com um valor de referência. Aqui há dois momentos. Verifique se os
    dados são **pareados** (as mesmas unidades medidas antes e depois) ou **independentes**: os pressupostos e o
    teste mudam. No SciPy, veja `ttest_rel` (pareados) e `ttest_ind` (independentes).

!!! success "Entregável esperado"
    Um **notebook Jupyter (`.ipynb`)** que **você cria do zero**, com as hipóteses, os procedimentos
    estatísticos, os resultados e uma interpretação empresarial fundamentada.

## Checklist

Marque o que você já consegue fazer:

- [ ] Formulo \(H_0\) e \(H_1\) antes de analisar os resultados.
- [ ] Diferencio erro tipo I de erro tipo II e explico o poder estatístico.
- [ ] Interpreto o p-valor sem tratá-lo como probabilidade de \(H_0\).
- [ ] Sei que "não rejeitar \(H_0\)" não é comprová-la.
- [ ] Executo um teste t de uma amostra em Python.
- [ ] Avalio a relevância empresarial além da significância estatística.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---------|------|--------|----------|
| [NIST: Critical values and p values](https://itl.nist.gov/div898/handbook/prc/section1/prc131.htm) | Manual de referência | en | Fundamentos de testes e p-valores. |
| [Greenland et al. (2016): Statistical tests, P values, confidence intervals, and power](https://pmc.ncbi.nlm.nih.gov/articles/PMC4877414) | Artigo científico | en | Interpretações equivocadas de resultados estatísticos. |
| [SciPy: scipy.stats.ttest_ind](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_ind.html) | Documentação oficial | en | Teste t para amostras independentes. |

*Links verificados em: 03/12/2026*

## Veja também

- [Amostragem e distribuições](amostragem.md)
- [Intervalos de confiança](intervalos-de-confianca.md)
- [Estudo de caso: diagnóstico de uma campanha comercial](diagnostico-de-campanha.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/07-testes-hipotese-pvalor.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
