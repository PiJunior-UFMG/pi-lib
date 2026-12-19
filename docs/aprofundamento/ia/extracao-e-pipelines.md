# Extração de dados e pipelines com LLM

Como transformar páginas, PDFs e mensagens em dados confiáveis ou relatórios, com uma pessoa podendo conferir.

## O que é

Muitos projetos de IA não conversam com ninguém. São **pipelines**: entra um material bagunçado, passa por etapas fixas e sai algo pronto
para uso. Quase todas as etapas são código comum, e só uma, a que lê texto livre, é um LLM.

```mermaid
flowchart LR
    A[Coletar<br/>código] --> B[Limpar<br/>código]
    B --> C[Extrair ou<br/>analisar<br/>modelo]
    C --> D[Validar<br/>código]
    D --> E[Revisar<br/>pessoa]
    E --> F[Entregar<br/>código]
```

| Termo | O que significa |
|---|---|
| Extração estruturada | Transformar texto livre em campos definidos. |
| Esquema (*schema*) | Descrição dos campos, tipos e valores permitidos. |
| Evidência | Trecho do original que sustenta um dado. |
| Camada de texto | Texto selecionável de um PDF. Uma digitalização pode não ter. |
| OCR | Reconhecimento de texto em imagens. |
| Lote | Itens processados na mesma execução. |

## Quando usar

| Situação | Solução |
|---|---|
| Documento sempre no mesmo modelo | Regra fixa, sem LLM |
| Mesma informação, redações diferentes | Extração com LLM |
| Muitas páginas para comparar e resumir | Pipeline com análise e template |
| O usuário pergunta e o sistema responde | [RAG](rag.md) ou [agentes](agentes.md) |

### LLM ou regra fixa?

| | Regra fixa (regex, seletor da página) | LLM |
|---|---|---|
| **Custo e tempo** | Quase zero | Por documento |
| **Previsibilidade** | Mesmo texto, mesmo resultado | Pode variar |
| **Quando o formato muda** | Quebra, às vezes em silêncio | Costuma se adaptar |
| **Interpretação** ("qual destas datas é o prazo?") | Não faz | Faz, e pode errar |
| **Boa para** | E-mail, CNPJ, data, valor, tabela estável | Texto corrido, sinônimos, contexto |

**Combine os dois:** a regra encontra todas as datas, o modelo decide qual é o prazo e o código valida.

Dentro de uma **conversa** é a mesma técnica em miniatura: "me vê uns 20 sacos de cimento" vira `{"produto": "cimento", "quantidade": 20}`.

## Duas formas de saída

| | Campos fixos | Texto livre com seções |
|---|---|---|
| Exemplo | Formulário preenchido a partir de um contrato | Relatório sobre uma empresa |
| Temperatura | 0 | Um pouco mais alta |
| Validação | Campo a campo | Seções presentes, fatos com fonte |
| Papel da pessoa | Corrige campos | Lê e edita |
| Como testar | Gabarito | Verificações e rubrica |

Se der para escolher, prefira campos. São mais fáceis de conferir, corrigir e testar. **Deixe a aparência com o código:** o modelo devolve
os dados e um template monta o relatório.

## Coletar sem causar problema

- Leia o `robots.txt` e os **termos de uso**. Prefira uma API oficial, se existir.
- **Identifique o programa**, espere entre acessos e não repita o que já baixou.
- Não guarde dados pessoais sem necessidade.
- Salve o **original** antes de transformar. Se a limpeza estiver errada, você refaz sem coletar de novo.

## Limpar antes de enviar

Menus, scripts e rodapés custam tokens e confundem o modelo.

```python title="limpar.py"
from bs4 import BeautifulSoup


def limpar_html(html: str) -> str:
    sopa = BeautifulSoup(html, "html.parser")
    for ruido in sopa(["nav", "footer", "script", "style", "noscript"]):
        ruido.decompose()
    return sopa.get_text("\n", strip=True)


def conferir_texto(texto: str, minimo: int = 200) -> None:
    """Interrompe antes de enviar um documento vazio ao modelo."""
    if len(texto) < minimo:
        raise ValueError(f"texto curto demais ({len(texto)} caracteres): pode ser digitalização ou bloqueio")
```

**Uma página vazia não dá erro.** Um PDF digitalizado também não: a biblioteca devolve uma string vazia, o modelo recebe o vazio e pode
preenchê-lo com invenção. Confira o tamanho e separe o arquivo para OCR ou para uma pessoa.

Para PDFs, o [PyMuPDF](https://pymupdf.readthedocs.io/en/latest/recipes-text.html) extrai o texto por página. Tabelas e colunas podem sair
fora de ordem: abra alguns resultados e compare com o original.

**Leia o código-fonte, não só o que o navegador mostra.** Um elemento invisível para você é texto normal para o modelo, e pode conter uma
ordem.

## Definir o esquema

```python title="extrair.py"
from datetime import date

from pydantic import BaseModel, Field


class Campo(BaseModel):
    valor: str | None = Field(None, description="O dado. null se não constar no texto.")
    evidencia: str | None = Field(None, description="Trecho copiado do texto, sem alterar nada.")


class Chamada(BaseModel):
    titulo: str
    prazo: Campo = Field(description="Último dia para enviar a proposta, AAAA-MM-DD. Não é a data do resultado.")
    valor: Campo = Field(description="Orçamento em reais, só números.")


def achatar(texto: str) -> str:
    return " ".join(texto.split()).casefold()


def conferir(chamada: Chamada, original: str) -> list[str]:
    """Devolve os problemas que uma pessoa precisa olhar."""
    problemas = []
    for nome in ("prazo", "valor"):
        campo: Campo = getattr(chamada, nome)
        if campo.valor and not campo.evidencia:
            problemas.append(f"{nome}: sem evidência")
        elif campo.evidencia and achatar(campo.evidencia) not in achatar(original):
            problemas.append(f"{nome}: a evidência não está no documento")
    if chamada.prazo.valor:
        try:
            date.fromisoformat(chamada.prazo.valor)
        except ValueError:
            problemas.append("prazo: data inválida")
    return problemas


original = "Propostas até 24 de março de 2027.\nResultado em 10 de abril."
resposta_do_modelo = """{
  "titulo": "Site institucional",
  "prazo": {"valor": "2027-03-24", "evidencia": "Propostas até 24 de março de 2027."},
  "valor": {"valor": "10000", "evidencia": "orçamento de R$ 10.000"}
}"""
print(conferir(Chamada.model_validate_json(resposta_do_modelo), original))
# ['valor: a evidência não está no documento']
```

- **Deixe o modelo dizer "não consta".** Um campo obrigatório sem essa opção é um convite para inventar. Se **um** campo obrigatório faltar, a validação derruba o documento inteiro.
- **Descreva a diferença, não o nome.** "Prazo" é ambíguo; "último dia para enviar, não a data do resultado" não é.
- **Use os mesmos nomes no prompt e no esquema.** Um prompt que fala em `caucao` e um esquema que espera `garantia` produzem campos vazios sem nenhum erro.
- **Peça a evidência.** Com o trecho ao lado, a conferência leva segundos, e o código descobre sozinho quando ele não existe.
- **A evidência prova que o trecho existe,** não que foi bem interpretado. A data do resultado também está no documento.

## Três tipos de erro, três correções

| Erro | Exemplo | Onde procurar a causa |
|---|---|---|
| **Omissão** | O prazo está na página, mas veio vazio | Limpeza que cortou demais, texto muito longo |
| **Invenção** | Não há valor, mas veio R$ 10.000 | Esquema sem opção de ausência |
| **Troca** | Veio a data do resultado, não a do prazo | Descrição do campo ambígua |

Meça os três **separados e por campo**. Uma taxa única de 90% não diz se o problema é deixar em branco ou inventar, e inventar costuma ser
muito pior.

## Separar regra de interpretação

Em uma recomendação, parte é conta e parte é opinião:

| Pergunta | Quem responde |
|---|---|
| O prazo já passou? | Código |
| O valor está na nossa faixa? | Código |
| Combina com o que fazemos? | Modelo, com justificativa |
| Vamos enviar proposta? | Pessoa |

Receba a data de referência como **parâmetro**. Com `date.today()` escondido no meio do código, o teste de hoje falha amanhã.

## Permitir que uma pessoa corrija

1. Grave o resultado da extração em um arquivo ou tabela **editável**.
2. Mostre o valor e a evidência lado a lado, com os problemas em destaque.
3. Gere o documento final **a partir do dado corrigido**, sem chamar o modelo de novo.
4. Guarde o que foi corrigido: é o melhor material para novos casos de teste.

Salvar a saída de **cada etapa** permite refazer só a que mudou, e economiza chamadas.

## Processar em lote

- **Um arquivo com defeito não derruba os outros.** Trate o erro por item.
- **Nenhum item some:** todos aparecem no relatório final, nem que seja com o motivo da falha.
- **Cuidado com versões e repetidos.** Uma retificação muda o dado do documento anterior, e o mesmo documento pode chegar duas vezes.
- **Chamadas em paralelo** aceleram, mas respeite o limite do provedor.
- **Em um servidor web assíncrono,** uma chamada síncrona ao modelo trava todos os usuários. Use o cliente assíncrono ou `asyncio.to_thread`.

Para rodar sem ninguém olhando, veja [Operação de automações](operacao-de-automacoes.md).

## Documentos maiores que a janela

| Estratégia | Como | Use quando |
|---|---|---|
| Selecionar | Enviar só as seções que interessam | Você sabe onde o dado fica |
| Dividir e juntar (*map-reduce*) | Extrair de cada parte e combinar no código | O dado pode estar em qualquer lugar |
| Recuperar | Buscar os trechos relevantes, como no [RAG](rag.md) | Há muitas perguntas sobre o mesmo documento |

Ao dividir, o mesmo campo pode aparecer em duas partes com valores diferentes. **Decida no código qual prevalece** e sinalize o conflito.

## Cuidados

- **O texto coletado é dado, não instrução.** Veja [Injeção de prompt](fundamentos-de-llm.md#injecao-de-prompt).
- **Os rótulos servem só para medir.** Se entram no prompt, a medição não vale nada.
- **Teste em documentos que não serviram de exemplo.**
- **Um texto bem escrito parece correto.** Em relatórios livres, exija a fonte de cada fato.

## Referências

| Recurso | Tipo | Idioma | Para quê |
|---|---|---|---|
| [PiScout](https://github.com/gabrieldonlopes/piScout) | Projeto da Pi Júnior | pt | Pipeline pequeno e real: coleta sites, cruza com o perfil da empresa e gera um relatório. |
| [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/bs4/doc.ptbr/) | Documentação oficial | pt | Busca por tags e extração de texto. |
| [PyMuPDF: Text](https://pymupdf.readthedocs.io/en/latest/recipes-text.html) | Tutorial oficial | en | "How to Extract all Document Text". |
| [Pydantic: Models](https://pydantic.dev/docs/validation/latest/concepts/models/) | Documentação oficial | en | "Nested models" e "Error handling". |
| [Introdução ao robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro?hl=pt-br) | Documentação oficial | pt | Para que serve e quais são as limitações. |

Para buscar mais: *structured extraction*, *LLM vs regex extraction*, *hybrid extraction pipeline*.

## Veja também

- [Fundamentos de LLM](fundamentos-de-llm.md#saida-estruturada-do-texto-para-o-codigo): validação da saída.
- [Extração de dados: Pi Delivery](../../poc/pidelivery/index.md): coleta, ETL e classificação com LLM feitas na Pi Júnior.
- [Automação de documentos: Pi Editais](../../poc/pieditais/index.md): PDF longo → campos validados → revisão humana → relatório.
- [Chrome DevTools](../../tools/devtools.md): encontrar as requisições de uma página.
