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
| Outbox | Tabela com o que precisa ser enviado, gravada junto com o dado. |
| Varredor | Rotina que roda de tempos em tempos e procura trabalho pendente. |
| Observabilidade | Conseguir entender o que aconteceu pelos registros. |
| Privilégio mínimo | Dar ao sistema só o acesso de que ele precisa. |
| Injeção de prompt indireta | Ordem escondida em um documento ou página que o modelo lê. |

## Quando usar

Quanto maior a consequência de uma falha, mais desses cuidados o projeto precisa.

| Projeto | O mínimo |
|---|---|
| Script de uso único | Erro visível |
| Rotina semanal para um cliente | Estado salvo, tempo limite, resumo, aviso de falha, manual |
| Serviço que envia mensagens ou altera dados | Tudo acima, mais idempotência, outbox e teto de gasto |
| Sistema com prazos e vários usuários | Tudo acima, mais varredor e bloqueio de concorrência |

Uma rotina entregue a quem não programa precisa avisar: se ela parar em silêncio, o cliente descobre semanas depois.

## Cinco perguntas sobre cada etapa

| Pergunta | Se a resposta for ruim | Veja |
|---|---|---|
| E se parar exatamente aqui? | Falta salvar o estado | [Retomar de onde parou](#retomar-de-onde-parou) |
| E se rodar duas vezes? | Falta idempotência | [Não repetir o efeito](#nao-repetir-o-efeito) |
| E se o serviço demorar dez minutos? | Falta tempo limite | [Tempo limite e nova tentativa](#tempo-limite-e-nova-tentativa) |
| E se vierem mil itens em vez de dez? | Falta teto de gasto | [Controlar o gasto](#controlar-o-gasto) |
| Como alguém fica sabendo? | Falta resumo ou aviso | [Registrar e avisar](#registrar-e-avisar) |

## Escolher o gatilho

| O trabalho começa com... | Use | Cuidado |
|---|---|---|
| Um horário | `cron`, agendador do sistema ou do provedor | Duas execuções podem se sobrepor. Confira o fuso |
| Um arquivo ou registro novo | Verificação periódica | Guarde o que já foi visto |
| Uma mensagem ou evento externo | *Webhook* | Responda rápido e processe depois. O mesmo evento pode chegar duas vezes |
| Um prazo que vence | [Varredor](#tarefas-com-prazo-o-varredor) | O prazo fica no banco, não na memória |

Um agendamento na máquina de alguém para quando o computador desliga. Se o cliente depende do resultado, rode em um servidor.

## Retomar de onde parou

**Guarde o estado fora da memória:** arquivo ou banco. O que está só em uma variável some quando o processo cai. O SQLite já
vem com o Python e basta para começar. Execute duas vezes:

```python title="estado.py"
import sqlite3

with sqlite3.connect("teste.sqlite3") as banco:
    banco.execute("CREATE TABLE IF NOT EXISTS execucao (id INTEGER PRIMARY KEY)")
    banco.execute("INSERT INTO execucao DEFAULT VALUES")
    print("execuções:", banco.execute("SELECT COUNT(*) FROM execucao").fetchone()[0])
```

O resultado é `execuções: 1` na primeira vez e `execuções: 2` na segunda.

- **Desenhe os estados de um item:** novo, analisado, avisado, com falha. O campo que guarda o estado diz de onde continuar.
- **Salve após cada item,** e não só no fim. Se cair no sétimo, os seis primeiros já estão prontos.
- **Estado em variável global também se perde em um reinício** e não é compartilhado entre processos. Vale para sessões de conversa, filas e prazos.
- **Para saber se um documento mudou,** guarde o *hash* do conteúdo.

## Não repetir o efeito

Uma resposta perdida não significa que a ação não aconteceu. **Antes de repetir, garanta a idempotência.**

| Técnica | Como funciona |
|---|---|
| Chave única no banco | A segunda gravação do mesmo item é recusada |
| Definir em vez de somar | `situacao = 'pago'` pode repetir; `saldo = saldo + 10` não pode |
| Chave de idempotência | Você envia um identificador, e o serviço ignora o repetido |
| Registro do que foi recebido | O ID de cada evento é guardado, e o repetido é descartado |

### Gravar e depois enviar (outbox)

Imagine o processo caindo entre "enviei o aviso" e "gravei que enviei". Agora inverta as duas. Nenhuma ordem é perfeita:

| Ordem | Se cair no meio |
|---|---|
| Enviar, depois gravar | O aviso pode sair **duas vezes** |
| Gravar, depois enviar | O aviso pode **não sair** |

O padrão **outbox** elimina a segunda perda: o dado e a intenção de enviar são gravados **na mesma transação**, e outra rotina envia o que
está pendente.

```python title="outbox.py"
import sqlite3

banco = sqlite3.connect(":memory:")
banco.executescript("""
    CREATE TABLE pedido (id TEXT PRIMARY KEY, produto TEXT);
    CREATE TABLE envio (
        chave TEXT PRIMARY KEY, texto TEXT, enviado INTEGER DEFAULT 0, tentativas INTEGER DEFAULT 0
    );
""")


def registrar_pedido(pedido_id: str, produto: str) -> None:
    with banco:  # as duas gravações acontecem juntas, ou nenhuma acontece
        banco.execute("INSERT OR IGNORE INTO pedido VALUES (?, ?)", (pedido_id, produto))
        banco.execute(
            "INSERT OR IGNORE INTO envio (chave, texto) VALUES (?, ?)",
            (f"pedido-{pedido_id}", f"Novo pedido: {produto}"),
        )


def enviar_pendentes(enviar, maximo: int = 5) -> None:
    pendentes = banco.execute(
        "SELECT chave, texto FROM envio WHERE enviado = 0 AND tentativas < ?", (maximo,)
    ).fetchall()
    for chave, texto in pendentes:
        try:
            enviar(chave, texto)  # a chave permite que o destino descarte repetidos
            mudanca = "enviado = 1"
        except ConnectionError:
            mudanca = "tentativas = tentativas + 1"
        with banco:
            banco.execute(f"UPDATE envio SET {mudanca} WHERE chave = ?", (chave,))


recebidos, falhas = [], iter([True, False])


def enviar_instavel(chave, texto):
    if next(falhas, False):
        raise ConnectionError
    recebidos.append(chave)


registrar_pedido("7", "cimento")
registrar_pedido("7", "cimento")  # repetido: nada acontece
for _ in range(3):
    enviar_pendentes(enviar_instavel)
print(recebidos)  # ['pedido-7']
```

Ainda resta uma brecha: cair **depois** de enviar e **antes** de marcar como enviado. Nesse caso, a mensagem sai de novo. Por isso:

- O outbox garante **pelo menos uma vez**. "Exatamente uma vez" só é possível se o **destino** reconhecer a chave e descartar o repetido.
- Se o destino não faz isso, escolha o erro menos grave. Um lembrete duplicado incomoda; uma cobrança duplicada é um problema sério.
- Torne a duplicidade **visível**, com o identificador no registro e na mensagem.

Não envie **dentro** da transação: o banco fica bloqueado enquanto o serviço externo responde, e a mensagem não volta se a transação for
desfeita.

Para buscar mais: *at-least-once delivery*, *transactional outbox*, *idempotency key*.

## Tempo limite e nova tentativa

- Toda chamada externa tem **tempo limite** e **número máximo de tentativas**. Confira os valores padrão da biblioteca: alguns esperam minutos, o que não serve para um chat.
- Só se repete o que pode melhorar: instabilidade, sim; chave inválida, não.
- Entre tentativas, espere cada vez mais (*backoff*), com um pouco de sorteio (*jitter*).
- O que falha de forma definitiva vai para uma **fila de revisão humana**, com o motivo.

| Falha | Repetir? |
|---|---|
| Tempo esgotado, conexão caiu | Sim, se a operação for idempotente |
| `429` (limite de requisições) | Sim, respeitando o `Retry-After` |
| `500`, `502`, `503`, `504` | Sim |
| `400`, `422` (pedido inválido) | Não: o pedido continuará inválido |
| `401`, `403` (chave ou permissão) | Não: pare e avise |
| Saída do modelo fora do formato | Uma vez. Depois, valor seguro ou revisão |

A espera antes da tentativa \(n\) é sorteada até um teto que dobra a cada vez:

$$
\text{espera}_n = \text{aleatório}\left(0,\ \min(\text{teto},\ \text{base} \cdot 2^{n})\right)
$$

O sorteio evita que mil clientes que falharam juntos tentem de novo juntos.

```python title="retentativa.py"
import random
import time


class FalhaPassageira(Exception):
    """Pode dar certo na próxima: tempo esgotado, 429, 5xx."""


def tentar(acao, *, tentativas: int = 4, base: float = 1.0, teto: float = 30.0, dormir=time.sleep):
    for n in range(tentativas):
        try:
            return acao()
        except FalhaPassageira:
            if n == tentativas - 1:
                raise
            dormir(random.uniform(0, min(teto, base * 2**n)))


esperas, resultados = [], iter([FalhaPassageira(), FalhaPassageira(), "ok"])


def acao():
    resultado = next(resultados)
    if isinstance(resultado, Exception):
        raise resultado
    return resultado


print(tentar(acao, dormir=esperas.append), "após", len(esperas), "esperas")
```

- **Muitas bibliotecas já repetem sozinhas.** Três tentativas suas vezes três da biblioteca são nove. Escolha um lugar só.
- **Some o tempo total.** Quatro tentativas de 30 segundos são dois minutos: em uma conversa, avise antes disso.
- **Se o serviço está fora há muito tempo, pare de insistir.** O padrão [*circuit breaker*](https://learn.microsoft.com/pt-br/azure/architecture/patterns/circuit-breaker) suspende as chamadas por um período.
- **Receba `dormir` e o relógio como parâmetro.** O teste roda em milissegundos.

## Tarefas com prazo: o varredor

"Se ninguém responder em 30 minutos, chame o próximo." Um temporizador na memória some quando o processo reinicia. A solução robusta é
guardar o prazo **no banco** e ter uma rotina que roda a cada poucos segundos e procura o que venceu.

```mermaid
flowchart LR
    A[A cada N segundos] --> B[Buscar itens<br/>com prazo vencido]
    B --> C[Bloquear<br/>um item]
    C --> D[Conferir<br/>de novo]
    D --> E[Mudar o estado e<br/>gravar no outbox]
    E --> F[Liberar]
    F --> B
```

```python title="varredor.py"
import logging
import sqlite3

banco = sqlite3.connect(":memory:")
banco.executescript("""
    CREATE TABLE oferta (pedido TEXT, loja TEXT, situacao TEXT, prazo REAL, PRIMARY KEY (pedido, loja));
    INSERT INTO oferta VALUES ('p1', 'A', 'pendente', 100), ('p1', 'B', 'aceita', 100),
                              ('p2', 'A', 'pendente', 100), ('p3', 'C', 'pendente', 900);
""")


def varrer(agora: float, repor) -> int:
    """Expira ofertas vencidas e pede reposição. Pode rodar quantas vezes for preciso."""
    vencidas = banco.execute(
        "SELECT pedido, loja FROM oferta WHERE situacao = 'pendente' AND prazo <= ?", (agora,)
    ).fetchall()
    feitas = 0
    for pedido, loja in vencidas:
        try:
            with banco:
                mudou = banco.execute(
                    "UPDATE oferta SET situacao = 'expirada' "
                    "WHERE pedido = ? AND loja = ? AND situacao = 'pendente'",  # confere de novo
                    (pedido, loja),
                ).rowcount
                if mudou:
                    repor(pedido)  # grava a nova oferta na mesma transação
                    feitas += 1
        except Exception:
            logging.exception("falha no pedido %s", pedido)  # um erro não para os outros
    return feitas


def repor(pedido):
    if pedido == "p1":
        raise RuntimeError("defeito só neste pedido")


logging.disable()
print(varrer(200, repor), varrer(200, repor))  # 1 0
print(dict(banco.execute("SELECT pedido || loja, situacao FROM oferta")))
```

A oferta do `p1` continua pendente porque a transação foi desfeita: será tentada na próxima volta. As outras seguiram.

- **Confira a condição de novo ao mudar.** Entre buscar e alterar, a loja pode ter respondido.
- **Um erro por item,** e não por varredura. Senão, um pedido com defeito bloqueia todos.
- **Um item que falha sempre** precisa de limite de tentativas e de ir para revisão.
- **Depois de um reinício, nada se perde:** a primeira varredura encontra o que venceu enquanto o sistema estava fora.

### Dois processos ao mesmo tempo

Com mais de um processo, dois varredores podem pegar o mesmo item. No PostgreSQL, bloqueie a linha dentro da transação:

```sql
BEGIN;
SELECT id FROM pedido
WHERE situacao = 'aberto' AND proxima_verificacao <= now()
ORDER BY proxima_verificacao
LIMIT 1
FOR UPDATE SKIP LOCKED;
-- calcula a rodada, grava as ofertas e o outbox
COMMIT;
```

`FOR UPDATE` bloqueia a linha até o `COMMIT`. `SKIP LOCKED` faz o outro processo pular para a próxima em vez de esperar. Mantenha a
transação **curta**, sem chamar o modelo nem enviar mensagem dentro dela.

### Trabalho em segundo plano

| Opção | Sobrevive a um reinício? | Use para |
|---|---|---|
| Tarefa em segundo plano do servidor web | **Não** | O que pode se perder sem problema |
| Banco com varredor | Sim | A maioria dos projetos da Pi Júnior |
| Fila dedicada (Celery, RQ, SQS) | Sim, se configurada | Volume alto ou muitos trabalhadores |

Se a perda da tarefa deixa alguém esperando para sempre, ela precisa estar no banco **antes** de começar.

Em um servidor assíncrono, uma chamada **síncrona** ao modelo trava todos os usuários ao mesmo tempo. Use o cliente assíncrono ou
`asyncio.to_thread`.

## Controlar o gasto

- Defina um **teto por execução** e o que fazer ao atingi-lo, como deixar o restante para a próxima.
- Não pague duas vezes pela mesma análise: guarde o resultado do que não mudou.
- **Estime antes de prometer:** chamadas por item × tokens por chamada × preço × volume do mês.
- **Conte por agente e por cliente.** A média esconde quem gasta muito.
- **Limite por usuário** em sistemas abertos. Uma pessoa, ou um robô, pode gerar milhares de chamadas.

```python title="orcamento.py"
import hashlib
from collections.abc import Callable


def chave(documento: str, versao_prompt: str, modelo: str) -> str:
    """Mudou o texto, o prompt ou o modelo? Precisa analisar de novo."""
    return hashlib.sha256("\x00".join([documento, versao_prompt, modelo]).encode()).hexdigest()


def processar(documentos: list[str], analisar: Callable[[str], tuple[str, int]], guardados: dict, teto: int):
    """analisar devolve (resultado, tokens). Devolve (tokens gastos, itens adiados)."""
    gasto, adiados = 0, 0
    for documento in documentos:
        k = chave(documento, "v2", "modelo-x")
        if k in guardados:
            continue
        if gasto >= teto:
            adiados += 1
            continue
        guardados[k], tokens = analisar(documento)
        gasto += tokens
    return gasto, adiados


guardados = {}
docs = ["a", "b", "c", "d"]
print(processar(docs, lambda d: (d.upper(), 400), guardados, teto=1000))  # (1200, 1)
print(processar(docs, lambda d: (d.upper(), 400), guardados, teto=1000))  # (400, 0)
print(processar(docs, lambda d: (d.upper(), 400), guardados, teto=1000))  # (0, 0)
```

O teto é conferido **antes** de cada item, então pode ser ultrapassado por um deles. Se isso for inaceitável, estime os tokens antes de
chamar. No sistema real, `guardados` é uma tabela.

## Registrar e avisar

- **Registre com identificador:** qual item, qual etapa, qual resultado.
- **Nunca registre** chaves nem dados pessoais. Uma mensagem de cliente é dado pessoal.
- **Silêncio não é sucesso:** toda execução termina com um resumo, inclusive quando não havia nada a fazer.
- **Avise quem pode agir.** Um alerta que ninguém lê é o mesmo que nenhum.

| Pergunta | O que registrar |
|---|---|
| O que aconteceu com este pedido? | Um mesmo identificador em todas as etapas |
| Por que o modelo respondeu isso? | Versão do prompt, modelo, tokens, resultado |
| Está mais lento ou mais caro? | Duração e tokens por chamada |
| O modelo está piorando? | Taxa de saídas inválidas e de valores seguros |
| A rotina ainda roda? | Data da última execução com sucesso |

Para o último caso, avise pela **ausência**: se a execução de segunda não aconteceu, ninguém vai receber um erro, porque nada rodou.

Um bom resumo pode ser lido por quem não programa:

```text
Execução de 11/01/2027, 07:00 (4 min)
12 documentos: 9 sem mudança, 2 analisados, 1 para revisão
Para revisão: edital-12.pdf (o arquivo não tem texto, parece digitalizado)
Gasto: 8.400 tokens de um limite de 50.000
```

## Configuração

- **Tudo que muda entre ambientes fica fora do código:** chaves, endereços, nome do modelo, prazos, limites.
- **Confira na partida.** Se falta uma variável, falhe ao iniciar, com uma mensagem clara, e não na primeira mensagem do cliente.
- **O `.env` nunca vai para o Git.** Mantenha um `.env.example` sem valores.
- **Importar um módulo não deve conectar a nada.** Se o `import` abre conexão com o banco, nenhum teste roda sem ele. Conecte na partida do programa.

## Segurança

**Quem lê conteúdo de fora não deve ter poder demais.** Se uma página conseguir enganar o modelo, o estrago se limita ao que ele
pode fazer. Antes de entregar, responda:

- Que dados saem da máquina?
- Quem tem a chave?
- O que uma página maliciosa conseguiria causar?

| Risco | Proteção |
|---|---|
| Ordem escondida em documento ou mensagem | Saída em formato fechado, autorização no código, sem poderes extras. Veja [Injeção de prompt](fundamentos-de-llm.md#injecao-de-prompt) |
| Alguém finge ser o serviço que envia o *webhook* | Valide a assinatura ou o segredo da requisição |
| Um usuário acessa dados de outro | Filtro pelo usuário autenticado em **toda** consulta |
| Chave vazada | Uma chave por ambiente, com limite de gasto. Troque ao menor sinal |
| Texto do modelo usado em SQL, HTML ou terminal | Trate como entrada de usuário: parâmetros e escape |
| Dado pessoal enviado sem necessidade | Remova antes de chamar o modelo. Verifique o contrato do provedor e a LGPD |

## O que entregar a quem vai operar

Um manual de uma página que explique como **ligar, desligar, conferir e corrigir**:

- como saber se está funcionando;
- o que fazer com um item em revisão;
- como executar de novo, e por que isso é seguro;
- quanto costuma gastar e onde ver;
- quem procurar.

Peça a alguém que **não** participou do projeto que siga o manual. Para rodar em outra máquina sem refazer a
instalação, veja [Docker](../../tools/docker.md).

## Como testar as falhas

| Provoque | Deve acontecer |
|---|---|
| Interromper no meio e reiniciar | Continua, sem repetir nem pular |
| Executar duas vezes seguidas | A segunda não gasta nada |
| Desligar a internet | Tenta, desiste e avisa |
| Usar uma chave inválida | Para na primeira vez, com o motivo |
| Incluir um arquivo corrompido | Os outros seguem; ele aparece no resumo |
| Reduzir o teto | O que faltou fica para a próxima |
| Entregar o mesmo evento duas vezes | Um só efeito |

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Timeouts, retries and backoff with jitter](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | Artigo | en | Quando repetir e quando **não** repetir. |
| [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) | Referência | en | O padrão completo e suas variações. |
| [Circuit breaker](https://learn.microsoft.com/pt-br/azure/architecture/patterns/circuit-breaker) | Documentação oficial | pt | Parar de chamar um serviço que está fora. |
| [PostgreSQL: SELECT](https://www.postgresql.org/docs/current/sql-select.html) | Documentação oficial | en | `FOR UPDATE` e `SKIP LOCKED`. |
| [Logging em Python](https://docs.python.org/pt-br/3/howto/logging.html) | Tutorial oficial | pt | "Tutorial Básico de Logging". |
| [sqlite3](https://docs.python.org/pt-br/3/library/sqlite3.html) | Documentação oficial | pt/en | O tutorial e "Controle de transações". |
| [asyncio: tarefas](https://docs.python.org/pt-br/3/library/asyncio-task.html) | Documentação oficial | pt | `to_thread` e tempo limite. |
| [Prompt Injection (OWASP)](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | Guia de segurança | en | Os tipos e as estratégias de prevenção. |
| [OWASP Top 10 para LLM](https://genai.owasp.org/llm-top-10/) | Guia de segurança | en | Os outros riscos além da injeção. |
| [Crontab.guru](https://crontab.guru/) | Ferramenta prática | en | Montar a expressão de agendamento, como "toda segunda, às 7h". |

## Veja também

- [Arquitetura de um assistente com agentes](arquitetura-de-assistentes.md): estas peças em um sistema completo.
- [Suíte de testes com pytest](suite-de-testes-llm.md)
- [Avaliação de sistemas com LLM](avaliacao-de-sistemas-com-llm.md)
- [Agentes e orquestração](agentes.md)
