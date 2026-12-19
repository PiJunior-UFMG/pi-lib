# Automação de Documentos: Pi-Editais

Projeto conceito de uma aplicação web que recebe PDFs de **editais de licitação**, extrai as informações principais com uma LLM, deixa uma pessoa revisar tudo em um formulário e gera um **resumo padronizado em PDF** com todos os editais do dia.

Esta página dá a visão geral. Cada etapa da esteira tem um guia próprio.

!!! note "Sobre a anonimização"
    O cliente, a identidade visual e os exemplos de órgãos públicos foram substituídos por nomes genéricos. O projeto serve de modelo para qualquer automação do tipo **documento longo → campos estruturados → revisão humana → relatório**.

---

## 1. Introdução

### O problema

Um edital de licitação tem dezenas ou centenas de páginas. Quem acompanha licitações precisa, de cada edital, de 34 informações: número, órgão, objeto, valor estimado, datas de entrega e abertura, exigências de patrimônio líquido e índices financeiros, atestados técnicos, contatos. Hoje alguém lê o documento inteiro e preenche uma ficha à mão.

O Pi-Editais automatiza a leitura e o preenchimento e **mantém uma pessoa no controle** da versão final.

### A esteira

```mermaid
flowchart LR
    A["Upload de<br/>vários PDFs"] --> B["Extração<br/>de texto"]
    B --> C["LLM<br/>texto → JSON"]
    C --> D["Validação<br/>(Pydantic)"]
    D --> E["Formulário<br/>de revisão"]
    E -->|"pessoa corrige<br/>e aprova"| F["Template HTML<br/>por edital"]
    F --> G["PDF único<br/>consolidado"]
```

```mermaid
sequenceDiagram
    participant U as Usuário
    participant W as FastAPI
    participant P as PyMuPDF
    participant L as LLM
    participant R as WeasyPrint

    U->>W: POST /api/extrair (vários PDFs)
    loop Para cada PDF
        W->>P: bytes do PDF
        P-->>W: texto
        W->>L: prompt de sistema + esquema + texto
        L-->>W: JSON
        W->>W: valida com Pydantic
    end
    W-->>U: formulário com um card por edital
    U->>U: revisa e corrige
    U->>W: POST /api/gerar-pdf-consolidado (JSON editado)
    W->>R: um HTML por edital
    R-->>W: páginas unidas
    W-->>U: download do PDF
```

### Decisões de projeto

| Decisão | Motivo |
|---|---|
| **Revisão humana obrigatória** | O resumo vai para decisões com dinheiro e prazo. A IA faz o rascunho, uma pessoa assina. |
| **Esquema Pydantic como contrato** | Uma resposta fora do formato falha na hora, em vez de gerar um PDF errado. |
| **Sem banco de dados** | Os dados vivem só entre o upload e o download. Menos infraestrutura e nada sensível guardado. |
| **HTML → PDF** | O layout do resumo é um template HTML/CSS comum, fácil de ajustar por quem não programa em Python. |
| **Lote no upload e no download** | Quem usa recebe vários editais por dia. Um envio e um arquivo final economizam cliques. |

## 2. Pré-requisitos

- Python 3.12+ e [uv](../../tools/python-uv.md).
- Chave de API de uma LLM compatível com o SDK da OpenAI (o projeto usou DeepSeek).
- Bibliotecas de sistema do WeasyPrint (Pango, Cairo). Veja [Revisão e geração do PDF](revisao-e-geracao.md#2-pre-requisitos).

## 3. Configuração

```text
pi-editais/
├── main.py                      # rotas FastAPI
├── pyproject.toml
├── .env                         # LLM_API_KEY (fora do git)
└── app/
    ├── pdf_handler.py           # PDF → texto e HTML → PDF
    ├── schemas.py               # modelos Pydantic do resumo
    ├── ai/
    │   ├── agents.py            # chamada à LLM + validação
    │   └── prompts/
    │       ├── system_prompt.txt
    │       └── user_prompt.txt
    ├── templates/
    │   ├── upload.html
    │   ├── form_edit.html       # formulário de revisão
    │   └── pdf_template.html    # layout do resumo
    └── static/img/              # logo usado no PDF
```

```bash
uv sync
echo 'LLM_API_KEY=<sua-chave>' > .env
uv run uvicorn main:app --reload
```

Acesse `http://127.0.0.1:8000/`.

## 4. Utilização

1. Na página inicial, selecione um ou mais PDFs e clique em **Extrair Dados**.
2. Espere o processamento (cerca de uma chamada à LLM por edital).
3. Revise cada card. Os campos vêm preenchidos e todos são editáveis. Falhas aparecem em uma caixa vermelha no topo, com o nome do arquivo.
4. Clique em **Aprovar Todos e Baixar PDF Consolidado**.

### Guias

| Guia | Assunto |
|---|---|
| [Extração de texto do PDF](extracao-de-pdf.md) | PyMuPDF, PDFs escaneados, tamanho do documento |
| [Tratamento com IA](tratamento-com-ia.md) | Esquema, prompts, chamada, validação, lições |
| [Revisão e geração do PDF](revisao-e-geracao.md) | Rotas, formulário de revisão, template e WeasyPrint |

## 5. Exemplos

Um trecho do resultado de um edital (dados fictícios):

```json
{
  "header": {
    "notice_number": "012/2026",
    "notice_type": "CE",
    "bidding_organ": "PREFEITURA DE CIDADE EXEMPLO - SECRETARIA DE OBRAS"
  },
  "object_description": "Contratação de empresa para execução de obras de requalificação viária...",
  "prices_and_deadlines": {
    "net_worth_required": "R$ 1.500.000,00",
    "estimated_value": "R$ 15.000.000,00",
    "execution_deadline": "540 dias"
  },
  "event_deadlines": {
    "opening_date": "10/03/2026 às 10:00 Horas",
    "technical_visit": "Facultativa"
  },
  "contract_details": {
    "consortium_allowed": "SIM",
    "financial_indices": "ILC>= 1,00 - ILG>= 1,00 - ISG>= 1,00"
  }
}
```

### Como reutilizar

A esteira não depende de licitação. Para outro tipo de documento (contratos, laudos, notas fiscais, currículos, atas):

1. Reescreva `schemas.py` com os campos do novo documento.
2. Reescreva os dois prompts. As regras de domínio ficam no de sistema e o esquema no do usuário.
3. Ajuste o formulário de revisão e o template do PDF.

Upload em lote, extração de texto, validação, revisão humana e geração do PDF continuam iguais.

## 6. Problemas comuns

| Problema | Causa provável | Guia |
|---|---|---|
| Edital volta com erro "object_description" | PDF escaneado, sem camada de texto | [Extração](extracao-de-pdf.md#6-problemas-comuns) |
| Erro de validação ou JSON cortado | Resposta incompleta ou longa demais | [IA](tratamento-com-ia.md#6-problemas-comuns) |
| Campo vazio aparece preenchido no formulário | `<select>` sem opção vazia | [Revisão](revisao-e-geracao.md#6-problemas-comuns) |
| Logo não aparece no PDF | Caminho da imagem sem `base_url` | [Revisão](revisao-e-geracao.md#6-problemas-comuns) |

## 7. Referências

- Repositório interno do Pi-Editais (privado). Solicite acesso à Diretoria de Projetos/TI.
- [Extração de dados e pipelines com LLM](../../aprofundamento/ia/extracao-e-pipelines.md)
- [Fundamentos de LLM](../../aprofundamento/ia/fundamentos-de-llm.md)
- [Chatbots: Pi Importadora](../piimportadora/index.md), outro projeto com FastAPI e LLM
- [Extração de dados: Pi Delivery](../pidelivery/index.md), outro projeto com classificação por LLM

---
*Documentação mantida pela Diretoria de Projetos/TI.*
