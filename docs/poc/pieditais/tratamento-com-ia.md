# Tratamento com IA

Etapa central do Pi-Editais: uma LLM lê o texto do edital e devolve um JSON com 34 campos, e o Pydantic valida esse JSON antes de ele chegar ao formulário de revisão.

---

## 1. Introdução

```mermaid
flowchart TD
    T["Texto do edital"] --> U["user_prompt.txt<br/>esquema comentado + texto"]
    S["system_prompt.txt<br/>papel + regras de domínio"] --> L
    U --> L["LLM<br/>json_object, temperatura 0,1"]
    L --> J["JSON"]
    J --> V{"GovNoticeSummary<br/>.model_validate_json"}
    V -->|"válido"| F["Formulário de revisão"]
    V -->|"inválido"| E["Erro listado<br/>com o nome do arquivo"]
```

Três arquivos dividem o trabalho:

| Arquivo | Papel |
|---|---|
| `schemas.py` | O **contrato**: quais campos existem, quais são obrigatórios, e uma validação extra |
| `prompts/system_prompt.txt` | **Como** extrair: papel do modelo e regras de domínio (copiar literal, formatar índices, converter termos) |
| `prompts/user_prompt.txt` | **O que** extrair: o esquema JSON com uma instrução em cada campo, seguido do texto do edital |
| `ai/agents.py` | Monta os prompts, chama a API e valida |

Uma chamada por edital. O edital inteiro vai no prompt (veja os limites em [Extração de texto](extracao-de-pdf.md#6-problemas-comuns)).

## 2. Pré-requisitos

- `openai`, `pydantic` e `python-dotenv`.
- Chave da API no `.env`.
- Leitura recomendada: [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md) e [Extração e pipelines](../../aprofundamento/ia/extracao-e-pipelines.md#definir-o-esquema).

## 3. Configuração

### O esquema

O resumo é um modelo Pydantic com 8 blocos, na mesma ordem das seções do PDF final:

```mermaid
flowchart LR
    R["GovNoticeSummary"] --> H["header<br/>número, tipo, órgão"]
    R --> O["object_description"]
    R --> D["dates_and_criteria<br/>publicação, julgamento, desempate"]
    R --> P["prices_and_deadlines<br/>preço, patrimônio, valor estimado,<br/>regime, prazo, garantia..."]
    R --> E["event_deadlines<br/>entrega, abertura, visita técnica"]
    R --> C["contract_details<br/>dotação, consórcio, caução, índices"]
    R --> A["certificates<br/>atestados gerais, profissional, empresa"]
    R --> K["contact_info<br/>sites, e-mail, telefone, responsável"]
```

```python
from typing import Optional
from pydantic import BaseModel, Field, field_validator

class NoticeHeader(BaseModel):
    notice_number: str = Field(..., description="Número do edital, ex: 001/2026")
    notice_type: str = Field(..., description="Tipo do edital, ex: CP, TP, PE")
    bidding_organ: str = Field(..., description="Órgão que está licitando")

class EventDeadlines(BaseModel):
    proposal_delivery_date: Optional[str] = Field(None, description="Data e horário limite para entrega")
    opening_date: Optional[str] = Field(None, description="Data e horário da abertura das propostas")
    technical_visit: Optional[str] = Field(None, description="Obrigatória, Facultativa ou null")
    # visit_day, visit_time, visit_phone ...

class GovNoticeSummary(BaseModel):
    header: NoticeHeader
    object_description: str = Field(..., description="Texto completo do objeto da contratação")
    dates_and_criteria: DatesAndCriteria
    prices_and_deadlines: PricesAndDeadlines
    event_deadlines: EventDeadlines
    contract_details: ContractDetails
    certificates: Certificates
    contact_info: ContactInfo

    @field_validator("object_description")
    def validate_object_not_empty(cls, value):
        if not value or len(value.strip()) < 10:
            raise ValueError("O campo 'object_description' deve conter uma descrição significativa.")
        return value
```

Escolhas do esquema:

- **Só 4 campos obrigatórios** (número, tipo, órgão e objeto). Sem eles o resumo não faz sentido. Todo o resto é `Optional`, porque editais variam muito e um campo ausente não pode derrubar a extração inteira.
- **Tudo é `str`**, inclusive valores e datas. O resumo é para leitura humana, e manter o texto como no edital (`"R$ 3.016.040,00 - Consórcio R$ 3.920.852,89"`) preserva nuances que um `Decimal` perderia. O custo é não poder filtrar ou ordenar por esses campos sem converter.
- **O validador de `object_description`** é a rede de segurança contra o caso mais comum de falha: o modelo não achou o edital no texto (PDF escaneado, texto vazio) e devolveu um objeto vazio.

## 4. Utilização

### 4.1 O prompt de sistema

```text
Você é um assistente jurídico especializado em auditoria e extração de dados de editais
de licitação governamentais brasileiros.
Sua única função é ler o texto bruto gerado por OCR de um edital e preencher um objeto
JSON estrito com as informações solicitadas.

REGRAS CRÍTICAS DE EXTRAÇÃO:
1. LITERALIDADE NOS ATESTADOS: Para os campos de "atestado_profissional" e
   "atestado_empresa", VOCÊ NÃO DEVE RESUMIR. Copie na íntegra o texto das cláusulas do
   edital que tratam da Qualificação Técnica (ex: "9.6.3. CAPACIDADE TÉCNICO-PROFISSIONAL...").
2. ÍNDICES FINANCEIROS: O edital pode citar Liquidez Geral (LG), Solvência Geral (SG) e
   Liquidez Corrente (LC). Formate-os no padrão estrito: "ILC>= X,XX - ILG>= X,XX - ISG>= X,XX".
3. CONVERSÃO DE TERMOS:
   - Se o edital citar "Garantia de Execução", insira esse valor no campo "caucao_contrato".
   - Se o edital informar que é permitida a participação de empresas em consórcio, no campo
     "consorcio" escreva apenas "SIM".
4. VALORES VAZIOS: Se um dado (ex: data base, visita técnica) não constar no edital,
   retorne `null`. Se o capital social não for exigido, retorne "Não exige".
5. FORMATO DE SAÍDA: Retorne APENAS o JSON válido. Nenhuma explicação adicional.
```

O que cada regra resolve:

| Regra | Problema que evita |
|---|---|
| 1. Literalidade nos atestados | Atestados são exigências jurídicas. Um resumo feito pelo modelo pode omitir um quantitativo mínimo e levar a uma proposta inabilitada. Copiar na íntegra deixa a interpretação com a pessoa. |
| 2. Formato dos índices | Cada edital escreve os índices de um jeito ("Liquidez Corrente igual ou superior a 1,0"). Um formato fixo permite comparar editais lado a lado. |
| 3. Conversão de termos | Editais usam sinônimos para o mesmo conceito. A regra traduz o vocabulário do documento para o vocabulário do resumo. |
| 4. Valores vazios | Sem essa regra, o modelo tende a **preencher com algo plausível**. `null` explícito torna a ausência visível. |
| 5. Só JSON | Texto antes ou depois do JSON quebraria a validação. |

### 4.2 O prompt do usuário

O prompt do usuário traz o **esquema comentado**: o JSON completo em que o valor de cada chave é uma instrução, e depois o texto do edital.

```text
Abaixo está o texto extraído de um edital governamental.

Extraia os dados deste texto para preencher o seguinte esquema JSON. Siga as instruções
descritas nos valores de cada chave para formatar a saída corretamente.

[ESQUEMA JSON ESPERADO]
{
  "header": {
    "notice_number": "Extrair apenas o número e o ano (ex: 001/2026).",
    "notice_type": "Sigla da modalidade (ex: CP para Concorrência Pública, PE para Pregão
                    Eletrônico, CE para Concorrência Eletrônica).",
    "bidding_organ": "Nome principal do órgão emissor."
  },
  "object_description": "Texto completo e literal descrevendo o objeto da contratação.",
  "prices_and_deadlines": {
    "net_worth_required": "Exigência de patrimônio líquido. Se não houver, escrever 'Não exige'.",
    "estimated_value": "Valor estimado total com a formatação de moeda (ex: R$ 18.350.000,00).",
    ...
  },
  "event_deadlines": {
    "technical_visit": "Indicar se é 'Obrigatória', 'Facultativa' ou null.",
    ...
  },
  "certificates": {
    "professional_certificate": "COPIAR NA ÍNTEGRA as cláusulas de Capacidade
                                 Técnico-Profissional e registros no CREA/CAU.",
    "company_certificate": "COPIAR NA ÍNTEGRA as cláusulas de Capacidade
                            Técnico-Operacional da empresa."
  },
  ...
}

[TEXTO DO EDITAL EXTRAÍDO]
{{ texto_markdown_do_pdf_aqui }}
```

Por que esse formato funciona:

- **O exemplo de saída e a instrução ficam no mesmo lugar.** O modelo vê a estrutura exata e, em cada campo, como preenchê-lo.
- **Exemplos no formato desejado** (`"R$ 18.350.000,00"`, `"22/10/2026 às 12:00 Horas"`) padronizam a escrita melhor do que descrições como "valor em reais".
- **Valores fechados** onde dá (`'Obrigatória'`, `'Facultativa'` ou `null`; `'SIM'` ou `'NÃO'`) casam com as opções do formulário de revisão.
- **Instruções primeiro, documento no fim**, separados por marcadores entre colchetes. O modelo não confunde o que é ordem com o que é conteúdo do edital.

### 4.3 A chamada e a validação

```python
def extract_notice_data(texto: str) -> GovNoticeSummary:
    system_prompt = (PROMPTS / "system_prompt.txt").read_text(encoding="utf-8")
    user_prompt = (PROMPTS / "user_prompt.txt").read_text(encoding="utf-8")
    user_prompt = user_prompt.replace("{{ texto_markdown_do_pdf_aqui }}", texto)

    response = client.chat.completions.create(
        model="deepseek-chat",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
    )
    return GovNoticeSummary.model_validate_json(response.choices[0].message.content)
```

- Os prompts ficam em `.txt` e são lidos a cada chamada. Dá para ajustar o texto sem reiniciar o servidor.
- `json_object` garante JSON sintaticamente válido. O `model_validate_json` garante a **estrutura**: blocos presentes, campos obrigatórios preenchidos e validador do objeto aprovado.
- Se a validação falha, a exceção sobe até a rota, que registra `"<arquivo>: <erro>"` e segue para o próximo PDF. Um edital ruim não derruba o lote.
- `temperature=0.1` é quase determinístico. Para extração, `0` é o mais comum.

## 5. Exemplos

### Esquema gerado a partir do Pydantic

Hoje o esquema existe duas vezes: em `schemas.py` e escrito à mão em `user_prompt.txt`. Gerar um a partir do outro elimina a divergência:

```python
import json
from pydantic import BaseModel

def esquema_para_prompt(modelo) -> str:
    """Monta o JSON comentado do prompt a partir das descriptions do Pydantic."""
    def montar(m):
        saida = {}
        for nome, campo in m.model_fields.items():
            tipo = campo.annotation
            if isinstance(tipo, type) and issubclass(tipo, BaseModel):
                saida[nome] = montar(tipo)
            else:
                saida[nome] = campo.description or ""
        return saida
    return json.dumps(montar(modelo), ensure_ascii=False, indent=2)

user_prompt = template.replace("{{ esquema }}", esquema_para_prompt(GovNoticeSummary))
```

Assim a instrução de cada campo fica na `description` do Pydantic, e o prompt sempre corresponde ao modelo que valida a resposta.

### Saída estruturada nativa

Provedores com *structured outputs* aceitam o JSON Schema e **garantem** a estrutura, não só JSON válido:

```python
response = client.chat.completions.create(
    model=MODELO,
    messages=[...],
    response_format={
        "type": "json_schema",
        "json_schema": {"name": "resumo_edital", "schema": GovNoticeSummary.model_json_schema()},
    },
)
```

Confira se o provedor escolhido suporta esse modo antes de usá-lo.

### Nova tentativa com o erro

Quando a validação falha, devolver o erro ao modelo costuma resolver em uma segunda chamada:

```python
from pydantic import ValidationError

for tentativa in range(2):
    resposta = chamar_llm(mensagens)
    try:
        return GovNoticeSummary.model_validate_json(resposta)
    except ValidationError as erro:
        mensagens += [
            {"role": "assistant", "content": resposta},
            {"role": "user", "content": f"O JSON não passou na validação: {erro}. Corrija e devolva só o JSON."},
        ]
raise ValueError("Extração inválida após 2 tentativas")
```

## 6. Problemas comuns

1. **Erro de validação em `object_description`.** O texto chegou vazio ou quase vazio. Quase sempre é um PDF escaneado. Veja [Extração de texto](extracao-de-pdf.md#6-problemas-comuns).
2. **JSON cortado no meio.** Os campos de atestado pedem cópia integral das cláusulas, e a resposta pode passar do limite de tokens de saída do modelo. Aumente `max_tokens` até o máximo do modelo ou extraia os atestados em uma chamada separada.
3. **Campo inventado.** O modelo preencheu algo que não está no edital. Reforce a regra de `null` e, no formulário, destaque campos que precisam de conferência. A revisão humana existe por isso.
4. **Formato diferente do pedido** (`"Pregão Eletrônico"` em vez de `"PE"`). Mais exemplos no prompt ajudam. A defesa real é validar no Pydantic com `Literal["CP", "CE", "PE", "TP"]` e pedir correção.
5. **Vários PDFs demoram muito.** As chamadas são sequenciais e o cliente é síncrono. Use `AsyncOpenAI` com `asyncio.gather` (respeitando o limite de requisições do provedor) para processar os editais em paralelo.

## 7. Lições e melhorias

### O prompt de sistema e o esquema falam línguas diferentes

As regras do prompt de sistema citam chaves que **não existem** no esquema:

| No prompt de sistema | No esquema |
|---|---|
| `atestado_profissional` | `certificates.professional_certificate` |
| `atestado_empresa` | `certificates.company_certificate` |
| `caucao_contrato` | `contract_details.contract_deposit` |
| `consorcio` | `contract_details.consortium_allowed` |

O modelo costuma acertar a correspondência pelo sentido, mas é uma fonte de erro desnecessária. Ou se usam os nomes do esquema nas regras, ou o esquema passa a ter nomes em português.

### Medir antes de mudar

Monte um conjunto de 10 a 20 editais com o resumo correto feito à mão. A cada mudança de prompt, modelo ou extração de texto, rode o conjunto e compare campo a campo. Veja [Avaliação de sistemas com LLM](../../aprofundamento/ia/avaliacao-de-sistemas-com-llm.md) e [Suíte de testes com pytest](../../aprofundamento/ia/suite-de-testes-llm.md).

### Rastrear custo

Diferente do [Pi-Delivery](../pidelivery/tratamento-com-ia.md#5-robustez), o Pi-Editais não registra tokens. Como cada edital pode ter dezenas de milhares de tokens, vale guardar `response.usage` por arquivo desde o início.

## 8. Referências

- [Pydantic: Models](https://docs.pydantic.dev/latest/concepts/models/)
- [Pydantic: JSON Schema](https://docs.pydantic.dev/latest/concepts/json_schema/)
- [DeepSeek API: JSON Output](https://api-docs.deepseek.com/guides/json_mode)
- [Extração de dados e pipelines com LLM](../../aprofundamento/ia/extracao-e-pipelines.md)
- [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md#saida-estruturada-do-texto-para-o-codigo)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
