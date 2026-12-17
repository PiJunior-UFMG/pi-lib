# Avaliação de sistemas com LLM

Como saber se um sistema com IA funciona e perceber quando uma mudança o piorou.

## O que é

Testar um programa comum é conferir se a resposta é igual à esperada. Com um LLM, duas respostas diferentes podem estar
certas, e duas quase iguais podem dizer o contrário uma da outra. Por isso os testes são organizados em camadas:

```mermaid
flowchart TD
    A[Testes determinísticos<br/>estado, regras, formato] -->|passou| B[Semelhança semântica<br/>a resposta fala do mesmo assunto?]
    B -->|passou| C[LLM as a judge<br/>a resposta atende à rubrica?]
    A -->|falhou| X[Reprovado]
    B -->|falhou| X
    C -->|falhou| X
```

De cima para baixo, os testes ficam mais caros, mais lentos e menos previsíveis. Uma boa nota embaixo **não compensa** uma
falha em cima.

## Qual teste usar

Comece perguntando se existe uma resposta certa.

| Tipo de saída | Como testar |
|---|---|
| Campos extraídos de um documento | Há resposta certa: compare campo a campo com um gabarito. Quase não precisa de avaliador. |
| Texto livre, como um relatório | Verifique seções e fatos com código; use rubrica para utilidade e fidelidade à fonte. |
| Conversa com etapas | O caminho importa: teste etapas, confirmações e chamadas, além da resposta final. |
| Busca | Use [recall, precisão e MRR](rag.md#como-medir-a-busca), com um mínimo definido. |

## Testes determinísticos, sem chamar o modelo

- **O que o código decide se testa com `assert`.** Não use um modelo para conferir um número, um estado ou um ID.
- **Teste unitário não usa rede:** troque o modelo por um **dublê** que devolve respostas fixas, inclusive as quebradas.
- **Teste comportamento, não frases:** "o pedido foi gravado uma vez" resiste a mudanças de texto.
- **Se for difícil trocar o modelo por um dublê,** o problema está no desenho do código: receba a dependência como parâmetro.
- **Teste de trajetória:** verifica as etapas e chamadas feitas, não só a resposta final.

Para separar os testes baratos dos caros, use marcadores no `pyproject.toml`:

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
pythonpath = ["src"]
addopts = "-ra --strict-markers"
markers = [
    "semantic: usa embeddings locais",
    "llm_judge: consulta um modelo avaliador (custo e variação)",
]
```

## Semelhança semântica

Compara o significado de dois textos por embeddings. **Semelhança indica assunto, não verdade:** "foi aprovado" e "não foi
aprovado" podem ficar próximas.

## LLM como avaliador

Um modelo avalia a saída de outro seguindo uma **rubrica**, que são critérios explícitos de aprovação. **O avaliador também
erra:** ele precisa de rubrica, de saída validada e de comparação com avaliações humanas.

### Calibrar contra avaliações humanas

Trate "aprovar" como resultado positivo e monte a matriz de confusão:

| | Pessoa aprovou | Pessoa reprovou |
|---|---|---|
| **Avaliador aprovou** | Verdadeiro positivo (VP) | Falso positivo (FP) |
| **Avaliador reprovou** | Falso negativo (FN) | Verdadeiro negativo (VN) |

$$
\text{Precisão}=\frac{VP}{VP+FP}
\qquad
\text{Recall}=\frac{VP}{VP+FN}
$$

- **Separe calibração de verificação:** o exemplo usado para ajustar a rubrica não serve para provar que ela funciona.
- **Antes da média, leia as discordâncias** entre o avaliador e a pessoa. Às vezes quem errou foi o rótulo.

## Cuidados

- **Uma execução é uma amostra:** em casos críticos, repita e registre a taxa de aprovação.
- **O provedor pode trocar o modelo** por trás do mesmo nome. Rode a avaliação de novo de tempos em tempos.
- **Um avaliador rigoroso demais trava a equipe,** e um permissivo demais dá falsa segurança.
- **Prove que a suíte funciona:** faça mudanças ruins de propósito e veja se ela reprova.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [pytest: Get Started](https://docs.pytest.org/en/stable/getting-started.html) | Documentação oficial | en | Primeiro contato com o pytest. |
| [pytest: parametrize](https://docs.pytest.org/en/stable/how-to/parametrize.html) | Documentação oficial | en | Transformar cada linha de um dataset em um caso. |
| [pytest: monkeypatch](https://docs.pytest.org/en/stable/how-to/monkeypatch.html) | Documentação oficial | en | Substituir funções e variáveis de ambiente. |
| [Using LLM-as-a-judge](https://huggingface.co/learn/cookbook/en/llm_judge) | Tutorial prático | en | Comparar com humanos e melhorar o avaliador. |
| [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685) | Artigo científico | en | O resumo e as limitações do avaliador. |
| [Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices) | Documentação oficial | en | Como definir o objetivo de uma avaliação. |

Para buscar mais: *LLM judge bias*, *inter-annotator agreement*, *Cohen's kappa*.

## Veja também

- [RAG](rag.md)
- [Operação de automações](operacao-de-automacoes.md)
