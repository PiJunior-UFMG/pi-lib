# Extração de Texto do PDF

Primeira etapa do Pi-Editais: transformar os bytes de um PDF enviado em texto que a LLM consiga ler.

---

## 1. Introdução

Um PDF não guarda "texto corrido". Guarda instruções para desenhar caracteres em posições da página. Há dois casos bem diferentes:

| Tipo de PDF | Como foi gerado | Tem camada de texto? | Como extrair |
|---|---|---|---|
| **Digital** | Exportado de um editor de texto | Sim | Ler a camada de texto (rápido e exato) |
| **Escaneado** | Foto ou scanner do papel | Não, só imagem | OCR (lento e sujeito a erro) |

O Pi-Editais trata o primeiro caso, que é o da maioria dos editais publicados em portais oficiais. O segundo é discutido na [seção 6](#6-problemas-comuns).

```mermaid
flowchart LR
    A["bytes do upload"] --> B["pymupdf.open(stream=...)"]
    B --> C["para cada página:<br/>get_text('text')"]
    C --> D["junta com<br/>linha em branco"]
    D --> E["texto para a LLM"]
```

## 2. Pré-requisitos

- `pymupdf` (`uv add pymupdf`). Não depende de programas externos.

## 3. Configuração

Nenhuma. O arquivo é lido direto da memória, sem gravar em disco:

```python
file_content = await file.read()          # UploadFile do FastAPI
texto = extract_markdown_from_pdf(file_content)
```

## 4. Utilização

```python
import pymupdf

def extract_markdown_from_pdf(file_content: bytes) -> str:
    pdf = pymupdf.open(stream=file_content, filetype="pdf")
    paginas = []
    for numero in range(len(pdf)):
        texto = pdf.load_page(numero).get_text("text")
        if texto:
            paginas.append(texto)
    return "\n\n".join(paginas)
```

- `stream=` e `filetype="pdf"` abrem o documento a partir dos bytes.
- `get_text("text")` devolve o texto na ordem de leitura que o PDF declara, com quebras de linha.
- As páginas são separadas por uma linha em branco para o modelo perceber a mudança.

Apesar do nome, a função devolve **texto simples**, não Markdown. Títulos, listas e tabelas perdem a marcação.

## 5. Exemplos

### Saída em Markdown de verdade

Tabelas de valores e cronogramas ficam mais legíveis para a LLM em Markdown. A extensão `pymupdf4llm` faz essa conversão:

```python
import pymupdf, pymupdf4llm

def pdf_para_markdown(file_content: bytes) -> str:
    pdf = pymupdf.open(stream=file_content, filetype="pdf")
    return pymupdf4llm.to_markdown(pdf)
```

### Detectar PDF sem texto antes de chamar a LLM

```python
texto = extract_markdown_from_pdf(file_content)
if len(texto.strip()) < 200:
    raise ValueError("PDF sem camada de texto (provavelmente escaneado).")
```

Isso troca um erro confuso de validação, mais o custo de uma chamada à toa, por uma mensagem clara.

### Medir o tamanho antes de enviar

```python
aprox_tokens = len(texto) / 4        # estimativa grosseira para português
if aprox_tokens > 50_000:
    ...  # cortar, resumir por partes ou enviar só as seções relevantes
```

## 6. Problemas comuns

1. **PDF escaneado: o texto volta vazio.** A LLM recebe um prompt sem edital, inventa ou devolve campos vazios, e a validação de `object_description` falha. Faça a verificação de tamanho acima. Para aceitar esses arquivos, rode OCR antes: o PyMuPDF integra com Tesseract (`page.get_textpage_ocr()`), e o `ocrmypdf` adiciona a camada de texto ao arquivo.
2. **Edital longo demais para a janela de contexto.** Editais de obras com anexos passam de 100 páginas. Opções, da mais simples à mais robusta:
    - descartar anexos (planilhas orçamentárias, minutas de contrato), que raramente trazem os campos do resumo;
    - procurar por palavras-chave (*"qualificação técnica"*, *"patrimônio líquido"*, *"visita técnica"*) e enviar só as seções encontradas;
    - dividir o texto em partes, extrair de cada uma e juntar os resultados.
   Veja [Documentos maiores que a janela](../../aprofundamento/ia/extracao-e-pipelines.md#documentos-maiores-que-a-janela).
3. **Texto em ordem estranha.** PDFs com duas colunas ou caixas de texto soltas podem sair embaralhados. `get_text("blocks")` devolve blocos com coordenadas, que podem ser reordenados.
4. **Cabeçalho e rodapé repetidos em toda página.** Consomem tokens sem informação. Remova linhas que aparecem em mais da metade das páginas. Veja [Limpar antes de enviar](../../aprofundamento/ia/extracao-e-pipelines.md#limpar-antes-de-enviar).

## 7. Referências

- [PyMuPDF: extração de texto](https://pymupdf.readthedocs.io/en/latest/recipes-text.html)
- [PyMuPDF4LLM](https://pymupdf.readthedocs.io/en/latest/pymupdf4llm/)
- [PyMuPDF: OCR](https://pymupdf.readthedocs.io/en/latest/recipes-ocr.html)
- [OCRmyPDF](https://ocrmypdf.readthedocs.io/)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
