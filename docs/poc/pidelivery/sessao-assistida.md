# Via C: Sessão Assistida

Coleta passiva: o Playwright se conecta a um Chrome que **o operador abriu e está usando** e só escuta as respostas da API. Nenhuma navegação é automatizada. O operador abre lojas, e o script salva os dados.

É a via mais resistente a bloqueios e a mais lenta. Serve para depurar, validar o formato dos dados e coletar poucas lojas.

---

## 1. Introdução

O Chrome expõe o **Chrome DevTools Protocol (CDP)** quando é iniciado com uma porta de depuração. O Playwright consegue se conectar a essa porta e receber os mesmos eventos de rede que o DevTools mostra, em todas as abas.

```mermaid
flowchart LR
    Op["Operador"] -->|"navega"| C["Chrome<br/>--remote-debugging-port=9222"]
    C <-->|"tráfego normal"| S["Plataforma"]
    C -->|"eventos de rede (CDP)"| P["coleta_manual.py<br/>(Playwright)"]
    P --> O[("output/&lt;id&gt;.json")]
```

Comparada à [via B](proxy-navegador.md):

- **não precisa de proxy nem de certificado** (o script lê os dados direto do navegador);
- **não há nenhuma requisição gerada por script**, só as que a própria página faz;
- em compensação, não há disparo em massa: cada loja precisa ser aberta.

## 2. Pré-requisitos

- Google Chrome ou Chromium instalado.
- `pip install playwright` (não precisa baixar navegador, pois o script usa o seu).

## 3. Configuração

Feche o Chrome e abra de novo com a porta de depuração e um perfil separado:

```bash
# Linux
google-chrome --remote-debugging-port=9222 --user-data-dir="$HOME/.chrome-coleta"

# Windows (PowerShell)
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="$env:TEMP\chrome-coleta"
```

!!! warning "Porta de depuração"
    Qualquer programa da máquina que acesse a porta 9222 controla o navegador. Use um perfil separado, sem suas contas pessoais, e feche o navegador ao terminar.

## 4. Utilização

```bash
python src/coleta_manual.py ./output/manual
```

Depois, navegue normalmente. A cada loja aberta, o terminal mostra as respostas capturadas e o arquivo salvo. `Ctrl+C` encerra.

O script:

1. conecta ao navegador com `connect_over_cdp`;
2. registra um ouvinte de respostas em todas as abas abertas;
3. registra o mesmo ouvinte em toda aba nova (`context.on("page", ...)`);
4. usa a **URL da aba** para saber de qual loja é cada resposta;
5. salva quando as duas respostas da loja chegaram e não sobrescreve arquivos existentes.

## 5. Exemplos

```python
async def monitorar(pasta):
    async with async_playwright() as p:
        browser = await p.chromium.connect_over_cdp("http://127.0.0.1:9222")
        context = browser.contexts[0]
        em_progresso = {}

        def observar(page):
            async def ao_responder(response):
                if "/api/" not in response.url or "/loja/" not in page.url:
                    return
                loja_id = page.url.rstrip("/").split("/")[-1].split("?")[0]
                item = em_progresso.setdefault(loja_id, {"loja": None, "catalogo": None, "url": page.url})
                if "/catalogo" in response.url:
                    item["catalogo"] = await response.json()
                elif "/graphql" in response.url:
                    corpo = await response.json()
                    if corpo.get("data"):
                        item["loja"] = corpo
                if item["loja"] and item["catalogo"]:
                    salvar_json(item["loja"], item["catalogo"], item["url"], loja_id, pasta)

            page.on("response", ao_responder)

        for page in context.pages:
            observar(page)
        context.on("page", observar)

        while True:
            await asyncio.sleep(1)
```

Repare que a função **não fecha o navegador** no fim. Ele pertence ao operador.

## 6. Problemas comuns

1. **Erro ao conectar.** O Chrome não foi aberto com `--remote-debugging-port=9222` ou havia outra janela do Chrome aberta, e a nova instância se juntou a ela sem a porta. Feche todas as janelas e abra com o comando da seção 3.
2. **Respostas associadas à loja errada.** O ID vem da URL da aba. Se você trocar de loja na mesma aba antes de tudo carregar, as respostas podem cruzar. Espere a página carregar ou abra cada loja em uma aba nova.
3. **Nada é salvo.** A página não pediu as duas respostas. Role até o cardápio ou recarregue.

## 7. Referências

- [Playwright: connect_over_cdp](https://playwright.dev/python/docs/api/class-browsertype#browser-type-connect-over-cdp)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
- [Engenharia reversa e estratégias contra bloqueio](engenharia-reversa.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
