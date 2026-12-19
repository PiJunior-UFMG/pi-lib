# Aprofundamento

Guias de referência sobre temas técnicos. **Não é uma trilha:** cada guia funciona sozinho, e você abre só o que precisa.

## IA

| Tema | Consulte quando |
|---|---|
| [Como escolher a solução](ia/escolher-a-solucao.md) | Chegou um pedido e você não sabe se ele precisa de IA, ou de quanta |
| [Fundamentos de LLM](ia/fundamentos-de-llm.md) | Você vai escrever um prompt, ou o modelo devolve algo que o código não consegue usar |
| [Extração e pipelines](ia/extracao-e-pipelines.md) | Você precisa tirar dados de páginas, PDFs ou mensagens |
| [RAG](ia/rag.md) | O modelo precisa responder a partir de documentos ou de um catálogo, sem inventar |
| [Memória em conversas](ia/memoria-em-conversas.md) | O chatbot esquece o que foi dito, ou cada mensagem fica mais cara |
| [Agentes e orquestração](ia/agentes.md) | O sistema toma decisões, usa ferramentas ou precisa de aprovação humana |
| [Arquitetura de um assistente](ia/arquitetura-de-assistentes.md) | Você vai construir ou manter um assistente completo, com vários usuários e prazos |
| [Ranking com rodízio](ia/ranking-com-rodizio.md) | Os pedidos vão sempre para os mesmos, e você precisa distribuir |
| [Operação de automações](ia/operacao-de-automacoes.md) | A automação vai rodar sozinha e não pode parar em silêncio, repetir avisos nem estourar o gasto |
| [Avaliação de sistemas com LLM](ia/avaliacao-de-sistemas-com-llm.md) | Você mudou um prompt ou um modelo e quer saber se melhorou |
| [Suíte de testes com pytest](ia/suite-de-testes-llm.md) | Você vai escrever os testes e ligá-los ao CI |

!!! info "Vai trabalhar no Helper?"
    A leitura dos guias de IA é obrigatória. Comece por [Arquitetura de um assistente](ia/arquitetura-de-assistentes.md), que traz a
    [ordem sugerida](ia/arquitetura-de-assistentes.md#ordem-de-leitura-para-entrar-em-um-projeto-assim).

Para prompts, contexto e skills, veja [Engenharia de contexto, skills e agentes](../tools/agentes-skills-llm.md).

## Dados

| Tema | Consulte quando |
|---|---|
| [Introdução à Ciência de Dados](dados/introducao.md) | Você vai começar um projeto de dados e precisa das etapas e dos conceitos |
| [Pandas](dados/pandas.md) | Você recebeu uma planilha ou um CSV e precisa inspecionar, limpar e agrupar |
| [Visualização de dados](dados/visualizacao.md) | Você precisa escolher, construir ou interpretar um gráfico |
| [Probabilidade](dados/probabilidade.md) | Você precisa representar a incerteza ou simular um resultado |
| [Amostragem e distribuições](dados/amostragem.md) | Você vai pesquisar só uma parte dos clientes |
| [Intervalos de confiança](dados/intervalos-de-confianca.md) | O resultado vem de uma amostra e você precisa mostrar a margem de erro |
| [Testes de hipótese](dados/testes-de-hipotese.md) | Você quer saber se uma diferença é real ou só variação dos dados |
| [Estudo de caso: campanha comercial](dados/diagnostico-de-campanha.md) | Você quer praticar uma análise completa, do funil ao relatório executivo |

Para estudar em sequência ou baixar as bases, comece pela [página de Dados](dados/index.md). Para fazer essas análises em R, veja [Estatística: R](../fundamentos/r.md).

## Web

Ainda não há guias próprios desta área. O que já existe na Pi lib:

| Tema | Consulte quando |
|---|---|
| [HTML e CSS](../fundamentos/html-css.md) | Você vai montar uma página ou localizar dados em uma |
| [JavaScript](../fundamentos/javascript.md) | A página precisa reagir ao usuário ou buscar dados em uma API |
| [Chrome DevTools](../tools/devtools.md) | Você precisa ver as requisições que uma página faz |
| [Chatbots: Pi Importadora](../poc/piimportadora/index.md) | Você vai construir um chatbot que recebe mensagens |
| [Extração de dados: Pi Delivery](../poc/pidelivery/index.md) | Você quer um exemplo de coleta e tratamento de dados |
| [Automação de documentos: Pi Editais](../poc/pieditais/index.md) | Você vai extrair campos de PDFs com LLM e revisão humana |

## Como adicionar um tema

1. Crie o arquivo na pasta da área, como `docs/aprofundamento/dados/regressao.md`. Para uma área nova, crie a pasta.
2. Siga o modelo abaixo. O guia precisa fazer sentido para quem caiu nele pela busca.
3. Inclua a página no `nav` do `mkdocs.yml` e uma linha na tabela desta página, com o "consulte quando".
4. Valide com `mkdocs build --strict` e abra o Pull Request.

??? note "Modelo de guia"

    ```markdown
    # Nome do tema

    Uma frase com o problema que o guia resolve.

    ## O que é
    Definição curta e, se ajudar, uma analogia ou um diagrama.

    ## Quando usar
    Em que casos serve e em que casos não serve.

    ## (uma seção por conceito ou problema)
    Título que a pessoa procuraria, como "Como decidir 'não encontrei'".

    ## Exemplo
    Código curto, testado, que roda sozinho.

    ## Cuidados
    Erros comuns e limites.

    ## Referências
    Tabela com recurso, tipo, idioma e para quê.

    ## Veja também
    Links para guias relacionados. Nunca como pré-requisito.
    ```

    Para fórmulas, use `\(...\)` no meio do texto e `$$...$$` em linha própria.
