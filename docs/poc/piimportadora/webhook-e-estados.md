# Webhook e Máquina de Estados

Como uma mensagem do WhatsApp entra no Pi-Importadora, como o sistema sabe em que ponto da conversa o cliente está e como ele responde rápido mesmo quando a IA demora.

---

## 1. Introdução

Tudo isso está em `whatsapp.py`, que tem quatro responsabilidades:

| Parte | Função | Papel |
|---|---|---|
| Webhook | `whatsapp_bot` | Recebe o `POST` do Twilio, trata comandos de teste, decide o próximo passo |
| Sessão | `user_cache` + `ClientCache` | Guarda o estado de cada número enquanto o servidor está no ar |
| Orquestrador | `manage_agent` | Roda em segundo plano, chama agentes e banco e envia a resposta final |
| Envio | `answer_message`, `send_message` | Duas formas de responder ao Twilio |

### Duas formas de responder

| | Resposta passiva (TwiML) | Resposta ativa (API REST) |
|---|---|---|
| Função | `answer_message` | `send_message` |
| Como | XML no corpo da resposta HTTP do webhook | `twilio_client.messages.create(...)` |
| Quando | Dentro do prazo da requisição | A qualquer momento depois |
| Uso no projeto | Respostas rápidas e mensagens de espera | Resultado das tarefas de IA |

O Twilio espera a resposta do webhook por poucos segundos. Uma recomendação faz três chamadas à LLM e leva mais do que isso. Por isso o webhook responde com TwiML na hora ("⏳ Vou buscar...") e agenda o trabalho pesado:

```mermaid
sequenceDiagram
    participant C as Cliente
    participant T as Twilio
    participant W as Webhook
    participant BG as manage_agent (background)
    participant IA as Agentes + LLM

    C->>T: "preciso de ssd"
    T->>W: POST /whatsapp
    W->>IA: classifica intenção (rápido)
    IA-->>W: "compra"
    W->>W: step = awaiting_purchase
    W-->>T: TwiML "⏳ Vou buscar..."
    T-->>C: mensagem de espera
    W-)BG: background_tasks.add_task(...)
    BG->>IA: tags → busca → ranking
    IA-->>BG: recomendações
    BG->>T: messages.create(...)
    T-->>C: lista de produtos
```

`BackgroundTasks` do FastAPI executa a tarefa **depois** que a resposta HTTP foi enviada, no mesmo processo.

## 2. Pré-requisitos

- Conta Twilio com o Sandbox do WhatsApp e o celular de teste já conectado (envie o código `join <palavra>` para o número do sandbox).
- `twilio`, `fastapi`, `python-multipart` (o Twilio envia `application/x-www-form-urlencoded`).

## 3. Configuração

```python
twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
user_cache: Dict[str, ClientCache] = {}

app.include_router(whatsapp.router, prefix="/whatsapp")   # em main.py
```

O webhook é `POST /whatsapp`. O Twilio envia, entre outros campos, `Body` (texto) e `From` (`whatsapp:+55...`). O número completo com prefixo é a chave do cache e do cadastro.

### A sessão

```python
class ChatMessage(BaseModel):
    sender_type: str   # "User" ou "Bot"
    step: str          # estado em que a mensagem foi trocada
    content: str

class ClientCache(BaseModel):
    id: Optional[int] = None          # client_id no banco
    name: str = ""
    num: str
    messages: List[ChatMessage] = []  # histórico da sessão
    step: str = "start"
    suggested_products: List[dict] = []
```

Cada mensagem guarda o `step` em que foi trocada. Isso permite, por exemplo, resumir só a parte de compra de uma conversa.

## 4. Utilização

### A máquina de estados

```mermaid
stateDiagram-v2
    [*] --> awaiting_name: número desconhecido
    [*] --> finished: número já cadastrado
    awaiting_name --> finished: grava o nome
    finished --> awaiting_purchase: intenção "compra"
    finished --> finished: saudação / problema / verificação
    awaiting_purchase --> awaiting_purchase: sugestões / continuar busca
    awaiting_purchase --> awaiting_feedback: confirmar
    awaiting_purchase --> finished: cancelar / nada encontrado
    awaiting_feedback --> finished: avaliação registrada
```

| Estado | O que o bot espera | O que faz |
|---|---|---|
| `awaiting_name` | O nome do cliente | Cria o `Client` no banco e vai para `finished` |
| `finished` | Qualquer pedido | Classifica a intenção com a LLM e despacha |
| `awaiting_purchase` | Reação à lista de produtos | Decide entre confirmar, cancelar, pedir alternativas ou continuar buscando |
| `awaiting_feedback` | Uma nota e um comentário | Extrai NPS/CSAT em segundo plano e volta para `finished` |

### Roteamento no estado `finished`

```python
intention = get_message_context(original_message, "message_context.txt",
                                ["saudacao", "compra", "problema", "verificacao"])

if intention in ["compra", "problema", "saudacao"]:          # precisam de IA pesada
    holding_msg = {...}[intention]                           # mensagem de espera
    if intention == "compra":
        cache.step = "awaiting_purchase"
    background_tasks.add_task(manage_agent, sender, original_message, intention)
    return answer_message(holding_msg, cache)

# "verificacao" e casos simples: resposta fixa, sem IA pesada
```

### Roteamento no estado `awaiting_purchase`: regras antes da IA

Neste estado o webhook tenta **primeiro palavras-chave** e só usa a LLM se nada casar:

```python
palavras_confirmacao = ["confirmar", "confirmo", "vou levar", "quero a", "quero o",
                        "fechar", "pode fechar", "comprar"]

if any(t in msg_lower for t in palavras_confirmacao):
    sub_intention = "confirmar"
elif any(t in msg_lower for t in ["barata", "barato", "outro", "outra", "mais",
                                  "sugest", "procur", "ver", "opções"]):
    sub_intention = "sugestoes"
else:
    sub_intention = get_message_context(original_message, "message_context_purchase.txt",
                                        ["confirmar", "cancelar", "sugestoes", "continuar_busca"])
```

Regras são instantâneas, gratuitas e previsíveis nos casos óbvios. A LLM fica para os ambíguos. A ordem importa: "quero a mais barata" casa primeiro com `quero a` e vira confirmação. Veja o [problema 4](#6-problemas-comuns).

### O orquestrador

`manage_agent(sender, mensagem, intencao)` abre uma sessão própria do banco (a do webhook já foi fechada), executa o fluxo da intenção e termina com `send_message`:

| Intenção | Passos |
|---|---|
| `compra` | Lê o resumo do cliente → monta o catálogo → extrai tags → busca e ranqueia → formata a lista → guarda as sugestões no cache → atualiza o resumo |
| `saudacao` | Lê nome e resumo → monta o catálogo → gera saudação com sugestões |
| `problema` | Lê nome e resumo → monta catálogo **com contatos dos fornecedores** → gera resposta de suporte |
| `feedback` | Extrai NPS/CSAT → responde conforme a nota → atualiza o resumo |

Os detalhes de cada agente estão em [Tratamento com IA](tratamento-com-ia.md).

### Comandos de teste

Mensagens que começam com `#` não passam pela IA. Servem para testar sem mexer no banco à mão:

| Comando | Efeito |
|---|---|
| `#reset` | Apaga o cache do seu número (recomeça a sessão) |
| `#del <nome>` | Apaga o cliente com esse nome do banco e do cache |
| `#ch <step>` | Força o estado atual, como `#ch awaiting_feedback` |

## 5. Exemplos

### Responder via TwiML

```python
from twilio.twiml.messaging_response import MessagingResponse

def answer_message(body: str, cache: ClientCache | None = None) -> Response:
    resposta = MessagingResponse()
    resposta.message().body(body)
    if cache is not None:
        add_to_history(cache, "Bot", body)
    return Response(content=str(resposta), media_type="application/xml")
```

### Enviar depois, via API

```python
def send_message(to_number: str, body: str, cache: ClientCache | None = None):
    try:
        twilio_client.messages.create(from_=TWILIO_NUMBER, body=body, to=to_number)
        if cache is not None:
            add_to_history(cache, "Bot", body)
    except Exception as e:
        print(f"Erro ao enviar para {to_number}: {e}")
```

Nas duas funções a mensagem do bot entra no histórico. O resumo e os agentes enxergam o que o bot já disse.

### Validar que a requisição veio do Twilio

O webhook atual aceita qualquer `POST`. Em produção, valide a assinatura:

```python
from twilio.request_validator import RequestValidator

validator = RequestValidator(TWILIO_AUTH_TOKEN)

async def assinatura_valida(request: Request) -> bool:
    form = dict(await request.form())
    url = str(request.url)        # atrás de proxy, use a URL pública configurada no Twilio
    return validator.validate(url, form, request.headers.get("X-Twilio-Signature", ""))
```

## 6. Problemas comuns

1. **O bot não responde nada.** Confira a URL no console do Twilio (precisa terminar em `/whatsapp` e usar `POST`). No plano gratuito, o ngrok muda de endereço a cada reinício. Veja também o painel **Monitor → Logs → Errors** do Twilio, que mostra o status HTTP devolvido pelo seu servidor.
2. **Chega a mensagem de espera, mas não a resposta final.** A tarefa em segundo plano falhou. Erros dentro de `manage_agent` só aparecem no terminal do servidor. Envolva o corpo em `try/except` e, no `except`, envie uma mensagem de desculpas ao cliente.
3. **O bot esquece a conversa.** `user_cache` é um dicionário em memória: reiniciar o servidor (inclusive o `--reload`) apaga todas as sessões. Com mais de um worker, cada processo tem um cache diferente e o cliente "pula" entre eles. A solução é guardar a sessão em Redis ou no banco. Existe um esboço de sincronização periódica em `tasks.py`, mas ele está desligado em `main.py` e lê um atributo (`cache_data.msg`) que não existe em `ClientCache`.
4. **"Quero a mais barata" confirma a compra.** As palavras-chave de confirmação são testadas antes das de alternativa, e `quero a` está na lista. Teste primeiro as alternativas ou use busca por palavra inteira.
5. **Webhook lento em mensagens simples.** No estado `finished`, intenções sem fluxo pesado (verificação, mensagens não reconhecidas) chamam `update_client_summary` **antes** de responder, o que espera uma chamada à LLM. O mesmo acontece em "problema". Mova a atualização do resumo para a tarefa em segundo plano.
6. **Comandos `#del` e `#ch` abertos a qualquer número.** Qualquer pessoa que escreva para o bot pode apagar clientes. Restrinja a uma lista de números de administradores ou remova fora do ambiente de teste.
7. **Chamadas à LLM travam o servidor.** O cliente OpenAI usado é **síncrono** e é chamado dentro de funções `async`. Enquanto a LLM responde, o servidor não atende outras mensagens. Use `AsyncOpenAI` com `await`.

## 7. Referências

- [Twilio: receber e responder mensagens](https://www.twilio.com/docs/messaging/tutorials/how-to-receive-and-reply/python)
- [Twilio: TwiML para mensagens](https://www.twilio.com/docs/messaging/twiml)
- [Twilio: validar requisições](https://www.twilio.com/docs/usage/tutorials/how-to-secure-your-flask-app-by-validating-incoming-twilio-requests)
- [FastAPI: Background Tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/)
- [Agentes: máquina de estados](../../aprofundamento/ia/agentes.md#organizar-o-fluxo-com-uma-maquina-de-estados)
- [Arquitetura de um assistente: sessão](../../aprofundamento/ia/arquitetura-de-assistentes.md#sessao-onde-a-conversa-esta)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
