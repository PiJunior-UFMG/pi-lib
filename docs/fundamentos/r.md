# Estatística: R

Este documento apresenta os fundamentos da linguagem **R** para análise estatística: instalação, vetores, *data frames*, leitura de dados, medidas descritivas, gráficos, probabilidade, intervalos de confiança, testes de hipótese e regressão linear.

Na **Pi Júnior**, o **[Python](python.md)** continua sendo a linguagem principal. O R é útil quando o foco do trabalho é **estatística**: pesquisas, experimentos e relatórios de análise. Testes e modelos já vêm com a linguagem, e boa parte do material acadêmico da área usa R.

O objetivo é dar a primeira visão e servir de consulta. Para se aprofundar, siga para um dos [cursos recomendados](#7-proximo-passo-cursos).

---

## 1. Introdução

**R** é uma linguagem livre, criada por estatísticos para analisar dados e produzir gráficos. O **RStudio** não é a linguagem: é o programa mais usado para escrever e executar código R.

### R ou Python?

| Situação | Escolha |
| :--- | :--- |
| Teste estatístico, regressão ou análise de pesquisa | R |
| O cliente ou o pesquisador já trabalha com R | R |
| Automação, *scraping*, chatbot, API ou IA | Python |
| A análise vai virar parte de um sistema | Python |
| Limpar dados e fazer gráficos | Os dois servem. Use o que a equipe domina. |

### O fluxo de uma análise

```mermaid
flowchart LR
    A[Importar<br/>CSV, Excel] --> B[Conferir e<br/>limpar]
    B --> C[Descrever<br/>medidas e gráficos]
    C --> D[Inferir<br/>IC, testes, modelos]
    D --> E[Comunicar<br/>a conclusão]
```

### Tipos de dados

| Tipo | Descrição | Exemplos |
| :--- | :--- | :--- |
| `numeric` | Números, com ou sem decimais | `42`, `19.9` |
| `integer` | Inteiros, marcados com `L` | `42L` |
| `character` | Texto | `"Teclado"` |
| `logical` | Verdadeiro ou falso | `TRUE`, `FALSE` |
| `factor` | Categorias com valores definidos | `factor("Sul")` |
| `NA` | Dado ausente | `NA` |

### Estruturas principais

| Estrutura | O que é | Parecido no Python |
| :--- | :--- | :--- |
| **Vetor** | Sequência de valores do **mesmo tipo** | Coluna do Pandas |
| **Lista** | Coleção de itens de tipos diferentes | Dicionário |
| **Data frame** | Tabela: cada coluna é um vetor | `DataFrame` |

> **Diferença mais importante para quem vem do Python:** no R, **a contagem começa em 1**. E quase tudo é vetor: um número sozinho é um vetor de tamanho 1.

---

## 2. Pré-requisitos e Contexto

* **[Lógica de Programação](logica-programacao.md):** condicionais, laços e funções.
* **Estatística:** não é preciso saber antes. Esta página mostra **como fazer em R**. O significado de cada conceito está nos guias de [Probabilidade](../aprofundamento/dados/probabilidade.md), [Amostragem](../aprofundamento/dados/amostragem.md), [Intervalos de confiança](../aprofundamento/dados/intervalos-de-confianca.md) e [Testes de hipótese](../aprofundamento/dados/testes-de-hipotese.md).
* **Ambiente:** para uma primeira experiência, basta o navegador.

---

## 3. Estruturação e Setup

### 3.1. Sem instalar nada: Google Colab

1. Abra um [notebook do Colab em R](https://colab.research.google.com/#create=true&language=r).
2. Confira em **Ambiente de execução > Alterar o tipo de ambiente de execução** se está selecionado **R**.
3. Digite `R.version.string` em uma célula e tecle `Shift + Enter`.

Para salvar, baixar e carregar arquivos, veja [Notebooks Jupyter](../tools/jupyter-notebook.md).

### 3.2. Instalar no computador

No Linux e no [WSL](../tools/wsl-windows.md), com Ubuntu:

```bash
sudo apt update
sudo apt install -y r-base r-cran-dplyr r-cran-ggplot2 r-cran-readr
R --version
```

O Ubuntu traz uma versão estável, que nem sempre é a mais recente. Se precisar da última, siga as [instruções do CRAN](https://cloud.r-project.org/bin/linux/ubuntu/). No macOS, baixe pelo [CRAN](https://cran.r-project.org/).

### 3.3. Editor

| Opção | Quando usar |
| :--- | :--- |
| **[RStudio Desktop](https://posit.co/download/rstudio-desktop/)** | Opção mais comum nos cursos. Mostra código, console, variáveis e gráficos na mesma tela. |
| **[VS Code com a extensão R](https://code.visualstudio.com/docs/languages/r)** | Se você já usa o VS Code e quer ficar em um só editor. |

> **Exceção ao padrão WSL:** no Windows, o RStudio Desktop usa o R instalado **no próprio Windows**, e não o do WSL. Para seguir um curso no RStudio, instale os dois no Windows. Para um projeto da equipe, use o R do WSL com o VS Code.

### 3.4. Executar

```bash
R                      # modo interativo; para sair: q()
Rscript analise.R      # executa um arquivo
```

No RStudio, `Ctrl + Enter` executa a linha em que está o cursor.

### 3.5. Pacotes

Pacotes acrescentam funções. Instale uma vez e carregue em cada script:

```r
install.packages("dplyr")   # uma vez, no console
library(dplyr)              # no início de cada script
```

Os mais usados formam o **tidyverse**: `dplyr` (tabelas), `ggplot2` (gráficos), `readr` (CSV) e `tidyr` (organização). Nesta página, só a seção 4.7 e parte da 4.9 precisam deles; o resto usa o R básico.

---

## 4. Aplicação Prática

### 4.1. Variáveis e operadores

A atribuição usa `<-`. O `=` também funciona, mas o padrão da comunidade é a seta. No RStudio, o atalho é `Alt + -`.

```r
nome <- "Ana"
preco <- 19.9
quantidade <- 5

total <- preco * quantidade
cat("Total:", total, "\n")   # Total: 99.5
class(preco)                 # "numeric"
```

| Categoria | Operadores | Observações |
| :--- | :--- | :--- |
| **Aritméticos** | `+`, `-`, `*`, `/`, `^`, `%%`, `%/%` | `^` é potência, `%%` é resto e `%/%` é divisão inteira. |
| **Comparação** | `==`, `!=`, `<`, `>`, `<=`, `>=` | Devolvem `TRUE` ou `FALSE`. |
| **Lógicos** | `&`, `|`, `!` | Elemento a elemento. Em `if`, use `&&` e `||`. |
| **Pertinência** | `%in%` | `"Sul" %in% regioes` |

### 4.2. Vetores

```r
notas <- c(8, 7.5, 9, 6, 10)   # c() combina valores

notas[1]          # 8: o primeiro
notas[2:4]        # 7.5 9.0 6.0
notas[-1]         # todos, menos o primeiro
length(notas)     # 5

notas * 10        # opera em todos de uma vez: 80 75 90 60 100
notas > 7         # TRUE TRUE TRUE FALSE TRUE
notas[notas > 7]  # 8.0 7.5 9.0 10.0
sum(notas > 7)    # 4: TRUE vale 1
mean(notas > 7)   # 0.8: proporção

seq(0, 1, by = 0.25)        # 0.00 0.25 0.50 0.75 1.00
rep(c("A", "B"), times = 2) # "A" "B" "A" "B"
```

Operar no vetor inteiro é o estilo do R e, na maioria dos casos, dispensa o laço.

> **Atenção:** índice negativo **remove**. `notas[-1]` não é o último elemento, como no Python. Para o último, use `tail(notas, 1)`.

### 4.3. Data frames

```r
vendas <- data.frame(
  produto = c("Teclado", "Mouse", "Monitor", "Cabo HDMI"),
  regiao  = c("Sul", "Norte", "Sul", "Norte"),
  preco   = c(120, 45, 899.9, 19.9),
  qtd     = c(15, 30, 4, 50)
)

str(vendas)        # estrutura e tipos: comece sempre por aqui
head(vendas, 2)    # primeiras linhas
summary(vendas)    # resumo de cada coluna
nrow(vendas)       # 4

vendas$preco                         # uma coluna
vendas[1, ]                          # linha 1, todas as colunas
vendas[vendas$preco > 100, "produto"]  # "Teclado" "Monitor"

vendas$total <- vendas$preco * vendas$qtd            # cria uma coluna
vendas[order(-vendas$total), ]                       # ordena do maior para o menor
aggregate(total ~ regiao, data = vendas, FUN = sum)  # soma por região
```

Leia `[linhas, colunas]`. Deixar um lado vazio significa "todas".

O símbolo `~` forma uma **fórmula**: `total ~ regiao` se lê "total em função de região". A mesma ideia reaparece em gráficos, testes e modelos.

### 4.4. Ler e gravar arquivos

```r
write.csv(vendas, "vendas.csv", row.names = FALSE)
dados <- read.csv("vendas.csv")
```

| Arquivo | Função |
| :--- | :--- |
| CSV com vírgula entre colunas e ponto decimal | `read.csv("arquivo.csv")` |
| CSV brasileiro: `;` entre colunas e vírgula decimal | `read.csv2("arquivo.csv")` |
| Excel | `readxl::read_excel("arquivo.xlsx")` |

> **Atenção:** caminhos relativos partem da pasta de trabalho, que você vê com `getwd()`. No RStudio, crie um projeto em **File > New Project** para que ela seja sempre a pasta do projeto.

### 4.5. Dados ausentes

```r
tempos <- c(12, NA, 15, 18)

mean(tempos)                 # NA: um ausente contamina o resultado
mean(tempos, na.rm = TRUE)   # 15
sum(is.na(tempos))           # 1
```

Nunca compare com `== NA`: o resultado é sempre `NA`. Use `is.na()`. E antes de remover ausentes, investigue o motivo.

### 4.6. Condicionais, laços e funções

```r
classificar <- function(nota) {
  if (nota >= 9) {
    "promotor"
  } else if (nota >= 7) {
    "neutro"
  } else {
    "detrator"
  }
}

classificar(8)                              # "neutro"
sapply(c(10, 7, 3), classificar)            # aplica a cada valor

notas <- c(10, 7, 3)
ifelse(notas >= 7, "satisfeito", "insatisfeito")  # if para vetores

for (n in notas) {
  cat(n, classificar(n), "\n")
}
```

A função devolve a **última expressão** avaliada. `return()` é opcional e serve para sair antes.

### 4.7. Tabelas com `dplyr`

O `dplyr` usa verbos encadeados por `|>`, que se lê "e então": o resultado da esquerda entra como primeiro argumento da função seguinte. Em muitos tutoriais, você verá `%>%`, com o mesmo papel.

```r
library(dplyr)

vendas |>
  filter(preco > 20) |>                    # escolhe linhas
  mutate(total = preco * qtd) |>           # cria colunas
  group_by(regiao) |>                      # agrupa
  summarise(faturamento = sum(total), itens = n()) |>  # resume
  arrange(desc(faturamento))               # ordena
```

| Verbo | Função | Pandas |
| :--- | :--- | :--- |
| `filter` | Escolher linhas | `df[df["preco"] > 20]` |
| `select` | Escolher colunas | `df[["produto", "preco"]]` |
| `mutate` | Criar ou alterar colunas | `df.assign(...)` |
| `group_by` + `summarise` | Resumir por grupo | `df.groupby(...).agg(...)` |
| `arrange` | Ordenar | `df.sort_values(...)` |

### 4.8. Estatística descritiva

```r
valores <- c(80, 95, 100, 110, 120, 130, 2500)

mean(valores)      # 447.8571
median(valores)    # 110
sd(valores)        # 905.0592: desvio-padrão amostral
var(valores)       # variância
quantile(valores)  # mínimo, quartis e máximo
IQR(valores)       # 27.5: distância entre o 1º e o 3º quartil

table(vendas$regiao)              # contagem por categoria
prop.table(table(vendas$regiao))  # proporção
cor(vendas$preco, vendas$qtd)     # correlação, de -1 a 1
```

A média ficou quatro vezes maior que a mediana por causa de **um** valor. Compare as duas sempre.

> **Para quem usa NumPy:** `sd()` e `var()` dividem por `n - 1`. O `np.std()` divide por `n`, a menos que você informe `ddof=1`. É um motivo comum de resultados diferentes entre as linguagens.

### 4.9. Gráficos

Com o R básico, para explorar rápido:

```r
hist(valores, main = "Distribuição dos valores", xlab = "Valor (R$)", ylab = "Frequência")
boxplot(preco ~ regiao, data = vendas, xlab = "Região", ylab = "Preço (R$)")
plot(vendas$preco, vendas$qtd, xlab = "Preço (R$)", ylab = "Quantidade")
barplot(table(vendas$regiao), ylab = "Produtos")
```

Com `ggplot2`, para apresentar. O gráfico é montado em camadas somadas com `+`:

```r
library(ggplot2)

ggplot(vendas, aes(x = produto, y = total)) +   # dados e eixos
  geom_col() +                                  # tipo de gráfico
  labs(title = "Faturamento por produto", x = "Produto", y = "Faturamento (R$)") +
  theme_minimal()

ggsave("faturamento.png", width = 7, height = 4)
```

| Pergunta | Camada |
| :--- | :--- |
| Comparar categorias | `geom_col()` |
| Ver a distribuição | `geom_histogram(bins = 15)` |
| Comparar distribuições | `geom_boxplot()` |
| Relacionar duas variáveis | `geom_point()` |
| Evolução no tempo | `geom_line()` |

Para escolher e interpretar, veja [Visualização de dados](../aprofundamento/dados/visualizacao.md).

### 4.10. Probabilidade e simulação

As distribuições seguem um padrão: uma **letra** e o **nome**.

| Letra | Devolve | Exemplo com a normal |
| :--- | :--- | :--- |
| `d` | Probabilidade de um valor, ou densidade | `dnorm(0)` |
| `p` | Probabilidade acumulada até um valor | `pnorm(1.96)` |
| `q` | Valor que acumula uma probabilidade | `qnorm(0.975)` |
| `r` | Números sorteados | `rnorm(10)` |

Os nomes mais comuns são `norm` (normal), `binom` (binomial), `t` (t de Student), `pois` (Poisson) e `unif` (uniforme).

```r
# 20 contatos, 20% de chance de resposta em cada um
dbinom(4, size = 20, prob = 0.2)       # 0.2181994: exatamente 4 respostas
1 - pbinom(4, size = 20, prob = 0.2)   # 0.3703517: mais de 4

pnorm(1.96)     # 0.9750021
qnorm(0.975)    # 1.959964

set.seed(42)                                            # torna o sorteio reproduzível
campanhas <- rbinom(1000, size = 100, prob = 0.2) / 100 # 1.000 campanhas simuladas
mean(campanhas)                                         # perto de 0.2
sample(1:8000, size = 5)                                # amostra aleatória simples
```

Conceitos em [Probabilidade](../aprofundamento/dados/probabilidade.md) e [Amostragem](../aprofundamento/dados/amostragem.md).

### 4.11. Inferência: intervalos, testes e regressão

#### Intervalo de confiança para uma média

```r
satisfacao <- c(8, 7, 9, 8, 10, 7, 9, 8, 8, 9, 7, 10, 8, 9, 8, 7, 9, 8)

t.test(satisfacao)$conf.int                      # 7.801236 8.754319, com 95%
t.test(satisfacao, conf.level = 0.99)$conf.int   # mais largo
```

#### Intervalo de confiança para uma proporção

```r
# 160 satisfeitos em 200; correct = FALSE dá o intervalo de Wilson
prop.test(160, 200, correct = FALSE)$conf.int    # 0.7391448 0.8495480
```

#### Qual teste usar

| Pergunta | Função |
| :--- | :--- |
| A média é diferente de um valor de referência? | `t.test(x, mu = 8)` |
| A média é **menor** que a referência? | `t.test(x, mu = 20, alternative = "less")` |
| Dois grupos **independentes** têm médias diferentes? | `t.test(nota ~ canal, data = dados)` |
| As **mesmas** unidades mudaram entre dois momentos? | `t.test(depois, antes, paired = TRUE)` |
| Duas proporções são diferentes? | `prop.test(c(30, 45), c(200, 200))` |
| Duas categorias estão associadas? | `chisq.test(table(dados$a, dados$b))` |
| Comparar dois grupos sem usar a média, por postos | `wilcox.test(nota ~ canal, data = dados)` |

O teste t pressupõe observações independentes e, em amostras pequenas, dados sem assimetria forte. Veja os dados em um gráfico antes de testar.

Para ler o resultado, veja [Testes de hipótese](../aprofundamento/dados/testes-de-hipotese.md). O p-valor **não** é a probabilidade de a hipótese nula ser verdadeira.

#### Regressão linear

Estima quanto uma variável muda, em média, quando outra aumenta. `mtcars` é uma base que já vem com o R:

```r
modelo <- lm(mpg ~ wt, data = mtcars)   # consumo em função do peso
summary(modelo)
coef(modelo)                            # 37.285126 (intercepto) e -5.344472 (wt)
confint(modelo)                         # intervalos dos coeficientes
predict(modelo, data.frame(wt = 3))     # 21.25171
```

Como ler: a cada 1.000 libras a mais no peso, o carro faz em média 5,3 milhas por galão a menos. O `R-squared` do `summary`, 0,75, é a parte da variação explicada pelo modelo.

> **Atenção:** regressão mostra **associação**, não causa. E não use o modelo para prever fora da faixa de valores observada.

---

## 5. Casos de Uso e Exemplos

### Guia Prático: Satisfação em Dois Canais (`analise.R`)

**Objetivo:** uma empresa atende por chat e por telefone e quer saber se a satisfação é diferente entre eles. O script descreve os dados, gera um gráfico, testa a diferença e salva um resumo. Os dados são fictícios.

#### Passo 1: Preparar a pasta

```bash
mkdir -p ~/projetos/satisfacao
cd ~/projetos/satisfacao
git init
mkdir dados saida
```

#### Passo 2: Criar `dados/satisfacao.csv`

```text title="dados/satisfacao.csv"
canal,nota
Chat,8.5
Chat,9.0
Chat,7.5
Chat,8.0
Chat,9.5
Chat,8.0
Chat,7.0
Chat,8.5
Chat,9.0
Chat,8.0
Telefone,7.0
Telefone,6.5
Telefone,8.0
Telefone,7.5
Telefone,6.0
Telefone,7.0
Telefone,8.5
Telefone,6.5
Telefone,7.0
Telefone,
```

A última linha não tem nota, de propósito.

#### Passo 3: Implementar `analise.R`

```r title="analise.R"
# 1. Importar e conferir
dados <- read.csv("dados/satisfacao.csv")
str(dados)

ausentes <- sum(is.na(dados$nota))
cat("Notas ausentes:", ausentes, "\n")
dados <- dados[!is.na(dados$nota), ]

# 2. Descrever
resumo <- aggregate(
  nota ~ canal,
  data = dados,
  FUN = function(x) c(n = length(x), media = mean(x), mediana = median(x), desvio = sd(x))
)
resumo <- do.call(data.frame, resumo)   # separa as medidas em colunas
names(resumo) <- c("canal", "n", "media", "mediana", "desvio")
print(resumo, digits = 3)

# 3. Visualizar
png("saida/satisfacao.png", width = 800, height = 500, res = 110)
boxplot(
  nota ~ canal,
  data = dados,
  main = "Satisfação por canal de atendimento",
  xlab = "Canal",
  ylab = "Nota (0 a 10)"
)
invisible(dev.off())   # fecha e grava o arquivo

# 4. Testar. H0: as médias são iguais. Nível de significância: 5%
teste <- t.test(nota ~ canal, data = dados)
diferenca <- unname(teste$estimate[1] - teste$estimate[2])

cat(sprintf("Diferença (Chat - Telefone): %.2f pontos\n", diferenca))
cat(sprintf("IC 95%%: [%.2f; %.2f]\n", teste$conf.int[1], teste$conf.int[2]))
cat(sprintf("p-valor: %.4f\n", teste$p.value))

# 5. Salvar
write.csv(resumo, "saida/resumo.csv", row.names = FALSE)
```

#### Passo 4: Executar e conferir

```bash
Rscript analise.R
```

*Saída esperada:*

```text
'data.frame': 20 obs. of  2 variables:
 $ canal: chr  "Chat" "Chat" "Chat" "Chat" ...
 $ nota : num  8.5 9 7.5 8 9.5 8 7 8.5 9 8 ...
Notas ausentes: 1 
     canal  n media mediana desvio
1     Chat 10  8.30    8.25  0.753
2 Telefone  9  7.11    7.00  0.782
Diferença (Chat - Telefone): 1.19 pontos
IC 95%: [0.44; 1.93]
p-valor: 0.0037
```

![Boxplot com notas mais altas no chat do que no telefone](imagens/r-satisfacao.png)

#### Passo 5: Interpretar

* **O que os dados mostram:** a nota média do chat foi 1,19 ponto maior. O intervalo de 95%, de 0,44 a 1,93, não contém o zero, e o p-valor de 0,0037 está abaixo de 0,05. Há evidência de que as médias são diferentes.
* **O que isso vale para o negócio:** a diferença pode ser de meio ponto ou de quase dois. Cabe ao cliente dizer se isso justifica uma mudança.

* **O que não dá para dizer:** que o chat **causa** mais satisfação. Os clientes escolheram o canal, e quem liga pode ter problemas mais difíceis.
* **O que limita a análise:** são só 19 respostas, e uma nota ausente foi removida sem sabermos o motivo.

#### Passo 6: Registrar no Git

Crie o `.gitignore` com `saida/`, `.Rhistory` e `.RData`. Depois:

```bash
git add .
git commit -m "Adiciona análise de satisfação por canal"
```

#### Passo 7: Desafios de Evolução

1. Refaça o resumo com `dplyr` e o gráfico com `ggplot2`.
2. Calcule a proporção de notas 8 ou mais em cada canal.
3. Rode também `wilcox.test`. A conclusão muda?
4. Refaça a análise em Python, com Pandas e SciPy, e confira se os números batem. Use `equal_var=False` no `ttest_ind`.

---

## 6. Desafios Comuns e Soluções

**Regra de ouro de depuração:** execute linha a linha e confira cada objeto com `str(objeto)`. A maioria dos erros vem de uma coluna com tipo diferente do esperado. Para abrir a ajuda de uma função, use `?t.test`.

| Erro ou sintoma | Causa Provável e Solução |
| :--- | :--- |
| `object 'x' not found` | Nome errado ou linha que cria `x` não executada. O R diferencia maiúsculas. |
| `could not find function` | Faltou `library(pacote)`, ou há erro no nome. |
| `there is no package called` | Pacote não instalado. Use `install.packages("nome")`. |
| `non-numeric argument to binary operator` | Conta com texto. Confira com `str()` e converta com `as.numeric()`. |
| `NAs introduced by coercion` | O texto não virou número, como `"19,90"`. Troque a vírgula: `as.numeric(sub(",", ".", x))`. |
| O resultado é `NA` | Há dado ausente. Investigue e use `na.rm = TRUE`. |
| `undefined columns selected` | Nome de coluna errado ou vírgula esquecida em `df[linhas, ]`. |
| `cannot open file` | Caminho errado. Confira `getwd()` e `list.files()`. |
| Tudo ficou em uma coluna só | O arquivo usa `;`. Leia com `read.csv2()`. |
| O console mostra `+` e não responde | Faltou fechar parêntese ou aspas. Tecle `Esc` no RStudio ou `Ctrl + C` no terminal. |
| `install.packages` falha no Linux | Faltam bibliotecas do sistema. Prefira a versão pronta: `sudo apt install r-cran-<pacote>`. |

---

## 7. Próximo Passo: Cursos

Esta página cobre o essencial para ler um script e fazer uma análise simples. Escolha **um** caminho e vá até o fim:

| Curso | Idioma | Formato | Indicado para |
| :--- | :--- | :--- | :--- |
| **[POLEN, da USP: Introdução à análise de dados no R](https://sites.usp.br/pen/curso-polen/)** | Português | 6 aulas com vídeos, roteiros e bases; gratuito, com certificado | Quem está começando do zero. Os exemplos são de relações internacionais |
| **[R para Ciência de Dados, 2ª edição](https://pt.r4ds.hadley.nz/)** | Português | Livro aberto, com exercícios | Quem já conhece o básico e quer trabalhar com o tidyverse |
| **[swirl](https://swirlstats.com/students.html)** | Principalmente inglês | Lições dentro do próprio console do R | Quem aprende praticando |
| **[R Programming, da Johns Hopkins](https://www.coursera.org/learn/r-programming)** | Inglês | Curso no Coursera, nível intermediário; confira as condições de acesso | Quem quer aprofundar a programação em R |

Na Pi lib, aprofunde a **estatística** em **[Dados](../aprofundamento/dados/index.md)**: os guias explicam os conceitos, com exemplos em Python que você já consegue refazer em R.

---

## 8. Referências

* **An Introduction to R, manual oficial (em inglês):** [https://cran.r-project.org/doc/manuals/r-release/R-intro.html](https://cran.r-project.org/doc/manuals/r-release/R-intro.html)
* **R para Ciência de Dados:** [https://pt.r4ds.hadley.nz/](https://pt.r4ds.hadley.nz/)
* **Documentação do `t.test` (em inglês):** [https://stat.ethz.ch/R-manual/R-patched/library/stats/html/t.test.html](https://stat.ethz.ch/R-manual/R-patched/library/stats/html/t.test.html)
* **dplyr (em inglês):** [https://dplyr.tidyverse.org/](https://dplyr.tidyverse.org/)
* **ggplot2 (em inglês):** [https://ggplot2.tidyverse.org/](https://ggplot2.tidyverse.org/)
* **Guia de estilo do tidyverse (em inglês):** [https://style.tidyverse.org/](https://style.tidyverse.org/)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

> **Orientação:** antes de abrir o editor, escreva qual é a pergunta, quais dados respondem a ela e que resultado você espera.

1. **Vetores:** crie um vetor com 10 notas e calcule quantas são maiores que 7, a proporção delas e a média sem a menor nota.
2. **Prever antes de rodar:** qual é o resultado de `c(1, "a", TRUE)`, `(1:5)[-2]` e `mean(c(1, NA, 3))`? Explique cada um.
3. **Data frame:** na base `vendas` da seção 4.3, encontre o produto com maior faturamento e a média de preço por região.
4. **Arquivo brasileiro:** grave um CSV com `write.csv2`, abra em um editor de texto e leia de volta com `read.csv` e `read.csv2`. O que muda?
5. **Descrição:** na base `mtcars`, compare média e mediana de `hp`, faça um histograma e descreva a distribuição em duas frases.
6. **Simulação:** simule 1.000 campanhas de 50 contatos com 20% de resposta. Em que proporção delas houve 15 respostas ou mais? Compare com `1 - pbinom(14, 50, 0.2)`.
7. **Intervalo:** calcule o intervalo de 95% para a média de `mpg` em `mtcars` e explique o resultado para alguém sem formação em estatística.
8. **Desafio:** a base `sleep`, que vem com o R, mede o efeito de dois medicamentos nas **mesmas** 10 pessoas. Escolha o teste adequado, justifique e escreva a conclusão. Dica: separe as duas medidas em vetores, como `sleep$extra[sleep$group == 1]`. O que acontece se você ignorar que são as mesmas pessoas?

### Checklist de Aprendizagem

- [ ] Executar um script R no Colab ou no computador.
- [ ] Criar e filtrar vetores sem usar laço.
- [ ] Inspecionar um *data frame* com `str` e `summary`.
- [ ] Ler um CSV, inclusive no formato brasileiro.
- [ ] Identificar e tratar dados ausentes.
- [ ] Resumir dados por grupo.
- [ ] Construir um histograma, um boxplot e um gráfico de dispersão.
- [ ] Simular um experimento com semente fixa.
- [ ] Calcular um intervalo de confiança para média e proporção.
- [ ] Escolher um teste para dois grupos, pareados ou independentes.
- [ ] Interpretar o resultado sem confundir associação com causa.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
