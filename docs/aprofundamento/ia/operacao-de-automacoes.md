# Operação de automações

Como transformar um script que funciona na sua máquina em algo que roda sozinho, falha com segurança e avisa.

## O que é

Uma demonstração funciona uma vez, com você olhando. Uma **automação em operação** funciona na terceira segunda-feira do
mês, com o site fora do ar, um arquivo estranho e ninguém por perto.

```mermaid
flowchart TD
    G[Gatilho:<br/>horário, arquivo novo ou mensagem] --> N{Já foi feito?}
    N -->|sim| P[Pula]
    N -->|não| T[Tenta, com tempo limite]
    T -->|deu certo| S[Salva o resultado]
    T -->|falha passageira| R[Espera e tenta de novo]
    R --> T
    T -->|falha definitiva| Q[Separa para uma pessoa]
    S --> L[Registra e avisa]
    Q --> L
```

| Termo | O que significa |
|---|---|
| Gatilho | O que inicia a execução: horário, evento ou pedido. |
| Timeout | Tempo máximo de espera por uma resposta. |
| Backoff | Espera crescente entre uma tentativa e outra. |
| Idempotência | Repetir a operação não repete o efeito. |
| Observabilidade | Conseguir entender o que aconteceu pelos registros. |
| Privilégio mínimo | Dar ao sistema só o acesso de que ele precisa. |
| Injeção de prompt indireta | Ordem escondida em um documento ou página que o modelo lê. |

## Quando usar

Quanto maior a consequência de uma falha, mais desses cuidados o projeto precisa. Um script de uso único pode dispensar quase
todos. Uma rotina entregue a um cliente que não programa precisa da maioria: se ela parar em silêncio, o cliente descobre
semanas depois.

## Cinco perguntas sobre cada etapa

| Pergunta | Se a resposta for ruim | Veja |
|---|---|---|
| E se parar exatamente aqui? | Falta salvar o estado | [Retomar de onde parou](#retomar-de-onde-parou) |
| E se rodar duas vezes? | Falta idempotência | [Não repetir o efeito](#nao-repetir-o-efeito) |
| E se o serviço demorar dez minutos? | Falta tempo limite | [Tempo limite e nova tentativa](#tempo-limite-e-nova-tentativa) |
| E se vierem mil itens em vez de dez? | Falta teto de gasto | [Controlar o gasto](#controlar-o-gasto) |
| Como alguém fica sabendo? | Falta resumo ou aviso | [Registrar e avisar](#registrar-e-avisar) |

## Retomar de onde parou

**Guarde o estado fora da memória:** arquivo ou banco. O que está só em uma variável some quando o processo cai. O SQLite já
vem com o Python e basta para começar. Execute duas vezes:

```python
import sqlite3

with sqlite3.connect("teste.sqlite3") as banco:
    banco.execute("CREATE TABLE IF NOT EXISTS execucao (id INTEGER PRIMARY KEY)")
    banco.execute("INSERT INTO execucao DEFAULT VALUES")
    print("execuções:", banco.execute("SELECT COUNT(*) FROM execucao").fetchone()[0])
```

O resultado é `execuções: 1` na primeira vez e `execuções: 2` na segunda.

Para saber se um documento mudou desde a última análise, guarde o *hash* do conteúdo.

## Não repetir o efeito

Uma resposta perdida não significa que a ação não aconteceu. **Antes de repetir, garanta a idempotência.**

Imagine o processo caindo entre "enviei o aviso" e "gravei que enviei". Agora inverta as duas. Nenhuma ordem é perfeita: em uma
o aviso pode sair duas vezes, na outra pode não sair. Escolha qual problema prefere ter.

Para buscar mais: *at-least-once delivery*, *transactional outbox*, *idempotency key*.

## Tempo limite e nova tentativa

- Toda chamada externa tem **tempo limite** e **número máximo de tentativas**.
- Só se repete o que pode melhorar: instabilidade, sim; chave inválida, não.
- Entre tentativas, espere cada vez mais (*backoff*).
- O que falha de forma definitiva vai para uma **fila de revisão humana**, com o motivo.

## Controlar o gasto

- Defina um **teto por execução** e o que fazer ao atingi-lo, como deixar o restante para a próxima.
- Não pague duas vezes pela mesma análise: guarde o resultado do que não mudou.

## Registrar e avisar

- **Registre com identificador:** qual item, qual etapa, qual resultado.
- **Nunca registre** chaves nem dados pessoais.
- **Silêncio não é sucesso:** toda execução termina com um resumo, inclusive quando não havia nada a fazer.

## Segurança

**Quem lê conteúdo de fora não deve ter poder demais.** Se uma página conseguir enganar o modelo, o estrago se limita ao que ele
pode fazer. Antes de entregar, responda:

- Que dados saem da máquina?
- Quem tem a chave?
- O que uma página maliciosa conseguiria causar?

## O que entregar a quem vai operar

Um manual de uma página que explique como **ligar, desligar, conferir e corrigir**. Para rodar em outra máquina sem refazer a
instalação, veja [Docker](../../tools/docker.md).

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | Artigo | en | Quando repetir e quando **não** repetir. |
| [Logging em Python](https://docs.python.org/pt-br/3/howto/logging.html) | Tutorial oficial | pt | "Tutorial Básico de Logging". |
| [sqlite3](https://docs.python.org/pt-br/3/library/sqlite3.html) | Documentação oficial | pt/en | O tutorial e "Controle de transações". |
| [Prompt Injection (OWASP)](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | Guia de segurança | en | Os tipos e as estratégias de prevenção. |
| [Crontab.guru](https://crontab.guru/) | Ferramenta prática | en | Montar a expressão de agendamento, como "toda segunda, às 7h". |

## Veja também

- [Avaliação de sistemas com LLM](avaliacao-de-sistemas-com-llm.md)
- [Agentes e orquestração](agentes.md)
