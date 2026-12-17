# Ranking com rodízio: distribuir pedidos com justiça

Como escolher quem recebe cada pedido quando a semelhança sozinha mandaria tudo para os mesmos, e como repor quem não responde.

## O que é

Um sistema que liga pedidos a fornecedores, prestadores ou atendentes precisa **ordenar candidatos**. Ordenar só por semelhança tem um
efeito ruim: quem tem o cadastro mais parecido recebe todos os pedidos, e os outros desistem da plataforma.

O **rodízio** corrige isso: cada acionamento recente reduz um pouco a prioridade de quem foi acionado.

```mermaid
flowchart LR
    P[Pedido] --> B[Busca:<br/>candidatos parecidos] --> F[Filtro:<br/>regras obrigatórias] --> S[Semelhança<br/>combinada] --> R[Desconto por<br/>acionamentos recentes] --> T[Primeiros<br/>da lista]
```

## Quando usar

| Situação | Use |
|---|---|
| Vários candidatos bons e interesse em distribuir | Ranking com rodízio |
| Só importa o melhor resultado, como em uma busca de produtos | Semelhança pura |
| Todos são equivalentes | Fila simples: o próximo é quem espera há mais tempo |
| A regra é contratual ("primeiro o parceiro X") | Regra fixa no código |

**Não peça ao modelo de linguagem que ordene os candidatos.** O resultado precisa ser explicável ("por que ele e não eu?"), repetível e
testável. É uma fórmula.

## Passo 1: filtrar antes de ordenar

Condições obrigatórias não viram pontos. Quem está inativo, fora da região, já foi acionado neste pedido ou é o próprio comprador **sai da
lista**. Se uma regra obrigatória entra na pontuação, uma semelhança alta consegue compensá-la.

Aplique também uma **semelhança mínima**. Sem ela, o rodízio acaba chamando alguém que não tem nada a ver com o pedido só porque está há muito
tempo sem ser acionado. Veja [como medir esse corte](rag.md#como-decidir-nao-encontrei).

## Passo 2: combinar as semelhanças

O pedido pode se parecer com um **produto** cadastrado ou com a **descrição da empresa**. As duas informações ajudam: o produto é mais
específico; a empresa cobre catálogos incompletos.

$$
S = \alpha \cdot s_{produto} + (1 - \alpha) \cdot s_{empresa}
$$

- \(s_{produto}\): semelhança do pedido com o **melhor** produto da empresa.
- \(s_{empresa}\): semelhança do pedido com a descrição da empresa.
- \(\alpha\): peso do produto, entre 0 e 1.

Use o melhor produto, e não a média: uma loja com 200 itens não deve ser punida pelos 199 que não têm relação com o pedido. Decida também o
que fazer quando **falta** uma das duas. Tratar a ausência como zero penaliza quem não cadastrou produtos; usar só a que existe, não.

## Passo 3: descontar os acionamentos recentes

$$
R = \frac{S}{1 + \lambda \cdot N}
$$

- \(N\): quantas vezes foi acionada, com os acionamentos antigos valendo menos.
- \(\lambda\): força do rodízio. Com zero, o histórico é ignorado.

*Exemplo com* \(\lambda = 0{,}5\): uma loja com \(S = 0{,}90\), acionada 4 vezes, fica com \(0{,}90 / 3 = 0{,}30\). Outra, com
\(S = 0{,}80\) e nunca acionada, continua com \(0{,}80\) e passa à frente.

### Esquecer aos poucos

Se cada acionamento valesse 1 para sempre, empresas antigas ficariam no fim da fila para sempre e uma recém-chegada receberia tudo. Faça o
peso cair com o tempo:

$$
N = \sum_i 2^{-\Delta t_i / h}
$$

em que \(\Delta t_i\) é o tempo desde o acionamento \(i\), e \(h\), a **meia-vida**: o tempo para ele valer metade. Com \(h\) de 7 dias, um
acionamento de hoje vale 1, o da semana passada vale 0,5 e o de um mês atrás, cerca de 0,05.

## Exemplo

```python title="ranking.py"
from dataclasses import dataclass, field


@dataclass
class Loja:
    nome: str
    s_produto: float | None
    s_empresa: float | None
    acionada_em: list[float] = field(default_factory=list)  # dias


def combinar(s_produto: float | None, s_empresa: float | None, alfa: float) -> float:
    if s_produto is None or s_empresa is None:
        return s_produto or s_empresa or 0.0
    return alfa * s_produto + (1 - alfa) * s_empresa


def acionamentos(dias: list[float], hoje: float, meia_vida: float) -> float:
    return sum(2 ** (-(hoje - d) / meia_vida) for d in dias)


def ordenar(lojas, hoje, *, alfa=0.7, lam=0.5, meia_vida=7.0, minimo=0.5):
    """Devolve (loja, pontuação, S, N), do maior para o menor. Empate: ordem alfabética."""
    linhas = []
    for loja in lojas:
        s = combinar(loja.s_produto, loja.s_empresa, alfa)
        if s < minimo:
            continue
        n = acionamentos(loja.acionada_em, hoje, meia_vida)
        linhas.append((loja, s / (1 + lam * n), s, n))
    return sorted(linhas, key=lambda x: (-x[1], x[0].nome))


def simular(lam: float, pedidos: int = 60, por_pedido: int = 2) -> dict[str, int]:
    """Três pedidos iguais por dia, acionando duas lojas em cada um."""
    lojas = [
        Loja("A", 0.95, 0.80),
        Loja("B", 0.90, 0.80),
        Loja("C", 0.80, 0.80),
        Loja("D", None, 0.70),
        Loja("E", 0.30, 0.40),  # pouco parecida
    ]
    for i in range(pedidos):
        for loja, *_ in ordenar(lojas, hoje=i / 3, lam=lam)[:por_pedido]:
            loja.acionada_em.append(i / 3)
    return {loja.nome: len(loja.acionada_em) for loja in lojas}


if __name__ == "__main__":
    for lam in (0.0, 0.05, 0.5, 5.0):
        print(lam, simular(lam))
```

Em 60 pedidos iguais, acionando duas lojas por vez (120 acionamentos), a divisão fica assim:

| \(\lambda\) | A (0,91) | B (0,87) | C (0,80) | D (0,70) | E (0,33) |
|---|---|---|---|---|---|
| 0 | 60 | 60 | 0 | 0 | 0 |
| 0,05 | 39 | 35 | 28 | 18 | 0 |
| 0,5 | 34 | 32 | 29 | 25 | 0 |
| 5 | 33 | 32 | 29 | 26 | 0 |

Entre parênteses, a semelhança combinada. Três leituras:

- **Sem rodízio, duas lojas levam tudo.**
- **Um desconto pequeno já distribui bastante.** Aumentar \(\lambda\) de 0,5 para 5 quase não muda nada.
- **A semelhança continua contando:** A recebe mais que D. E a loja E, abaixo do mínimo, nunca é chamada.

## Escolher os parâmetros

| Parâmetro | Aumentar faz | Como escolher |
|---|---|---|
| \(\alpha\) | O produto pesar mais que a empresa | Compare rankings com a opinião de quem conhece o mercado |
| \(\lambda\) | Distribuir mais, com perda de semelhança | Simule com pedidos parecidos com os reais e veja a divisão |
| \(h\) | Lembrar por mais tempo | Perto do intervalo normal entre pedidos |
| Semelhança mínima | Menos candidatos, mais precisos | Meça em pares rotulados |

Deixe todos na **configuração**, e não espalhados pelo código. Combine com o cliente o que significa "justo" **antes** de ajustar: mesma
quantidade para todos? Proporcional ao porte? Mais para quem responde rápido?

## Acionar em rodadas

Chamar todos de uma vez incomoda quem não vai ser escolhido. Chamar um por vez demora. O meio-termo são as **rodadas**: acione *n*, espere um
prazo e reponha quem recusou ou não respondeu.

```mermaid
sequenceDiagram
    participant S as Sistema
    participant A as Loja A
    participant B as Loja B
    participant C as Loja C
    S->>A: Tem interesse neste pedido?
    S->>B: Tem interesse neste pedido?
    A-->>S: Sim
    Note over S,B: O prazo da B vence
    S->>C: Tem interesse neste pedido?
    C-->>S: Sim
    Note over S: Meta atingida: avisa o comprador
```

Quantas faltam acionar:

$$
\text{faltam} = \max(0,\ \text{desejadas} - \text{aceitas} - \text{pendentes})
$$

```python title="rodada.py"
def faltam(desejadas: int, aceitas: int, pendentes: int) -> int:
    return max(0, desejadas - aceitas - pendentes)


assert faltam(3, aceitas=0, pendentes=0) == 3  # primeira rodada
assert faltam(3, aceitas=1, pendentes=1) == 1  # uma recusou: repõe uma
assert faltam(3, aceitas=1, pendentes=2) == 0  # ainda esperando
assert faltam(3, aceitas=4, pendentes=0) == 0  # aceitou depois do prazo
```

Conte as **pendentes**. Sem isso, cada verificação aciona mais gente enquanto as respostas não chegam.

| Estado da oferta | Significa | Conta como acionamento no rodízio? |
|---|---|---|
| Pendente | Acionada, dentro do prazo | Sim |
| Aceita | Tem interesse | Sim |
| Recusada | Disse que não | Decisão do negócio |
| Expirada | Não respondeu no prazo | Decisão do negócio |

**Situações que precisam de resposta antes de programar:**

- Alguém aceita **depois** do prazo. Entra ou não?
- O comprador **cancela** com ofertas pendentes. Quem avisa as lojas?
- A lista **acaba** antes da meta. Avisar o comprador com o que há, ampliar a busca ou transferir a uma pessoa?
- O prazo vence **de madrugada**. Ele conta fora do horário comercial?

## Operar sem acionar em dobro

Duas verificações ao mesmo tempo podem ver a mesma vaga e acionar duas lojas. Cada rodada precisa ser protegida:

- **Bloqueie o pedido** enquanto a rodada é calculada.
- **Uma oferta por par pedido e loja,** garantida por uma chave única no banco.
- **Grave as ofertas e só depois envie** as mensagens.
- O **prazo fica gravado** na oferta, e não em um temporizador na memória.

O passo a passo está em [Operação](operacao-de-automacoes.md#tarefas-com-prazo-o-varredor).

## Testar

São funções puras, as mais fáceis de testar de todo o sistema:

- com \(\lambda = 0\), a ordem é a da semelhança;
- acionar uma loja nunca aumenta a pontuação dela;
- ninguém abaixo do mínimo aparece, com qualquer histórico;
- a mesma entrada gera sempre a mesma ordem, inclusive no empate;
- nenhuma loja recebe o mesmo pedido duas vezes.

São boas candidatas a [testes de propriedade](suite-de-testes-llm.md#cobrir-casos-que-voce-nao-imaginou-testes-de-propriedade).

## Cuidados

- **Guarde \(S\), \(N\) e \(R\) de cada decisão.** Quando alguém perguntar por que não foi chamado, a resposta está no registro.
- **Novos cadastros começam com vantagem,** porque têm \(N = 0\). Pode ser desejável, mas saiba que acontece.
- **Cadastro malfeito perde no ranking.** Ajudar a empresa a descrever o que vende pode render mais do que ajustar a fórmula.
- **O rodízio pode ser explorado:** várias contas da mesma empresa recebem várias vezes. Conte por empresa, não por cadastro.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Qdrant: Filtering](https://qdrant.tech/documentation/search/filtering/) | Documentação oficial | en | Aplicar as condições obrigatórias dentro da busca. |
| [PostgreSQL: Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) | Documentação oficial | en | Bloquear a linha do pedido durante a rodada. |

Para buscar mais: *exposure fairness in ranking*, *exponential decay*, *two-sided marketplace matching*.

## Veja também

- [RAG](rag.md): como a lista de candidatos é encontrada.
- [Arquitetura de um assistente com agentes](arquitetura-de-assistentes.md): onde o ranking entra no fluxo.
