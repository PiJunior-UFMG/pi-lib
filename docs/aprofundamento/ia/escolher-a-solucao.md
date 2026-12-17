# Como escolher a solução

Como decidir se um projeto precisa de IA e, se precisar, de quanta.

## O que é

O cliente descreve uma dor e, muitas vezes, uma solução que ouviu falar: "queremos um agente". O trabalho começa como uma consulta médica:
ouvir o sintoma, perguntar, examinar e só então receitar.

**Separe o pedido da necessidade.** "Um agente" é um pedido; "responder no mesmo dia" é uma necessidade. O nome que o cliente dá à
solução não é um requisito.

## Quando usar

Antes de orçar, antes de escrever código e sempre que alguém disser "dá para colocar IA nisso?". Vale também para **recusar** ou
simplificar um projeto.

## Comece pelo degrau mais baixo

Cada degrau resolve mais casos e traz mais custo, mais variação e mais manutenção. Suba só quando o anterior não der conta.

| Degrau | Use quando | Exemplo |
|---|---|---|
| 1. Código comum | A regra cabe em um "se... então" | Somar vendas de planilhas iguais |
| 2. [Uma chamada ao modelo](fundamentos-de-llm.md) | A entrada é texto livre e a tarefa é uma só | Classificar uma mensagem |
| 3. [Pipeline](extracao-e-pipelines.md) | Há várias etapas, sempre na mesma ordem | Ler documentos e gerar um relatório |
| 4. [RAG](rag.md) | A resposta está em uma base grande ou que muda | Tirar dúvidas sobre um catálogo |
| 5. [Fluxo com agentes](agentes.md) | O caminho depende da conversa, com etapas conhecidas | Conduzir uma compra por mensagem |
| 6. [Agente autônomo](agentes.md) | Não dá para prever os passos, e errar no meio é aceitável | Pesquisa aberta na internet |

Os degraus se combinam. Um mesmo projeto pode ter um pipeline que prepara a base e um fluxo que conversa com o usuário.
[Operação](operacao-de-automacoes.md) e [avaliação](avaliacao-de-sistemas-com-llm.md) valem para todos.

```mermaid
flowchart TD
    A[O que entra e o que sai?] --> B{Uma pessoa atenta, com regras<br/>por escrito, acertaria sempre?}
    B -->|sim| C[Código comum]
    B -->|não| D{Os passos são<br/>sempre os mesmos?}
    D -->|sim| E{Precisa de uma base<br/>grande ou que muda?}
    E -->|não| F[Chamada única<br/>ou pipeline]
    E -->|sim| G[RAG]
    D -->|não| H{Dá para listar<br/>as etapas possíveis?}
    H -->|sim| I[Fluxo com agentes]
    H -->|não| J[Agente autônomo]
```

### O que muda a cada degrau

| | Código | Uma chamada | Pipeline | RAG | Fluxo com agentes | Autônomo |
|---|---|---|---|---|---|---|
| **Previsível** | Total | Alta | Alta | Média | Média | Baixa |
| **Custo por uso** | Quase zero | Baixo | Baixo | Médio | Médio a alto | Alto e variável |
| **Como testar** | `assert` | Casos rotulados | Gabarito | Busca e resposta | Trajetória | Resultado final |
| **Pior erro comum** | Caso não previsto | Categoria errada | Dado inventado | Trecho errado | Ação sem confirmação | Gasto ou ação inesperada |

## Perguntas para a primeira conversa com o cliente

| Tema | Pergunta | O que a resposta muda |
|---|---|---|
| Entrada | Você pode me mostrar dez exemplos reais, incluindo os estranhos? | Código ou modelo; necessidade de limpeza ou OCR |
| Saída | Quem usa o resultado, e para decidir o quê? | Formato e nível de precisão |
| Erro | O que acontece se sair errado? Quem percebe? | Necessidade de revisão humana |
| Volume | Quantos por dia? Em picos? | Custo, fila e tempo de resposta |
| Gatilho | O que inicia o trabalho: uma pessoa, um horário, uma mensagem? | Script, agendamento ou serviço sempre ligado |
| Hoje | Como é feito agora, e quanto tempo leva? | Linha de base para provar o ganho |
| Dados | Há dados pessoais ou sigilosos? Podem sair da empresa? | Escolha do provedor, ou modelo local |
| Depois | Quem vai cuidar disso quando o projeto acabar? | Simplicidade da solução e manual |

## Sinais no pedido do cliente

| Se você ouvir | Investigue | Conceito |
|---|---|---|
| "Cada um escreve de um jeito" | Quais campos precisam sair do texto? | [Extração estruturada](extracao-e-pipelines.md) |
| "Está tudo no manual" | O manual cabe no prompt? Muda sempre? | Contexto direto ou [RAG](rag.md) |
| "Não pode inventar" | Dá para mostrar a fonte de cada resposta? | Evidência e abstenção |
| "Ele tem que lembrar de mim" | Lembrar o quê, e por quanto tempo? | [Memória](memoria-em-conversas.md) e privacidade |
| "Que faça sozinho" | Quais ações têm volta e quais não têm? | [Autonomia e confirmação](agentes.md) |
| "Toda segunda de manhã" | E se falhar na segunda? | [Agendamento e retomada](operacao-de-automacoes.md) |
| "Nunca pode errar" | É uma conta? Então precisa ser código | Limites do modelo |
| "Responda tudo" | O que ele **não** pode responder? | Escopo e encaminhamento |
| "Já responda o cliente" | Quem assume se a resposta estiver errada? | [Confirmação humana](agentes.md#onde-colocar-a-confirmacao-humana) |

Desconfie das palavras "tudo", "nunca" e "já".

## Exemplos de diagnóstico

Três pedidos fictícios, do jeito que costumam chegar:

| | Escola de idiomas | Cooperativa de costura | Imobiliária |
|---|---|---|---|
| **Pedido** | "Uma IA que calcule a frequência dos alunos" | "Um robô que leia os pedidos que chegam por e-mail" | "Um agente que converse e agende visitas" |
| **Necessidade** | Fechar a frequência sem erro | Parar de digitar pedidos | Não perder quem escreve à noite |
| **Solução** | Código comum | Extração com revisão humana | Fluxo com etapas; agenda no código |
| **Mais simples** | Fórmula na planilha | Formulário no site | Botões com horários livres |
| **Modelo decide** | Nada | Produto, tamanho e quantidade | O que a pessoa quer |
| **Código decide** | Tudo | Preço e validação | Horário livre e conflito |
| **Pessoa decide** | Casos de abono | Aprova no início | Assume negociação |
| **Pior erro** | Reprovar um aluno | Produzir a peça errada | Duas visitas no mesmo horário |
| **O que mudaria a escolha** | Justificativas em texto livre | Pedidos padronizados | Pouco movimento à noite |

Os pedidos misturam partes fáceis e difíceis. **Entregue separado:** a agenda com botões pode ir ao ar semanas antes da conversa.

## Provar que vale a pena

1. **Meça como é hoje:** quanto tempo leva, quanto uma pessoa erra, quanto custa um erro. É a **linha de base**.
2. **Ataque a maior incerteza primeiro.** Se ninguém sabe se o modelo lê aquele documento, teste isso antes da interface.
3. **Teste em 10 a 20 exemplos reais,** autorizados e sem dados pessoais, inclusive os difíceis.
4. **Compare com a versão mais simples,** e não com nada.

$$
\text{custo mensal} = \text{volume} \cdot \text{chamadas por item} \cdot (t_{\text{entrada}}\,p_{\text{entrada}} + t_{\text{saída}}\,p_{\text{saída}})
$$

Some o que não aparece na fórmula: revisão humana, hospedagem, manutenção e correção de erros.

### Critério de aceite mensurável

| Vago | Mensurável |
|---|---|
| "Acertar os dados" | "Produto e quantidade corretos em 38 de 40 pedidos de teste, sem nenhum dado inventado" |
| "Responder rápido" | "Primeira resposta em até 10 segundos em 95% das mensagens" |
| "Não inventar" | "Toda resposta cita a fonte; sem fonte, encaminha a uma pessoa" |

Escreva também **o que ficou de fora**. Escopo não dito vira expectativa.

## Como dizer que não precisa de IA

- Parta da **necessidade**, não da tecnologia: "o que resolve o seu problema é...".
- Mostre um **teste pequeno** ou uma conta de custo e erro.
- Apresente a opção simples como **primeira etapa**, com o critério que justificaria a próxima.
- Diga com clareza o que cada opção **não** resolve.

## Registrar a decisão

Meia página basta, e poupa a próxima equipe de refazer a discussão:

```markdown
# Extração de pedidos com revisão humana

**Contexto:** 40 e-mails por dia, cada um em um formato. Hoje leva 3 horas.
**Decisão:** modelo extrai os campos; uma pessoa aprova na tela.
**Alternativas:** formulário no site (parte dos clientes não usaria); resposta automática (risco de preço errado).
**Consequências:** custo por e-mail e alguns minutos de revisão por dia.
**Reavaliar se:** menos de 2% dos pedidos forem corrigidos durante um mês.
```

## Antes de propor, confira

- Sei dizer em uma frase o que entra e o que sai.
- Testei o modelo em exemplos reais antes de prometer um resultado.
- Para cada decisão, sei se quem decide é código, modelo ou pessoa.
- Sei qual é o pior erro e como alguém vai percebê-lo.
- Estimei o custo com o volume informado.
- Considerei uma versão mais simples e sei por que ela não basta.

## Cuidados

- **Demonstração não é prova.** Três exemplos que funcionaram foram escolhidos por quem os mostrou.
- **Modelo mais novo não corrige escopo errado.**
- **Manutenção conta.** Se ninguém vai cuidar do sistema depois, a solução mais simples vale ainda mais.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml) | Guia prático | en | "Before Machine Learning": quando não usar. |
| [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents) | Artigo | en | "When (and when not) to use agents". |
| [Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices) | Documentação oficial | en | Como definir o objetivo de uma avaliação. |
| [Architectural Decision Records](https://adr.github.io/) | Referência | en | Como registrar a escolha e o motivo. |

Para buscar mais: *total cost of ownership*, *baseline comparison*, *scoping AI projects*.

## Veja também

- [Fundamentos de LLM](fundamentos-de-llm.md)
- [Arquitetura de um assistente com agentes](arquitetura-de-assistentes.md): o degrau 5 completo.
