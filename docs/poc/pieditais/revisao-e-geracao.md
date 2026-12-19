# Revisão e Geração do PDF

Etapas finais do Pi-Editais: o formulário em que uma pessoa confere e corrige o que a IA extraiu e a geração de um único PDF com o resumo de todos os editais.

---

## 1. Introdução

A aplicação tem três rotas e três templates Jinja2:

| Rota | Template | O que faz |
|---|---|---|
| `GET /` | `upload.html` | Formulário de envio de vários PDFs |
| `POST /api/extrair` | `form_edit.html` | Extrai cada PDF e mostra um card editável por edital |
| `POST /api/gerar-pdf-consolidado` | `pdf_template.html` | Renderiza um HTML por edital e une tudo em um PDF |

```mermaid
flowchart LR
    A["upload.html"] -->|"multipart<br/>files[]"| B["/api/extrair"]
    B --> C["form_edit.html<br/>1 card por edital"]
    C -->|"JS monta lista de JSON<br/>em campo oculto"| D["/api/gerar-pdf-consolidado"]
    D --> E["pdf_template.html<br/>× N editais"]
    E --> F["WeasyPrint<br/>une as páginas"]
    F --> G["resumos_editais_consolidados.pdf"]
```

O sistema não guarda nada entre as rotas. Os dados extraídos vão para o navegador dentro do formulário e voltam editados no segundo `POST`.

### Por que revisão humana

A IA acerta a maior parte dos campos, mas "a maior parte" não basta para um documento usado em decisões com prazo e dinheiro. O formulário deixa claro **quem responde pelo resumo final**: a pessoa que clicou em aprovar. Veja [Permitir que uma pessoa corrija](../../aprofundamento/ia/extracao-e-pipelines.md#permitir-que-uma-pessoa-corrija).

## 2. Pré-requisitos

- `fastapi`, `uvicorn`, `jinja2`, `python-multipart` (necessário para upload de arquivos e formulários) e `weasyprint`.
- O WeasyPrint depende de bibliotecas do sistema:

```bash
# Debian/Ubuntu
sudo apt install libpango-1.0-0 libpangoft2-1.0-0 libharfbuzz0b
# macOS
brew install pango
```

No Windows, a forma mais simples é rodar o projeto no [WSL](../../tools/wsl-windows.md) ou em [Docker](../../tools/docker.md).

## 3. Configuração

```python
BASE_DIR = Path(__file__).resolve().parent
app = FastAPI()
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "app" / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "app" / "templates"))
```

O layout do resumo fica todo em `pdf_template.html`: CSS com `@page { size: A4; margin: 1cm; }`, um cabeçalho institucional (logo, nome e contato de quem emite o resumo, data e número do resumo) e tabelas com bordas para cada bloco do esquema.

## 4. Utilização

### 4.1 Upload em lote

```html
<form id="upload_form" action="/api/extrair" method="post" enctype="multipart/form-data">
    <input type="file" name="files" accept="application/pdf" multiple required>
    <button type="submit">Extrair Dados</button>
</form>
```

Um script esconde o botão e mostra um indicador de carregamento ao enviar. A extração leva alguns segundos por edital, e sem esse retorno a pessoa clica de novo.

```python
@app.post("/api/extrair", response_class=HTMLResponse)
async def process_multiple_pdfs(request: Request, files: List[UploadFile] = File(...)):
    processed, errors = [], []
    for file in files:
        try:
            texto = extract_markdown_from_pdf(await file.read())
            dados = extract_notice_data(texto).model_dump()
            dados["_filename"] = file.filename
            processed.append(dados)
        except Exception as error:
            errors.append(f"{file.filename}: {error}")
    return templates.TemplateResponse(
        request=request, name="form_edit.html",
        context={"notices": processed, "errors": errors},
    )
```

O `try` por arquivo isola falhas: os editais que deram certo aparecem para revisão e os outros aparecem na lista de erros.

### 4.2 Formulário de revisão

Cada edital vira um card com as mesmas seções do PDF final. Cada campo tem dois atributos que dizem **onde ele fica no JSON**:

```html
<input type="text"
       data-section="prices_and_deadlines"
       data-key="estimated_value"
       value="{{ notice.prices_and_deadlines.estimated_value or '' }}">

<textarea data-section="root" data-key="object_description" rows="5">
    {{ notice.object_description or '' }}
</textarea>
```

- `<input>` para valores curtos, `<textarea>` para textos longos (objeto e atestados).
- `<select>` para campos de valores fechados: tipo de edital, critério de julgamento e de desempate, visita técnica, consórcio.
- `data-section="root"` marca campos que ficam na raiz do JSON.

No envio, um script percorre os cards e reconstrói a lista de objetos:

```javascript
function prepareAllAndSubmit() {
    const todos = [];
    document.querySelectorAll('.notice-card').forEach(card => {
        const edital = { header: {}, dates_and_criteria: {}, prices_and_deadlines: {},
                         event_deadlines: {}, contract_details: {}, certificates: {}, contact_info: {} };
        card.querySelectorAll('input[type="text"], select, textarea').forEach(el => {
            const secao = el.dataset.section, chave = el.dataset.key;
            if (secao === 'root') edital[chave] = el.value;
            else if (secao) edital[secao][chave] = el.value;
        });
        todos.push(edital);
    });
    document.getElementById('notices_json').value = JSON.stringify(todos);
    document.getElementById('masterForm').submit();
}
```

Esse padrão (atributos `data-*` com o caminho do campo e um campo oculto com o JSON) evita escrever um `Form(...)` para cada um dos 34 campos × N editais no FastAPI.

### 4.3 Geração do PDF consolidado

```python
@app.post("/api/gerar-pdf-consolidado")
async def generate_consolidated_pdf(request: Request, notices_json: str = Form(...)):
    htmls = [
        templates.get_template("pdf_template.html").render(notice_data=edital)
        for edital in json.loads(notices_json)
    ]
    pdf = generate_merged_pdf_from_htmls(htmls)
    return StreamingResponse(
        pdf, media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=resumos_editais_consolidados.pdf"},
    )
```

Para unir vários HTML em um PDF, o WeasyPrint renderiza cada documento separadamente e junta as **páginas**:

```python
from weasyprint import HTML
import io

def generate_merged_pdf_from_htmls(html_contents: list[str]) -> io.BytesIO:
    paginas, primeiro = [], None
    for html in html_contents:
        doc = HTML(string=html).render()
        primeiro = primeiro or doc
        paginas.extend(doc.pages)

    buffer = io.BytesIO()
    if primeiro and paginas:
        primeiro.copy(pages=paginas).write_pdf(buffer)
    buffer.seek(0)
    return buffer
```

Renderizar separado garante que cada edital comece em uma página nova e mantenha seu próprio CSS. O PDF é montado em memória (`BytesIO`) e enviado direto, sem arquivo temporário.

## 5. Exemplos

### Cabeçalho do resumo com dados dinâmicos

A data e o número do resumo devem vir do servidor, não ficar fixos no template:

```python
from datetime import date

html = template.render(
    notice_data=edital,
    data_emissao=date.today().strftime("%d/%m/%Y"),
    numero_resumo=f"{proximo_numero()} - {date.today().year}",
)
```

```html
<td><span>DATA</span><span>{{ data_emissao }}</span></td>
<td><span>RESUMO</span><span>{{ numero_resumo }}</span></td>
```

### Imagens no PDF

O WeasyPrint resolve caminhos relativos a partir de `base_url`. Sem ela, um `src="/app/static/img/logo.png"` só funciona se o arquivo existir exatamente nesse caminho absoluto da máquina:

```python
HTML(string=html, base_url=str(BASE_DIR / "app")).render()
```

```html
<img src="static/img/logo.png" alt="Logo">
```

### Opção vazia nos selects

```html
<select data-section="event_deadlines" data-key="technical_visit">
    <option value="" {% if not notice.event_deadlines.technical_visit %}selected{% endif %}>(não informado)</option>
    <option value="Obrigatória" {% if notice.event_deadlines.technical_visit == 'Obrigatória' %}selected{% endif %}>Obrigatória</option>
    <option value="Facultativa" {% if notice.event_deadlines.technical_visit == 'Facultativa' %}selected{% endif %}>Facultativa</option>
</select>
```

Veja o problema 1 abaixo.

## 6. Problemas comuns

1. **O formulário troca valores sem avisar.** Um `<select>` sem opção selecionada mostra a **primeira** opção. Se a IA devolveu `null` ou um texto fora da lista, o campo aparece preenchido e esse valor vai para o PDF:
    - visita técnica não informada vira **"Obrigatória"**;
    - consórcio não informado vira **"SIM"**;
    - critério "Menor preço global" vira **"Menor preço"**;
    - modalidade "Pregão Eletrônico" (por extenso) vira **"CP"**.

    É o erro mais grave do sistema, porque acontece justamente na etapa de conferência. Inclua uma opção vazia e, quando o valor da IA não estiver na lista, acrescente-o como opção marcada e destaque o campo para revisão.
2. **O logo não aparece no PDF.** Falta `base_url` ou o caminho da imagem está errado. Veja o exemplo acima.
3. **Erro ao importar o WeasyPrint.** Faltam as bibliotecas Pango/Cairo do sistema. Veja a seção 2.
4. **A página trava com muitos PDFs.** A rota processa tudo antes de responder, então 10 editais podem levar minutos e estourar o tempo limite de um proxy. Para lotes grandes, processe em segundo plano e mostre o progresso, ou paralelize as chamadas (veja [Tratamento com IA](tratamento-com-ia.md#6-problemas-comuns)).
5. **Edição perdida ao recarregar.** Nada é salvo entre as rotas. Se a pessoa recarregar a página de revisão, perde as correções e paga a extração de novo. Para uso diário, guarde o resultado da extração (em `localStorage` ou em um banco) antes de mostrar o formulário.
6. **Texto longo quebrado no meio da página.** Atestados ocupam muito espaço. Use `page-break-inside: avoid` nas tabelas curtas e deixe só as longas quebrarem.

## 7. Referências

- [FastAPI: Request Files](https://fastapi.tiangolo.com/tutorial/request-files/)
- [FastAPI: Templates](https://fastapi.tiangolo.com/advanced/templates/)
- [WeasyPrint: Tutorial](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html)
- [MDN: atributos data-*](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Howto/Solve_HTML_problems/Use_data_attributes)
- [HTML e CSS](../../fundamentos/html-css.md) e [JavaScript](../../fundamentos/javascript.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
