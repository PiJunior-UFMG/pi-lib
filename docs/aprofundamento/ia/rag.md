# RAG: responder com base nos seus documentos

Como fazer o modelo responder a partir de uma base sua, mostrar a fonte e admitir quando não encontrou.

## O que é

**RAG** (*Retrieval-Augmented Generation*) é dar ao modelo uma prova com consulta: antes de responder, o sistema busca os
trechos relevantes e os coloca no prompt. O modelo deixa de depender só do que aprendeu no treino.

A busca por significado usa **embeddings**: cada texto vira uma lista de números, e textos parecidos ficam próximos. É
como um mapa em que "lâmpada para o teto" e "luminária de embutir" são vizinhas, mesmo sem palavras em comum.

```mermaid
flowchart LR
    D[Documentos] --> E1[Embedding] --> B[(Banco vetorial)]
    P[Pergunta] --> E2[Embedding] --> B
    B --> T[Trechos mais próximos] --> L[Modelo]
    P --> L
    L --> R[Resposta com a fonte]
```

## Quando usar

| Situação | Use RAG? |
|---|---|
| A base é grande ou muda muito: catálogo, contratos, regras | Sim |
| Regulamento extenso, com resposta citando o artigo | Sim |
| Encontrar itens parecidos ou repetidos, sem gerar texto | Só a busca, sem o modelo de linguagem |
| São poucas páginas e todas importam | **Não:** envie o texto inteiro no prompt |

Se tudo cabe no prompt, comece sem RAG.

## Tipos de busca

| Tipo | Como funciona | Encontra bem |
|---|---|---|
| **Densa** | Compara embeddings, em geral pela similaridade de cosseno | Sinônimos e paráfrases |
| **Esparsa** (ex.: BM25) | Compara palavras, dando mais peso às raras | Códigos e nomes exatos |
| **Híbrida** | Executa as duas e junta as listas | Os dois casos |

Para juntar as listas, é comum usar **RRF**, que considera a **posição** de cada item, e não a pontuação.

## Exemplo: busca por significado com Qdrant

O modelo de embedding roda na sua máquina, sem chave. A primeira execução baixa cerca de 220 MB.

```bash
uv add qdrant-client fastembed
```

```python
from fastembed import TextEmbedding
from qdrant_client import QdrantClient, models

modelo = TextEmbedding("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
textos = ["Cimento para concreto", "Luminária LED de embutir"]

banco = QdrantClient(":memory:")  # use path="qdrant_local" para salvar em disco
banco.create_collection(
    "teste",
    vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
)
banco.upsert(
    "teste",
    [
        models.PointStruct(id=i, vector=v.tolist(), payload={"texto": t})
        for i, (t, v) in enumerate(zip(textos, modelo.embed(textos)))
    ],
)

consulta = next(modelo.query_embed("lâmpada para o teto do escritório")).tolist()
for ponto in banco.query_points("teste", query=consulta, limit=2).points:
    print(round(ponto.score, 3), ponto.payload["texto"])
```

A luminária aparece em primeiro, embora não tenha nenhuma palavra em comum com a consulta. Para usar o Qdrant como servidor,
em contêiner, veja [Docker Compose](../../tools/docker-compose.md).

## Como medir a busca

Meça a busca **antes** do texto final: se o item certo não foi recuperado, nenhum prompt conserta a resposta.

Suponha uma consulta com **2** itens relevantes, em que só um deles aparece entre os 5 primeiros, na posição 2:

| Métrica | Conta | Valor | Pergunta que responde |
|---|---|---|---|
| Recall@5 | 1 de 2 relevantes | 0,50 | Deixei de fora algo que servia? |
| Precisão@5 | 1 de 5 devolvidos | 0,20 | Quanto do que mostrei servia? |
| RR (*reciprocal rank*) | 1 ÷ posição 2 | 0,50 | O primeiro acerto veio cedo? |

A média do RR em todas as consultas é o **MRR**.

## Como decidir "não encontrei"

A busca vetorial **sempre devolve algo**, mesmo quando nada serve. Quem decide "não encontrei" é o seu sistema.

- **A pontuação não é porcentagem de certeza:** cada modelo tem a sua escala. Um limite de corte precisa ser medido nos seus dados.
- **Um limite alto** esconde itens que serviriam; **um baixo** oferece o que não serve.
- **A pontuação do RRF** depende da posição, não da semelhança. Cuidado ao usá-la como corte.

## Cuidados

- **O que você indexa define o que encontra:** decidir o texto de cada item (só o nome? nome e descrição?) já é projeto.
- **Consulta e base usam o mesmo modelo de embedding.** Trocou o modelo, reindexe tudo.
- **Confira a fonte no código:** o item citado na resposta precisa estar entre os recuperados.
- **Recuperar não é obedecer:** o trecho recuperado é dado. Se contiver uma ordem, ela não deve ser seguida.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Qdrant: Local Quickstart](https://qdrant.tech/documentation/quickstart/) | Tutorial oficial | en | De "Create a collection" a "Add a filter". |
| [Qdrant: Hybrid Queries](https://qdrant.tech/documentation/search/hybrid-queries/) | Documentação oficial | en | "Hybrid Search" e "Reciprocal Rank Fusion". |
| [Hybrid Search in Qdrant](https://qdrant.tech/documentation/search-tuning/hybrid-search/) | Guia oficial | en | Por que busca densa e esparsa erram em coisas diferentes. |
| [FastEmbed](https://qdrant.github.io/fastembed/) | Documentação oficial | en | Como gerar vetores densos e esparsos. |

## Veja também

- [Como escolher a solução](escolher-a-solucao.md)
- [Memória em conversas](memoria-em-conversas.md)
