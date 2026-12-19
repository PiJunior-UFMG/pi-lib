# Extração de Dados: Pi-Delivery

Projeto conceito de coleta, limpeza e classificação de cardápios de uma **plataforma de delivery** de comida. O sistema reúne lojas e pratos de vários estados, filtra o que interessa e usa uma LLM para decompor cada prato em grupos alimentares.

Esta página dá a visão geral. Cada arquitetura de coleta, a etapa de ETL e o tratamento com IA têm um guia próprio.

!!! note "Sobre a anonimização"
    A plataforma de origem, as rotas e os nomes de campos foram substituídos por nomes genéricos. Os exemplos usam `plataforma.example`, `/api/loja/<id>` e um esquema de dados próprio. O que importa aqui é **a estratégia**, que vale para qualquer site com dados carregados por API.

---

## 1. Introdução

O objetivo do Pi-Delivery foi montar uma base de pratos do tipo marmita, prato feito e comida caseira brasileira, com preço, peso e composição nutricional, para análise posterior.

O problema tinha três partes:

1. **Coletar** dados de milhares de lojas em um site que carrega tudo por JavaScript e tem proteção contra automação.
2. **Filtrar** o que não interessa: bebidas, sobremesas, lanches, pizzarias, taxas e embalagens.
3. **Classificar** cada prato restante em categorias nutricionais padronizadas, a partir de nomes e descrições escritos livremente pelos lojistas.

A solução é uma esteira em cascata. A saída de uma etapa é a entrada da seguinte, e cada etapa grava seus arquivos em disco. Assim dá para refazer uma etapa sem repetir as anteriores.

```mermaid
flowchart TD
    A["Descoberta<br/>(lista de lojas por região)"] --> B{"Via de coleta"}
    B -->|"A"| C["Automação em lote<br/>(Playwright + Docker)"]
    B -->|"B"| D["Proxy no navegador<br/>(mitmproxy + bookmarklet)"]
    B -->|"C"| E["Sessão assistida<br/>(CDP no navegador do operador)"]
    C --> F[("JSON bruto<br/>1 arquivo por loja")]
    D --> F
    E --> F
    F --> G["ETL<br/>filtros + normalização"]
    G --> H[("restaurantes.csv<br/>pratos.csv")]
    H --> I["Tratamento com IA<br/>escopo + decomposição"]
    I --> J[("pratos_processados.csv<br/>pratos_classificados.csv")]
```

### A ideia central: capturar a API, não o HTML

Sites modernos montam a página no navegador a partir de respostas JSON de uma API interna. Ler o HTML renderizado é frágil: classes CSS mudam, partes carregam só com rolagem e o texto vem formatado para leitura humana.

Todas as vias de coleta do Pi-Delivery fazem a mesma coisa por caminhos diferentes: **deixam o site fazer suas próprias requisições e guardam as respostas JSON**. Cada loja precisa de duas respostas:

| Resposta | Conteúdo | Uso |
|---|---|---|
| Informações da loja | nome, categoria, nota, endereço, horários, tempo de preparo, selos | `restaurantes.csv` |
| Catálogo | categorias do cardápio, itens, descrição, preço, porção | `pratos.csv` |

Uma loja só é salva quando **as duas** chegam. O arquivo final tem sempre o mesmo formato, seja qual for a via usada:

```json
{
  "url_original": "https://plataforma.example/loja/<slug>/<id>",
  "informacoes_loja": { "...": "resposta da rota de informações" },
  "catalogo_loja":    { "...": "resposta da rota de catálogo" }
}
```

Esse contrato desacopla a coleta do resto da esteira. O ETL não sabe, e não precisa saber, como o arquivo foi obtido.

## 2. Pré-requisitos

- Python 3.9+ e noções de `asyncio`.
- Familiaridade com a aba **Network** do DevTools ([guia](../../tools/devtools.md)).
- Docker e Docker Compose para a via A ([guia](../../tools/docker-compose.md)).
- Chave de API de uma LLM compatível com o SDK da OpenAI para a etapa de IA.
- Leitura de [Extração de dados e pipelines com LLM](../../aprofundamento/ia/extracao-e-pipelines.md).

## 3. Configuração

O repositório segue esta organização:

```text
pi-delivery/
├── input/
│   ├── page_json/          # respostas de descoberta (lista de lojas)
│   └── page_links/<uf>/    # links por estado, divididos em 4 partes
├── output/json_<uf>/loteN/ # JSON bruto por loja
├── src/                    # coletores (vias A, B e C)
├── scripts/                # descoberta, ETL, IA, bookmarklets
├── alimentos_definicoes.txt
├── Dockerfile
├── docker-compose.yml
├── entrypoint.sh
└── rodar_scrappers_lote.sh
```

Segredos ficam em um `.env` fora do controle de versão:

```ini
LLM_API_KEY=<sua-chave>
TELEGRAM_TOKEN=<opcional>
TELEGRAM_CHAT_ID=<opcional>
```

## 4. Utilização

### Qual via de coleta usar

| | A. Automação em lote | B. Proxy no navegador | C. Sessão assistida |
|---|---|---|---|
| Quem navega | Playwright, sozinho | O operador + bookmarklet | O operador |
| Escala | Alta (4 containers por lote) | Média (uma lista por clique) | Baixa (uma loja por vez) |
| Resistência a bloqueio | Menor: o navegador é automatizado | Alta: sessão e tráfego reais | Máxima: navegação 100% humana |
| Supervisão | Nenhuma, roda em servidor | Operador presente | Operador presente |
| Quando usar | Primeira opção, enquanto não houver bloqueio | Quando a automação passa a ser barrada | Para validar, depurar ou coletar poucas lojas |

O projeto começou com a via A. A via B foi criada para quando a automação sofre bloqueios severos. A via C é útil para depurar e validar o formato dos dados.

### Fluxo completo

1. **Descoberta:** salvar as respostas de listagem de lojas de cada região em `input/page_json/` ([detalhes](automacao-em-lote.md#fase-0-descoberta)).
2. **Coleta:** rodar uma das vias e obter um JSON por loja em `output/`.
3. **ETL:** `python scripts/filter_json.py <regiao>` gera `restaurantes.csv` e `pratos.csv` ([guia](etl.md)).
4. **IA:** `python scripts/processador_ia.py -i pratos.csv` gera as duas tabelas finais ([guia](tratamento-com-ia.md)).

### Guias

| Guia | Assunto |
|---|---|
| [Engenharia reversa e estratégias contra bloqueio](engenharia-reversa.md) | Como descobrir a API interna e as técnicas genéricas usadas para não ser barrado |
| [A. Automação em lote](automacao-em-lote.md) | Playwright, Docker, orquestrador por estado, laço de resiliência |
| [B. Proxy no navegador](proxy-navegador.md) | mitmproxy como addon, bookmarklets, rota local de status |
| [C. Sessão assistida](sessao-assistida.md) | Playwright conectado ao navegador do operador via CDP |
| [ETL](etl.md) | Filtros, normalização e geração dos CSVs |
| [Tratamento com IA](tratamento-com-ia.md) | Pipeline, prompts, checkpoint, custo e lições |

## 5. Exemplos

Números de uma execução da etapa de IA, sem identificar lojas:

| Métrica | Valor |
|---|---|
| Pratos processados | 500 |
| Lojas | 28 |
| Tokens de entrada por prato | ~4.300 |
| Tokens de saída por prato | ~560 |
| Tempo por prato | ~3,6 s |
| Tempo total | ~33 min |

O custo de entrada é quase 8 vezes o de saída porque o guia de domínio vai inteiro em cada chamada. O [guia de IA](tratamento-com-ia.md#7-licoes-e-melhorias) discute como reduzir isso.

### Primeira abordagem: leitura do DOM (descontinuada)

A primeira versão abria cada loja e lia a página renderizada com seletores CSS: título, nota, botão de detalhes, aba de horários, cartões de pratos e grupos de complementos. Também tentava detectar alérgenos por palavras-chave na descrição.

Foi abandonada porque:

- cada mudança de layout quebrava seletores;
- era preciso clicar em abas e abrir modais, o que deixava a coleta lenta e cheia de esperas;
- o JSON da API já trazia tudo isso estruturado, inclusive campos que não aparecem na tela.

A lição vale para qualquer coleta: **antes de escrever um seletor, abra a aba Network e veja se o dado já chega em JSON.**

## 6. Problemas comuns

| Problema | Causa provável | Guia |
|---|---|---|
| Loja não é salva | Só uma das duas respostas foi capturada | [Proxy](proxy-navegador.md#6-problemas-comuns) |
| Coleta volta vazia ou com página de desafio | Automação detectada | [Engenharia reversa](engenharia-reversa.md#5-estrategias-contra-bloqueio) |
| CSV com colunas quebradas | Vírgulas e quebras de linha em descrições | [ETL](etl.md#6-problemas-comuns) |
| Execução de IA caiu no meio | Timeout ou erro da API | [IA](tratamento-com-ia.md#5-robustez) |

## 7. Referências

- Repositório interno do Pi-Delivery (privado). Solicite acesso à Diretoria de Projetos/TI.
- [Extração de dados e pipelines com LLM](../../aprofundamento/ia/extracao-e-pipelines.md)
- [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md)
- [Chrome DevTools](../../tools/devtools.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
