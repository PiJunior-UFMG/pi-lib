# ETL: do JSON Bruto aos CSVs

Etapa que transforma os JSON coletados em duas tabelas limpas: uma de **lojas** e outra de **pratos**. É aqui que sai a maior parte do ruído, antes de gastar tokens com a IA.

---

## 1. Introdução

A entrada é a pasta de uma região com uma subpasta por estado, cada uma com os JSON das lojas (de qualquer via de coleta). A saída são dois CSVs:

| Arquivo | Uma linha por | Colunas |
|---|---|---|
| `restaurantes.csv` | loja | estado, nome, nota, selos de relevância, horários, tempo de espera, endereço, data da coleta |
| `pratos.csv` | prato | estado, loja, nome do prato, descrição, preço, gramatura, quantas pessoas serve, tem complementos? |

```mermaid
flowchart TD
    A[("JSON por loja")] --> B{"Categoria da loja<br/>está na lista?"}
    B -->|"não"| X1["descartada<br/>(categoria)"]
    B -->|"sim"| C{"Nome da loja tem<br/>termo proibido?"}
    C -->|"sim"| X2["descartada<br/>(nome)"]
    C -->|"não"| D["Percorre categorias<br/>e itens do cardápio"]
    D --> E{"Item é bebida, doce,<br/>utensílio...?"}
    E -->|"sim"| X3["item ignorado"]
    E -->|"não"| F["Extrai gramatura, porção,<br/>complementos, preço"]
    F --> G{"Sobrou algum prato?"}
    G -->|"não"| X4["descartada<br/>(sem pratos)"]
    G -->|"sim"| H[("restaurantes.csv<br/>pratos.csv")]
```

No fim, o script mostra quantas lojas caíram em cada filtro. Esse resumo é a primeira verificação de que os filtros estão calibrados.

## 2. Pré-requisitos

- Python 3.9+ (só biblioteca padrão no `filter_json.py`).
- `pandas` e `pydantic` para a versão alternativa `converter_json_to_csv.py`.

## 3. Configuração

Organize a entrada assim:

```text
sudeste/
├── json_mg/lote1/  *.json
├── json_sp/lote1/  *.json
└── json_rj/lote1/  *.json
```

Os nomes `json_<uf>` são os que o [orquestrador](automacao-em-lote.md#orquestrador) cria. Mantenha esse padrão nas outras vias: a [etapa de IA](tratamento-com-ia.md#6-problemas-comuns) extrai o estado do prefixo `json_`.

As listas de filtro ficam no fim do script e são o principal ponto de ajuste:

```python
categorias_selecionadas = [
    "Carnes", "Brasileira", "Marmita", "Italiana", "Cozinha Rápida", "Saudável",
]

palavras_proibidas_restaurantes = [
    "Lanches", "Lanchonete", "Açaí", "Sorveteria", "Hamburgueria", "Burger",
    "Pizzaria", "Pizza", "Doceria", "Doces", "Conveniência", "Salgados",
    "Tapioca", "Pastelaria", "Bebidas", "Embalagens", "Adega", "Sushi", "Hot dog",
]
```

## 4. Utilização

```bash
python scripts/filter_json.py sudeste
```

Saída no terminal (números ilustrativos):

```text
 Extração concluída!
   Restaurantes salvos: 1.234
   Pratos extraídos: 18.950

 Ignorados por categoria não permitida: 410
 Ignorados por nome proibido: 152
 Removidos por não terem pratos válidos: 37
```

Para entregar em planilha, `scripts/converter_para_excel.py` gera um `.xlsx` a partir dos CSVs.

### Os filtros, em ordem

1. **Categoria principal da loja.** Só passam as categorias-alvo. Lojas sem categoria passam, para não perder dados por campo ausente.
2. **Nome da loja.** Muitas lojas são cadastradas em uma categoria ampla, mas o nome revela o foco ("X Burger", "Doceria Y"). Uma lista de termos proibidos pega esses casos.
3. **Item do cardápio.** Descarta o item se a **categoria do cardápio** (ex.: "Bebidas", "Sobremesas") ou o **nome do item** contém termos de bebida, sobremesa ou utensílio (refrigerante, suco, cerveja, bolo, pudim, talher, copo, gelo...).
4. **Loja sem prato.** Se nenhum item sobreviveu, a loja sai também, para que as duas tabelas sejam coerentes.

Esses filtros são **baratos e conservadores**. A decisão fina ("isto é comida caseira brasileira?") fica para a [IA](tratamento-com-ia.md), que vê nome e descrição juntos. Separar assim reduz o número de chamadas à LLM. Veja [Separar regra de interpretação](../../aprofundamento/ia/extracao-e-pipelines.md#separar-regra-de-interpretacao).

## 5. Exemplos

### Gramatura por regex

O peso raramente tem campo próprio. Ele aparece no nome ("Marmita 500g") ou na descrição.

```python
def extrair_gramatura(texto):
    if not texto:
        return "Não informado"
    m = re.search(r"(\d+[.,]?\d*\s*(ml|l|g|kg))", str(texto).lower())
    return m.group(1).strip() if m else "Não informado"

gramatura = extrair_gramatura(nome_prato)
if gramatura == "Não informado":
    gramatura = extrair_gramatura(descricao)
```

### Tags estruturadas em vez de texto

Quando a API traz o dado como código, prefira o código ao texto livre:

```python
MAPA_PORCAO = {"SERVES_1": "1 Pessoa", "SERVES_2": "2 Pessoas",
               "SERVES_3": "3 Pessoas", "SERVES_4": "4 Pessoas"}

for grupo in item.get("tags", []):
    if grupo.get("group") == "PORTION_SIZE":
        for tag in grupo.get("tags", []):
            if tag != "NOT_APPLICABLE":
                capacidade = MAPA_PORCAO.get(tag, tag)
```

O mesmo vale para os **selos de relevância** da loja (loja destaque, alta reputação, conta estratégica): o script mantém só uma lista fechada de códigos e os traduz para nomes legíveis.

### Normalização de campos

- Texto: `" ".join(texto.split())` remove quebras de linha e espaços duplicados, que quebrariam o CSV.
- Preço: `float` convertido para vírgula decimal, para abrir direto no Excel em português.
- Tempo de espera: soma de tempo de preparo e de entrega.
- Horários: dias da semana traduzidos e juntos em uma só célula.
- Data da coleta: a data de modificação do arquivo JSON.

### Versão com validação (Pydantic)

`converter_json_to_csv.py` faz o mesmo trabalho com modelos Pydantic, que limpam e validam cada campo na criação do objeto:

```python
class PratoModel(BaseModel):
    nome_prato: str
    descricao_original: str
    preco: float

    @field_validator("descricao_original", "nome_prato", mode="before")
    @classmethod
    def limpar(cls, v):
        return " ".join(str(v).split()) if v else ""

    @field_validator("preco", mode="before")
    @classmethod
    def preco_valido(cls, v):
        try:
            return float(v)
        except (ValueError, TypeError):
            return 0.0
```

A vantagem é concentrar a regra de cada campo em um lugar só. Para um projeto novo, prefira esta forma.

## 6. Problemas comuns

1. **CSV abre com colunas deslocadas.** Alguma descrição tem quebra de linha ou aspas. Confirme que todo texto passa pela normalização e que o arquivo é gravado com `encoding="utf-8-sig"` (o BOM faz o Excel reconhecer o UTF-8).
2. **Filtro de termos remove pratos válidos.** A busca é por trecho de texto, então termos curtos acertam dentro de outras palavras. Na lista atual: `bolo` remove "Macarrão à **bolo**nhesa", `cha` remove "Frango na **cha**pa" e "Salsi**cha**", `doce` remove "Batata-**doce**", `torta` remove "Torta de frango". Revise os itens descartados por amostragem. A correção é buscar palavra inteira (`re.search(rf"\b{termo}\b", nome)`), tirar termos ambíguos da lista e deixar esses casos para a IA.
3. **Estado aparece errado.** O estado vem do nome da subpasta de primeiro nível. Passe a pasta da região, não a de um estado, e use subpastas `json_<uf>`.
4. **Lojas duplicadas.** A mesma loja coletada por duas vias ou em dois lotes. Remova duplicados pelo ID antes do ETL.

## 7. Referências

- [Pandas: manipulação, limpeza e filtragem](../../aprofundamento/dados/pandas.md)
- [Pydantic: validators](https://docs.pydantic.dev/latest/concepts/validators/)
- [Módulo csv do Python](https://docs.python.org/3/library/csv.html)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
