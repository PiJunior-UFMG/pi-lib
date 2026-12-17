# Estudo de caso: diagnóstico de uma campanha comercial

Uma análise orientada por dados para compreender o desempenho de uma campanha, avaliar a qualidade da base de
leads e produzir evidências que apoiem uma decisão comercial.

## Apresentação

Uma empresa júnior realizou uma campanha para divulgar seus serviços de análise de dados e automação. Ao final
da ação, a equipe comercial reuniu informações sobre os contatos realizados, as respostas recebidas, as
propostas enviadas e os projetos fechados.

A diretoria quer entender se a campanha trouxe resultados satisfatórios e quais aspectos do processo comercial
merecem atenção. A base, entretanto, não está necessariamente pronta para análise: podem existir registros
duplicados, campos incompletos e diferenças entre os perfis dos leads.

Seu papel será atuar como **analista de dados**. A partir da base disponibilizada para o desafio, você deverá
preparar os dados, explorar os resultados, construir visualizações e utilizar conceitos de probabilidade e
inferência estatística para responder às perguntas da equipe.

!!! question "Pergunta central"
    O que os dados permitem afirmar sobre o desempenho da campanha e quais decisões comerciais podem ser
    justificadas a partir dessa análise?

### Informações gerais

- **Conteúdos reunidos:** [Introdução à Ciência de Dados](introducao.md), [Pandas](pandas.md), [Visualização de
  dados](visualizacao.md), [Probabilidade](probabilidade.md), [Amostragem e distribuições](amostragem.md), [Intervalos de
  confiança](intervalos-de-confianca.md) e [Testes de hipótese e p-valor](testes-de-hipotese.md).
- **Tempo estimado:** de 6 a 8 horas.
- **Ferramentas sugeridas:** Python, Jupyter Notebook ou Google Colab, Pandas, NumPy, Matplotlib, Seaborn e SciPy.
- **Formato sugerido:** repositório GitHub ou pasta do desafio contendo notebook, relatório e arquivos
  necessários para reproduzir a análise.

### Objetivos de aprendizagem

Ao concluir o desafio, espera-se que você consiga:

- reconhecer as etapas de um projeto de Ciência de Dados e relacioná-las a um problema empresarial;
- inspecionar, limpar, transformar e documentar uma base com Pandas;
- construir visualizações adequadas às perguntas investigadas;
- diferenciar população, amostra, parâmetro e estatística;
- compreender a incerteza associada a estimativas amostrais;
- calcular e interpretar intervalos de confiança;
- formular e executar um teste de hipótese;
- comunicar resultados sem extrapolar o que os dados permitem concluir.

## 1. Contexto do problema

A campanha foi realizada ao longo de um período comercial. Cada linha da base representa um registro de lead
associado à campanha. A equipe deseja acompanhar o **funil** desde o primeiro contato até o fechamento de um
projeto.

Considere as seguintes definições:

- **Lead:** potencial cliente que recebeu ou demonstrou interesse na comunicação da empresa.
- **Resposta positiva:** lead que respondeu demonstrando interesse em conversar sobre uma possível solução.
- **Proposta enviada:** lead que recebeu uma proposta comercial.
- **Projeto fechado:** lead que se converteu em cliente.
- **Ticket:** valor financeiro associado a um projeto fechado.
- **Satisfação:** avaliação atribuída pelo cliente após a conclusão do projeto, em uma escala de 0 a 10.

!!! note "Dados fictícios"
    A base contém dados **fictícios** e foi construída exclusivamente para fins educacionais. Portanto, não
    representa resultados reais da Pi Júnior ou de qualquer cliente.

## 2. Preparação do ambiente e conhecimento da base

### 2.1 Organização do projeto

Organize seu repositório de maneira que outra pessoa consiga compreender e reproduzir o trabalho. Uma
estrutura possível é:

```text
desafio-campanha-comercial/
├── data/
│   └── leads_campanha.csv
├── notebooks/
│   └── analise_campanha.ipynb
├── reports/
│   └── relatorio_executivo.pdf
├── README.md
├── pyproject.toml
└── uv.lock
```

Baixe a base [`leads_campanha.csv`](bases/leads_campanha.csv) e salve na pasta `data/` do seu projeto (estrutura acima) como cópia da base bruta e **não o modifique**: todo o
tratamento deve acontecer em um DataFrame separado.

!!! warning "Preserve a base original"
    **Não altere o arquivo original.** Faça a limpeza em um DataFrame separado e preserve a base bruta.

### 2.2 Dicionário de dados

A base contém as seguintes colunas:

| Coluna | Descrição |
|--------|-----------|
| `lead_id` | Identificador do registro do lead. |
| `data_contato` | Data em que o primeiro contato foi realizado. |
| `origem` | Canal pelo qual o lead foi obtido (por exemplo: indicação, evento, LinkedIn ou site). |
| `regiao` | Região geográfica informada para o lead. |
| `segmento` | Segmento de atuação da organização contatada. |
| `respondeu` | Indica se houve resposta positiva (1) ou não (0). |
| `proposta_enviada` | Indica se uma proposta foi enviada (1) ou não (0). |
| `projeto_fechado` | Indica se o lead se tornou cliente (1) ou não (0). |
| `valor_projeto` | Valor financeiro do projeto; deve estar vazio quando não houver projeto fechado. |
| `satisfacao` | Nota de satisfação de 0 a 10; disponível apenas para clientes com projeto concluído. |

### 2.3 Primeiro contato com os dados

Carregue o arquivo em um DataFrame e faça uma inspeção inicial.

- **2.1.** Importe as bibliotecas necessárias e carregue o arquivo CSV:

    ```python
    import pandas as pd

    df = pd.read_csv("data/leads_campanha.csv")
    ```
- **2.2.** Exiba as primeiras linhas, as dimensões da base, os nomes das colunas e os tipos de dados.
- **2.3.** Identifique quantos registros existem e quantos valores não nulos há em cada coluna.
- **2.4.** Calcule a quantidade e a proporção de valores ausentes por coluna.
- **2.5.** Verifique a existência de registros duplicados. Investigue especificamente se há valores repetidos em
  `lead_id`.
- **2.6.** Identifique valores fora do domínio esperado, como notas de satisfação menores que 0 ou maiores que
  10, valores financeiros negativos ou indicadores diferentes de 0 e 1.

!!! question "Questão para reflexão"
    Quais problemas encontrados podem comprometer a análise? Diferencie problemas que podem ser resolvidos por
    uma transformação dos dados daqueles que exigiriam **consultar a origem da informação**.

## 3. Preparação e limpeza dos dados

Antes de calcular indicadores, é necessário decidir como tratar os problemas encontrados. Não aplique uma
transformação apenas porque ela é tecnicamente possível: **explique por que ela é adequada ao contexto**.

- **3.1.** Crie uma cópia da base original para realizar o tratamento.
- **3.2.** Investigue os registros duplicados. Defina um critério para tratá-los e justifique sua decisão. Não
  remova linhas sem verificar se a duplicidade representa, de fato, um registro repetido.
- **3.3.** Analise os valores ausentes de cada variável. Para cada coluna afetada, indique se os registros devem
  ser removidos, mantidos ou preenchidos. Justifique a escolha.
- **3.4.** Converta `data_contato` para o tipo de data apropriado.
- **3.5.** Garanta que as variáveis indicadoras estejam em formato adequado para análise.
- **3.6.** Verifique a coerência entre as etapas do funil. Por exemplo: um registro marcado como projeto fechado
  deveria também possuir proposta enviada? Registre as inconsistências e explique como lidou com elas.
- **3.7.** Crie, se necessário, novas colunas que facilitem a análise. Toda variável derivada deve ter sua regra
  de construção documentada.

Ao final, apresente uma **tabela comparando a base antes e depois da limpeza**, contendo ao menos o número de
linhas, o número de duplicatas e a quantidade de valores ausentes.

!!! warning "Atenção"
    Não existe uma estratégia universal para tratar dados ausentes. A decisão depende do significado da
    variável, da quantidade de registros afetados e do risco de introduzir distorções.

## 4. Análise exploratória e indicadores comerciais

Com a base preparada, investigue o desempenho geral da campanha. Nesta etapa, o objetivo é **descrever o que
aconteceu**, sem ainda afirmar que um fator causou determinado resultado.

### 4.1 Indicadores do funil

Calcule e interprete os seguintes indicadores:

- **4.1.** Total de leads registrados.
- **4.2.** Quantidade e taxa de resposta positiva.
- **4.3.** Quantidade e taxa de envio de propostas.
- **4.4.** Quantidade e taxa de conversão em projetos fechados.
- **4.5.** Faturamento total e ticket médio dos projetos fechados.
- **4.6.** Nota média e mediana de satisfação dos clientes com avaliação disponível.

!!! tip "Informe sempre o denominador"
    Informe claramente o denominador utilizado em cada taxa. Por exemplo, a taxa de fechamento pode ser
    calculada em relação ao total de leads ou em relação ao total de propostas enviadas. Essas medidas
    respondem a **perguntas diferentes**.

### 4.2 Comparações e padrões

- **4.7.** Compare o desempenho por origem do lead. Quais canais apresentam maior volume de contatos? E quais
  apresentam maiores taxas de resposta e fechamento?
- **4.8.** Compare os resultados por segmento e região, observando o tamanho de cada grupo.
- **4.9.** Analise a evolução temporal dos contatos e dos projetos fechados.
- **4.10.** Investigue a distribuição dos valores dos projetos e das notas de satisfação. A média representa bem
  os dados ou existem assimetrias e valores extremos?
- **4.11.** Aponte pelo menos três achados relevantes. Para cada um, apresente o indicador que sustenta a
  observação e explique sua possível utilidade para a equipe comercial.

## 5. Visualização e comunicação

Construa visualizações que ajudem a equipe a compreender os resultados. Utilize Matplotlib e/ou Seaborn.

O notebook deverá conter, no mínimo:

- **5.1.** Um gráfico de barras para comparar a quantidade de leads por origem.
- **5.2.** Um gráfico que compare as taxas de resposta ou fechamento entre as origens. Inclua o tamanho dos
  grupos ou deixe explícito o número de observações utilizado em cada comparação.
- **5.3.** Um gráfico de linhas para representar a evolução temporal de uma métrica comercial.
- **5.4.** Um histograma para analisar a distribuição dos valores dos projetos ou das notas de satisfação.
- **5.5.** Um gráfico de dispersão que investigue a relação entre duas variáveis numéricas relevantes, caso a
  estrutura da base permita essa análise.

Para **cada visualização**, escreva de duas a quatro frases explicando:

- qual pergunta o gráfico procura responder;
- qual padrão pode ser observado;
- qual conclusão **não** pode ser extraída apenas daquele gráfico.

!!! note "Critérios de qualidade"
    Todos os gráficos devem apresentar título informativo, nomes dos eixos, unidades quando aplicáveis e
    legenda quando necessária. Evite escalas que distorçam a comparação e não utilize gráficos apenas para
    preencher requisitos.

## 6. Probabilidade e incerteza no funil

A equipe comercial também quer compreender a incerteza associada aos resultados observados.

Considere cada lead como uma observação e defina os eventos:

- \(R\): o lead respondeu positivamente;
- \(P\): uma proposta foi enviada;
- \(F\): o lead fechou um projeto.

- **6.1.** Calcule as probabilidades empíricas de \(R\), \(P\) e \(F\) na base limpa.
- **6.2.** Calcule a probabilidade de fechamento entre os leads que receberam uma proposta, isto é, \(P(F\mid P)\).
- **6.3.** Compare \(P(F)\) e \(P(F\mid P)\). Explique por que os denominadores são diferentes e o que cada medida
  informa.
- **6.4.** Escolha duas origens de leads e compare as taxas de resposta. Discuta se a diferença observada é
  suficiente para afirmar que uma origem é melhor.
- **6.5.** Explique por que não se deve assumir independência entre resposta, envio de proposta e fechamento sem
  justificativa.

### 6.1 Simulação

Utilize NumPy para realizar uma simulação de **pelo menos 5.000 campanhas hipotéticas**, cada uma com 100
contatos. Para começar, considere que a probabilidade de resposta positiva é igual à taxa de resposta observada
na base limpa.

- **6.6.** Simule o número de respostas positivas em cada campanha.
- **6.7.** Construa um histograma da distribuição simulada.
- **6.8.** Calcule a média e o desvio-padrão do número de respostas simuladas.
- **6.9.** Compare os resultados da simulação com o valor esperado de uma variável aleatória binomial com
  \(n=100\) e probabilidade igual à taxa observada.
- **6.10.** Explique quais hipóteses foram feitas ao representar o número de respostas por uma distribuição
  binomial e em que situações elas poderiam não ser adequadas.

## 7. Amostragem e distribuição amostral

Imagine que a diretoria não tenha disponibilidade para analisar todos os projetos concluídos e queira avaliar a
satisfação dos clientes a partir de uma amostra.

Considere como **população de interesse** todos os registros válidos de clientes com projeto concluído e nota de
satisfação disponível na base limpa. A variável de interesse será a nota de satisfação.

- **7.1.** Informe o tamanho da população considerada e calcule sua média e seu desvio-padrão. Esses valores
  serão utilizados apenas como referência didática nesta etapa.
- **7.2.** Retire uma amostra aleatória simples de tamanho 30, sem reposição. Registre uma **semente aleatória**
  para permitir a reprodução do resultado.
- **7.3.** Calcule a média, a mediana e o desvio-padrão da amostra.
- **7.4.** Compare a média amostral com a média da população. Explique por que elas não precisam ser iguais.
- **7.5.** Retire pelo menos 2.000 amostras aleatórias simples de tamanho 30, sem reposição. Calcule a média de
  cada amostra e armazene os resultados.
- **7.6.** Construa um histograma das médias amostrais. Calcule a média e o desvio-padrão dessa distribuição.
- **7.7.** Compare o desvio-padrão das observações individuais com o desvio-padrão das médias amostrais.
  Explique a diferença entre desvio-padrão e erro-padrão.
- **7.8.** Repita a simulação com tamanho amostral 60. O que acontece com a distribuição das médias e com o
  erro-padrão?

!!! question "Discussão sobre amostragem"
    Explique a diferença entre amostragem aleatória simples e amostragem estratificada. Se a satisfação
    variasse muito entre segmentos, qual seria a vantagem potencial de selecionar participantes de cada
    segmento? Por que uma amostra grande obtida por conveniência ainda pode produzir uma conclusão enviesada?

## 8. Intervalos de confiança e bootstrap

A partir da amostra de 30 clientes selecionada na seção anterior, estime a satisfação média da população de
clientes com projetos concluídos.

### 8.1 Intervalo de confiança para a média

- **8.1.** Calcule um intervalo de confiança de 95% para a média de satisfação. Declare a fórmula ou o
  procedimento utilizado e informe os valores necessários ao cálculo.
- **8.2.** Interprete o intervalo no contexto do problema. Sua interpretação deve considerar o processo de
  amostragem, e **não** afirmar que existe 95% de probabilidade de a média populacional fixa estar dentro do
  intervalo já calculado.
- **8.3.** Explique como o intervalo mudaria se o nível de confiança fosse de 99%, mantendo os demais fatores
  constantes.
- **8.4.** Explique o efeito esperado de dobrar o tamanho da amostra sobre a margem de erro.

### 8.2 Bootstrap

Agora utilize a amostra original de 30 clientes para estimar a variabilidade da média por reamostragem.

- **8.5.** Gere 5.000 reamostras bootstrap de tamanho 30, selecionando observações **com reposição**.
- **8.6.** Calcule a média de satisfação em cada reamostra e armazene os resultados em um vetor.
- **8.7.** Construa um histograma das médias bootstrap.
- **8.8.** Calcule os percentis 2,5 e 97,5 da distribuição bootstrap e apresente o intervalo correspondente.
- **8.9.** Compare o intervalo bootstrap com o intervalo de confiança calculado anteriormente. Eles são iguais?
  Se forem diferentes, discuta possíveis razões.
- **8.10.** Explique por que a reamostragem bootstrap é feita com reposição e por que reamostrar sem reposição
  não reproduz a variabilidade desejada.

## 9. Teste de hipótese

A equipe comercial utiliza nota 8,0 como referência interna para a satisfação média desejada. A diretoria quer
avaliar se os dados fornecem evidências de que a satisfação média dos clientes com projetos concluídos é
**diferente** desse valor.

Utilize a amostra aleatória simples de 30 clientes selecionada anteriormente. Defina, **antes de executar o
teste**:

$$
H_0: \mu = 8{,}0
\qquad\qquad
H_1: \mu \neq 8{,}0
$$

Considere nível de significância \(\alpha=0{,}05\).

- **9.1.** Explique o significado da hipótese nula e da hipótese alternativa no contexto do problema.
- **9.2.** Justifique a escolha de um teste para uma média e identifique os pressupostos relevantes para sua
  aplicação.
- **9.3.** Execute um teste \(t\) de uma amostra utilizando Python. Apresente a estatística de teste, os graus de
  liberdade e o p-valor.
- **9.4.** Compare o p-valor com o nível de significância e declare sua decisão em relação à hipótese nula.
- **9.5.** Escreva uma conclusão em linguagem não técnica, adequada para a diretoria.
- **9.6.** Explique o que seria um erro do tipo I e um erro do tipo II neste contexto.
- **9.7.** Discuta a diferença entre significância estatística e relevância empresarial. Uma diferença
  estatisticamente significativa necessariamente representa um problema comercial importante?

!!! warning "Importante"
    Não altere as hipóteses depois de observar os resultados. Não interprete o p-valor como a probabilidade de
    a hipótese nula ser verdadeira. Não rejeitar a hipótese nula também **não significa provar** que a média é
    exatamente 8,0.

## 10. Recomendações para a equipe comercial

Com base nas análises anteriores, produza recomendações objetivas para a equipe comercial.

- **10.1.** Apresente três achados que considera mais relevantes para a tomada de decisão.
- **10.2.** Para cada achado, indique a evidência quantitativa que o sustenta.
- **10.3.** Proponha duas ações que poderiam ser testadas em campanhas futuras.
- **10.4.** Para cada ação, indique qual indicador deveria ser acompanhado para avaliar seu resultado.
- **10.5.** Aponte limitações da análise: qualidade da base, tamanho e composição da amostra, variáveis não
  observadas e possíveis vieses.
- **10.6.** Separe explicitamente **o que os dados mostram**, **o que é uma hipótese explicativa** e **o que é uma
  recomendação**.

!!! tip "Prefira recomendações simples"
    Não é necessário que as recomendações sejam complexas. Uma recomendação bem delimitada, sustentada por
    evidências e acompanhada de uma métrica de avaliação é preferível a uma proposta ampla sem fundamentação.

## 11. Entregáveis

A entrega deverá conter:

1. **Notebook `analise_campanha.ipynb`:** código executável, organizado em seções, com comentários e
   interpretações após as análises. O notebook deve executar do início ao fim sem depender de arquivos locais
   não incluídos no repositório.
2. **Relatório executivo `relatorio_executivo.pdf`:** documento de até 4 páginas, destinado à diretoria,
   contendo problema, metodologia resumida, principais resultados, limitações e recomendações.
3. **`README.md`:** descrição do projeto, instruções de instalação e execução, estrutura dos arquivos e resumo
   dos principais resultados.
4. **Reprodutibilidade:** registro das bibliotecas utilizadas (`pyproject.toml` e `uv.lock`) e das sementes aleatórias adotadas nas
   simulações.

!!! info "Autonomia"
    O notebook é **criado por você** — não há um arquivo pronto para baixar. Organize as células como preferir,
    desde que o raciocínio fique documentado. Execute o notebook a partir da raiz da pasta do projeto, para que o caminho
    `data/leads_campanha.csv` funcione.

### 11.1 Orientação para o relatório executivo

O relatório não deve reproduzir todas as etapas do notebook. Ele deve **responder à pergunta central do desafio
de maneira direta**. Recomenda-se a seguinte organização:

1. **Problema e objetivo:** o que a equipe precisava entender?
2. **Dados e método:** qual base foi utilizada e quais procedimentos foram aplicados?
3. **Resultados:** quais são os três achados mais importantes? Inclua até três gráficos ou tabelas.
4. **Recomendações:** quais ações são sugeridas e quais indicadores devem ser acompanhados?
5. **Limitações:** quais cuidados devem ser considerados antes de tomar decisões?

## 12. Critérios de avaliação

A avaliação considera tanto a correção técnica quanto a capacidade de interpretar e comunicar os resultados.

| Critério | O que será observado | Peso |
|----------|----------------------|------|
| Compreensão do problema | Entendimento do contexto, definição de perguntas e coerência entre objetivo e análise. | 10% |
| Preparação dos dados | Inspeção, tratamento justificado de ausências e duplicatas e consistência das transformações. | 15% |
| Análise exploratória | Cálculo correto dos indicadores e interpretação cuidadosa dos resultados. | 15% |
| Visualização | Escolha adequada dos gráficos, clareza, precisão e capacidade de comunicação. | 10% |
| Probabilidade e simulação | Cálculos coerentes, simulação reprodutível e interpretação das hipóteses adotadas. | 10% |
| Amostragem e inferência | Compreensão da amostragem, erro-padrão, intervalos de confiança e bootstrap. | 20% |
| Teste de hipótese | Formulação, execução e interpretação correta do teste e do p-valor. | 10% |
| Comunicação e recomendações | Relatório objetivo, conclusões proporcionais às evidências e recomendações aplicáveis. | 10% |

!!! note "Sobre os pesos"
    São os do desafio original e mostram a ênfase de cada parte. Use como referência para revisar o seu trabalho.

## 13. Checklist antes da entrega

- [ ] O notebook executa integralmente do início ao fim.
- [ ] A base original foi preservada.
- [ ] As decisões de limpeza foram justificadas.
- [ ] Os indicadores apresentam denominadores explícitos.
- [ ] Os gráficos possuem títulos, eixos e unidades adequados.
- [ ] As simulações possuem sementes aleatórias registradas.
- [ ] Os intervalos de confiança e o teste de hipótese foram interpretados corretamente.
- [ ] O relatório distingue resultados, hipóteses e recomendações.
- [ ] O README contém instruções suficientes para reproduzir o projeto.

## Considerações finais

O objetivo deste desafio não é encontrar uma única resposta correta para o desempenho da campanha. O objetivo é
desenvolver um **processo de análise consistente**: compreender o problema, avaliar a qualidade dos dados,
selecionar métodos adequados, reconhecer incertezas e comunicar conclusões úteis.

Uma análise de dados de qualidade não é aquela que apresenta a maior quantidade de gráficos ou testes
estatísticos. É aquela que responde a uma pergunta relevante, explicita suas limitações e oferece evidências que
ajudam alguém a tomar uma decisão melhor.

## Veja também

- [Introdução à Ciência de Dados](introducao.md)
- [Pandas: manipulação, limpeza e filtragem](pandas.md)
- [Visualização de dados](visualizacao.md)
- [Probabilidade](probabilidade.md)
- [Amostragem e distribuições](amostragem.md)
- [Intervalos de confiança](intervalos-de-confianca.md)
- [Testes de hipótese e p-valor](testes-de-hipotese.md)

---

*Conteúdo original do [trainee-dados](https://github.com/Pijunior-TRAINEE/trainee-dados/blob/08bb52f6b6de8472faec7f74052d1a38cd0a1dd8/docs/desafio-campanha-comercial.md), mantido na íntegra. Só mudaram links, navegação e instruções de entrega.*
