# Agentes e orquestração

Como dividir o trabalho entre modelo, código e pessoa quando o sistema toma decisões ao longo do caminho.

## O que é

Um **agente** é um modelo com uma tarefa, acesso a ferramentas e alguma liberdade para decidir o próximo passo. Um sistema
**multiagente** divide o trabalho entre vários, como uma clínica: a recepção encaminha, cada especialista cuida da sua
parte e o prontuário acompanha o paciente.

Quem define o caminho é a **orquestração**. Ela pode ser **determinística**, quando o código decide a próxima etapa, ou
**autônoma**, quando o próprio modelo decide.

Multiagente **não** significa vários modelos conversando livremente entre si. Na maioria dos sistemas em produção, são vários **agentes
especializados**, cada um com um prompt, uma tarefa e um formato de saída, coordenados por código comum.

| Termo | O que significa |
|---|---|
| Orquestrador | Parte que decide qual agente ou fluxo trata cada mensagem. |
| Máquina de estados | Lista de etapas possíveis e das passagens permitidas entre elas. |
| Ferramenta (*tool*) | Função do seu código que o modelo pode pedir para executar. |
| Human-in-the-loop | Ponto em que uma pessoa aprova, corrige ou assume. |
| Transbordo (*handoff*) | Passagem da conversa para um atendente humano. |
| Fallback | Resposta segura usada quando algo falha. |
| Trajetória | Sequência de etapas e chamadas que levou ao resultado. |

## Quando usar: a escala de autonomia

```mermaid
flowchart LR
    A[Sequência fixa<br/>de chamadas] --> B[Roteamento:<br/>o modelo classifica,<br/>o código encaminha]
    B --> C[Modelo escolhe<br/>entre ferramentas<br/>permitidas]
    C --> D[Modelo planeja<br/>e decide<br/>quando parar]
```

Da esquerda para a direita, aumentam a flexibilidade, o custo e a dificuldade de prever e testar. **Comece pelo mais simples
que resolve** e só aumente a autonomia quando o caminho não puder ser previsto.

| Projeto | Onde fica na escala |
|---|---|
| Relatório a partir de sites | Sequência fixa: coletar, analisar e salvar. Não é um agente, e não precisa ser. |
| Leitura de documentos | Sequência fixa com uma pessoa no meio, que corrige os campos antes do documento final. |
| Assistente de atendimento | Roteamento: o modelo interpreta, uma máquina de estados controla e o cliente confirma. |
| Pesquisa aberta na internet | Modelo com ferramentas: não dá para saber antes quantas buscas serão necessárias. |

Os erros se acumulam. Se cada passo acerta 95% das vezes e o resultado depende de todos, dez passos seguidos acertam cerca de
60% (\(0{,}95^{10}\)). **Menos passos decididos pelo modelo significa mais previsibilidade.**

### Padrões que aparecem em muitos sistemas

| Padrão | Como funciona | Exemplo |
|---|---|---|
| Encadeamento | A saída de um é a entrada do outro | Extrair, depois resumir |
| Roteamento | Um classifica e o código encaminha | Triagem de mensagens |
| Paralelo | Vários trabalham ao mesmo tempo | Analisar cinco documentos |
| Orquestrador e executores | Um divide a tarefa, e outros executam | Pesquisa em várias fontes |
| Avaliador e revisor | Um escreve, outro critica, e repete até um limite | Texto com critérios claros |

## Quem decide o quê

A decisão de projeto mais importante é separar o que o modelo decide do que o código decide.

| Decisão | Responsável | Motivo |
|---|---|---|
| O que esta mensagem quer dizer? | Modelo | A linguagem varia demais para regras fixas |
| Esta resposta foi um "sim"? | Modelo, com opções fechadas | "Sim, mas só mês que vem" não é um sim simples |
| Qual é a próxima etapa permitida? | Código | Precisa ser previsível e testável |
| Quem vem primeiro na lista? | Código, com uma [fórmula](ranking-com-rodizio.md) | Precisa ser explicável e justo |
| O prazo venceu? | Código | É aritmética |
| Este usuário pode fazer isso? | Código | É permissão |
| E se nada disso resolver? | Pessoa | Evita deixar o usuário preso |

Faça essa tabela **antes** de programar. Ela é o melhor documento para discutir o sistema com o cliente.

## Organizar o fluxo com uma máquina de estados

**O estado manda:** "sim" não significa nada sem saber qual pergunta foi feita. Guarde a etapa e rejeite passagens não previstas.

```mermaid
stateDiagram-v2
    [*] --> livre
    livre --> esclarecendo: intenção de compra
    esclarecendo --> esclarecendo: falta informação
    esclarecendo --> confirmando: pedido completo
    confirmando --> buscando: aceite
    confirmando --> esclarecendo: aceite com condição
    confirmando --> livre: recusa
    buscando --> livre: concluído
    livre --> atendente
    esclarecendo --> atendente
    confirmando --> atendente
    buscando --> atendente
    atendente --> livre: atendente encerra
```

Declare etapas e passagens em **um único lugar**:

```python title="fluxo.py"
import logging
from dataclasses import dataclass, field
from enum import Enum


class Etapa(str, Enum):
    LIVRE = "livre"
    ESCLARECENDO = "esclarecendo"
    CONFIRMANDO = "confirmando"
    BUSCANDO = "buscando"
    ATENDENTE = "atendente"


E = Etapa
PASSAGENS = {
    E.LIVRE: {E.ESCLARECENDO, E.ATENDENTE},
    E.ESCLARECENDO: {E.ESCLARECENDO, E.CONFIRMANDO, E.LIVRE, E.ATENDENTE},
    E.CONFIRMANDO: {E.BUSCANDO, E.ESCLARECENDO, E.LIVRE, E.ATENDENTE},
    E.BUSCANDO: {E.LIVRE, E.ATENDENTE},
    E.ATENDENTE: {E.LIVRE},
}


class PassagemInvalida(Exception):
    """Erro de programação: registrar e corrigir, nunca esconder."""


@dataclass
class Sessao:
    etapa: Etapa = E.LIVRE
    pedido: dict = field(default_factory=dict)
    confirmado: bool = False
    perguntas: int = 0
    indefinidas: int = 0
    trajetoria: list[str] = field(default_factory=list)

    def ir_para(self, nova: Etapa) -> None:
        if nova not in PASSAGENS[self.etapa]:
            raise PassagemInvalida(f"{self.etapa.value} -> {nova.value}")
        self.trajetoria.append(f"{self.etapa.value}->{nova.value}")
        self.etapa = nova
        if nova is E.LIVRE:  # nada de um pedido antigo sobra para o próximo
            self.pedido, self.confirmado, self.perguntas, self.indefinidas = {}, False, 0, 0


MAX_PERGUNTAS = 3
MAX_INDEFINIDAS = 2


class Orquestrador:
    def __init__(self, agentes, gravar_pedido):
        self.agentes = agentes
        self.gravar_pedido = gravar_pedido

    def responder(self, sessao: Sessao, mensagem: str) -> str:
        if sessao.etapa is E.ATENDENTE:
            return ""  # quem responde agora é uma pessoa
        try:
            return getattr(self, f"_{sessao.etapa.value}")(sessao, mensagem)
        except (TimeoutError, ConnectionError):
            return "Estou com instabilidade. Guardei o que você disse; tente de novo em um minuto."
        except PassagemInvalida:
            logging.exception("passagem inválida")
            return self._transferir(sessao, "Tive um problema aqui.")

    def _transferir(self, sessao: Sessao, motivo: str) -> str:
        sessao.ir_para(E.ATENDENTE)
        return f"{motivo} Vou chamar uma pessoa da equipe e passar o que já conversamos."

    def _livre(self, sessao: Sessao, mensagem: str) -> str:
        intencao = self.agentes.triagem(mensagem)
        if intencao == "humano":
            return self._transferir(sessao, "Claro.")
        if intencao != "compra":
            return "Posso ajudar a encontrar um material. O que você procura?"
        sessao.ir_para(E.ESCLARECENDO)
        return self._esclarecendo(sessao, mensagem)

    def _esclarecendo(self, sessao: Sessao, mensagem: str) -> str:
        sessao.pedido.update(self.agentes.extrair(mensagem, sessao.pedido))
        faltando = [c for c in ("produto", "quantidade") if not sessao.pedido.get(c)]
        if not faltando:
            sessao.ir_para(E.CONFIRMANDO)
            return f"Confirma: {sessao.pedido['quantidade']} de {sessao.pedido['produto']}?"
        sessao.perguntas += 1
        if sessao.perguntas > MAX_PERGUNTAS:
            return self._transferir(sessao, "Não consegui entender o pedido.")
        return f"Qual é a {faltando[0]}?" if faltando[0] == "quantidade" else "Qual é o produto?"

    def _confirmando(self, sessao: Sessao, mensagem: str) -> str:
        resposta = self.agentes.confirmacao(mensagem)
        if resposta == "aceite":
            sessao.confirmado = True
            return self._buscando(sessao, mensagem)
        if resposta == "recusa":
            sessao.ir_para(E.LIVRE)
            return "Sem problemas, cancelei. Se precisar de outra coisa, é só dizer."
        if resposta == "condicao":
            sessao.ir_para(E.ESCLARECENDO)
            return self._esclarecendo(sessao, mensagem)
        sessao.indefinidas += 1
        if sessao.indefinidas >= MAX_INDEFINIDAS:
            return self._transferir(sessao, "Quero ter certeza de que entendi.")
        return "Posso registrar o pedido? Responda sim ou não."

    def _buscando(self, sessao: Sessao, mensagem: str) -> str:
        if not sessao.confirmado:  # a regra mora aqui, e não no prompt
            raise PassagemInvalida("gravar sem confirmação")
        if sessao.etapa is not E.BUSCANDO:
            sessao.ir_para(E.BUSCANDO)
        self.gravar_pedido(dict(sessao.pedido))
        sessao.ir_para(E.LIVRE)
        return "Pedido registrado! Aviso assim que tiver respostas."
```

### Testar o fluxo antes dos prompts

Escreva o orquestrador primeiro com **agentes falsos**, que devolvem respostas fixas. Se o fluxo funcionar com eles, os problemas que
sobrarem são de prompt.

```python title="test_fluxo.py"
import pytest

from fluxo import E, Orquestrador, PassagemInvalida, Sessao


class AgentesFalsos:
    def __init__(self, triagem="compra", extrair=(), confirmacao=()):
        self._triagem, self._extrair, self._confirmacao = triagem, list(extrair), list(confirmacao)

    def triagem(self, mensagem):
        if isinstance(self._triagem, Exception):
            raise self._triagem
        return self._triagem

    def extrair(self, mensagem, atual):
        return self._extrair.pop(0) if self._extrair else {}

    def confirmacao(self, mensagem):
        return self._confirmacao.pop(0)


COMPLETO = {"produto": "cimento", "quantidade": "20 sacos"}


def conversar(agentes, mensagens):
    sessao, gravados = Sessao(), []
    orquestrador = Orquestrador(agentes, gravados.append)
    respostas = [orquestrador.responder(sessao, m) for m in mensagens]
    return sessao, gravados, respostas


def test_compra_completa_faz_uma_pergunta_por_vez():
    agentes = AgentesFalsos(extrair=[{"produto": "cimento"}, {"quantidade": "20 sacos"}], confirmacao=["aceite"])
    sessao, gravados, respostas = conversar(agentes, ["quero cimento", "20 sacos", "sim"])

    assert respostas[0] == "Qual é a quantidade?"
    assert gravados == [COMPLETO]
    assert sessao.etapa is E.LIVRE


def test_aceite_com_condicao_confirma_de_novo():
    agentes = AgentesFalsos(extrair=[COMPLETO, {"quantidade": "10 sacos"}], confirmacao=["condicao", "aceite"])
    _, gravados, respostas = conversar(agentes, ["20 de cimento", "pode ser, mas só 10", "isso"])

    assert "10 sacos" in respostas[1]
    assert gravados == [{"produto": "cimento", "quantidade": "10 sacos"}]


def test_recusa_nao_grava_e_limpa_o_pedido():
    sessao, gravados, _ = conversar(AgentesFalsos(extrair=[COMPLETO], confirmacao=["recusa"]), ["x", "não"])

    assert gravados == [] and sessao.pedido == {}


def test_resposta_indefinida_tem_limite():
    agentes = AgentesFalsos(extrair=[COMPLETO], confirmacao=["indefinida", "indefinida"])
    sessao, gravados, _ = conversar(agentes, ["x", "hm", "sei lá"])

    assert gravados == [] and sessao.etapa is E.ATENDENTE


def test_esclarecimento_tem_limite():
    sessao, _, _ = conversar(AgentesFalsos(), ["quero algo"] * 4)

    assert sessao.etapa is E.ATENDENTE


def test_falha_do_servico_nao_perde_a_conversa():
    sessao, _, respostas = conversar(AgentesFalsos(triagem=TimeoutError()), ["oi"])

    assert "instabilidade" in respostas[0] and sessao.etapa is E.LIVRE


def test_passagem_nao_prevista_e_erro():
    with pytest.raises(PassagemInvalida):
        Sessao().ir_para(E.BUSCANDO)
```

- **Um agente, uma tarefa, um formato de saída.** Assim cada um pode ser medido e trocado sozinho.
- **Registre a trajetória:** etapa, agente chamado, resultado e tokens.
- **Limite tudo que repete:** perguntas, tentativas, respostas indefinidas. Sem limite, o usuário confuso fica preso.
- **Ao voltar para o início, limpe o pedido.** Dado antigo que sobra na sessão é um dos erros mais comuns.

## Esclarecer um pedido sem virar interrogatório

- **Uma pergunta por vez,** e nunca sobre o que já foi respondido. Passe ao modelo o que já se sabe.
- **Defina o que é obrigatório.** Faltou o obrigatório, pergunte. Faltou o opcional, siga em frente.
- **Aproveite respostas fora de ordem.** "20 sacos, entrega sábado" responde duas perguntas.
- **Mostre um resumo no fim** e peça a confirmação. É a última chance barata de corrigir um erro.
- **Deixe sair:** em qualquer ponto, a pessoa pode desistir, mudar de assunto ou pedir um atendente.

## Dar ferramentas ao modelo

O modelo não executa nada. Ele **pede** para executar uma função, o seu código decide, executa e devolve o resultado.

```mermaid
sequenceDiagram
    participant C as Seu código
    participant M as Modelo
    participant F as Ferramenta
    C->>M: Mensagem + lista de ferramentas
    M-->>C: Quero chamar buscar(produto="cimento")
    C->>C: Existe? Argumentos válidos? Permitido?
    C->>F: Executa
    F-->>C: Resultado
    C->>M: Resultado
    M-->>C: Resposta final
```

```python title="ferramentas.py"
import json

from pydantic import BaseModel, Field, ValidationError


class Buscar(BaseModel):
    produto: str = Field(min_length=2)
    limite: int = Field(3, ge=1, le=5)


class Excluir(BaseModel):
    item_id: int


FERRAMENTAS = {
    # nome: (esquema, função, exige confirmação)
    "buscar": (Buscar, lambda a, usuario: [f"{a.produto} da Loja {i}" for i in range(1, a.limite + 1)], False),
    "excluir": (Excluir, lambda a, usuario: f"item {a.item_id} de {usuario} excluído", True),
}


def executar(nome: str, argumentos: str, *, usuario: str, confirmado: bool = False) -> str:
    """O modelo propõe, o código autoriza. Erros voltam como texto para o modelo corrigir."""
    if nome not in FERRAMENTAS:
        return f"erro: a ferramenta {nome} não existe"
    esquema, funcao, exige_confirmacao = FERRAMENTAS[nome]
    try:
        dados = esquema.model_validate_json(argumentos)
    except ValidationError as erro:
        return f"erro: argumentos inválidos em {[e['loc'][0] if e['loc'] else 'json' for e in erro.errors()]}"
    if exige_confirmacao and not confirmado:
        return "erro: esta ação exige a confirmação do usuário"
    return json.dumps(funcao(dados, usuario), ensure_ascii=False)


print(executar("buscar", '{"produto": "cimento", "limite": 2}', usuario="ana"))
print(executar("buscar", '{"produto": "cimento", "limite": 500}', usuario="ana"))
print(executar("excluir", '{"item_id": 7}', usuario="ana"))
```

- **O usuário vem da sessão, nunca do modelo.** Se `usuario` fosse um argumento da ferramenta, alguém poderia pedir "exclua o item da Ana".
- **Operações e campos permitidos ficam em uma lista.** O que não está nela não existe, por mais convincente que seja o pedido.
- **Poucas ferramentas, bem descritas.** Com muitas parecidas, o modelo escolhe errado.
- **Limite o número de voltas.** Um agente sem limite pode repetir a mesma chamada e gastar sem parar.
- **Erro também é resultado.** Devolva uma mensagem que ajude o modelo a corrigir o argumento.

## Onde colocar a confirmação humana

**Confirme antes do que não tem volta:** enviar, excluir, gastar. Confirmar tudo cansa, e a pessoa passa a aprovar sem ler.

- Garanta a regra no **código**, não no prompt: sem o aceite, a ação não executa.
- **"Sim" e "não" são pouco.** Trate quatro respostas:

| Resposta | Exemplo | O que fazer |
|---|---|---|
| Aceite | "isso", "pode mandar", 👍 | Executar |
| Recusa | "não", "deixa pra lá" | Encerrar e limpar |
| Aceite com condição | "pode ser, mas só 10" | **Nunca** tratar como aceite simples: ajustar e confirmar de novo |
| Indefinida | "quanto custa?", "hm" | Responder ou perguntar de novo, com limite |

Na dúvida entre aceite e qualquer outra, **o seguro é não executar**. Dê ao modelo a pergunta que foi feita junto com a resposta: "sim" para
"quer cancelar?" é o oposto de "sim" para "posso registrar?".

### Quando a aprovação protege de verdade

| Protege | Vira clique automático |
|---|---|
| A ação é cara ou irreversível | Aparece o tempo todo |
| A pessoa vê **o que** vai acontecer, com os dados | Mostra só "Confirmar?" |
| Dá para editar, e não só aprovar | Quase sempre é aprovada |
| Há tempo e motivo para discordar | Atrasa, e ninguém lê |

Aprove por **risco**: peça confirmação no que é grave e confira por amostragem o resto. Acompanhe a taxa de recusa. Se ninguém nunca recusa,
ou o sistema é perfeito, ou ninguém está lendo.

## Transferir para uma pessoa (transbordo)

| Quando | Exemplo |
|---|---|
| O usuário pede | "quero falar com alguém" |
| O limite foi atingido | Três perguntas sem entender |
| O assunto exige | Reclamação grave, questão jurídica, urgência |
| Houve um erro sem solução automática | Passagem inválida |

- Entregue ao atendente um **resumo do problema**, para que o cliente não precise repetir tudo: o que ele quer, o que já foi feito e onde parou.
- **O assistente fica em silêncio** enquanto a pessoa atende. Dois respondendo ao mesmo tempo é pior que nenhum.
- **Defina como volta.** Quem encerra? O que acontece se o atendente esquecer?
- **Diga a verdade sobre a espera.** Fora do horário, avise quando alguém vai responder.
- **Não transfira tudo que falha.** Uma instabilidade de segundos pede nova tentativa, não uma pessoa.

## Como reagir a cada tipo de erro

| Tipo de erro | Exemplo | Reação típica |
|---|---|---|
| Do usuário | Mensagem ambígua | Perguntar de novo, com limite de tentativas |
| Do modelo | JSON inválido, categoria inexistente | Valor seguro ou nova tentativa |
| De infraestrutura | Tempo esgotado, serviço fora do ar | Nova tentativa; depois, avisar com honestidade |
| De programação | Passagem de etapa não permitida | Registrar, não esconder e corrigir |

Nenhum deles deve deixar o cliente sem resposta. E um único `except Exception` que trata os quatro do mesmo jeito esconde defeitos de
programação atrás de um "tente novamente".

## Preciso de um framework?

| Situação | Sugestão |
|---|---|
| Fluxo com etapas conhecidas | Código próprio, como o deste guia |
| Muitas pausas longas, com retomada e ramificação | Um framework com estado persistente, como o LangGraph, pode valer |
| Time começando | Faça uma versão sem framework antes. Você vai entender o que ele esconde |

## Cuidados

- **"Queremos um agente" é um pedido, não um requisito.** Veja [Como escolher a solução](escolher-a-solucao.md).
- **Cada agente a mais é uma chamada a mais:** custo, espera e chance de erro.
- **Não use um modelo para decidir a ordem das etapas** se a ordem já é conhecida.
- **Permissão não é prompt.** "Você não pode excluir" é um pedido educado; não oferecer a ferramenta é uma regra.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) | Artigo | en | "When (and when not) to use agents", "Routing" e "Orchestrator-workers". |
| [Agents Course, unidade 1](https://huggingface.co/learn/agents-course/unit1/introduction) | Curso prático | en | "What is an Agent?" e "What are Tools?". |
| [Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/) | Documentação oficial | en | O ciclo pedido, execução e resposta de uma ferramenta. |
| [Interrupts no LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts) | Documentação oficial | en | "Approve or reject" e "Review and edit state", como padrões. |
| [ReAct](https://arxiv.org/abs/2210.03629) | Artigo científico | en | Alternar raciocínio e ação, a base de muitos agentes. |
| [Padrão State](https://refactoring.guru/pt-br/design-patterns/state) | Referência | pt | Outra forma de organizar uma máquina de estados. |

Para buscar mais: *human-in-the-loop*, *automation bias*, *approval fatigue*.

## Veja também

- [Arquitetura de um assistente com agentes](arquitetura-de-assistentes.md): o sistema completo em volta do fluxo.
- [Engenharia de contexto, skills e agentes](../../tools/agentes-skills-llm.md): a diferença entre persona e agente.
- [Chatbots: Pi Importadora](../../poc/piimportadora/index.md): máquina de estados com agentes de IA em um chatbot de vendas.
