# Engenharia Reversa e Estratégias contra Bloqueio

Como o Pi-Delivery descobriu a API interna da plataforma e quais estratégias usou para coletar sem ser barrado. O conteúdo é genérico: as técnicas valem para qualquer site que carrega dados por API e tem proteção contra automação.

!!! warning "Use com responsabilidade"
    Antes de coletar, leia os termos de uso e o `robots.txt` e prefira uma API oficial quando existir. Não colete dados pessoais sem base legal (LGPD). Limite a taxa de requisições para não sobrecarregar o serviço. As técnicas abaixo existem para **viabilizar a coleta de dados públicos com baixo impacto**, não para burlar autenticação, pagamento ou acessar o que não é público. Veja também [Coletar sem causar problema](../../aprofundamento/ia/extracao-e-pipelines.md#coletar-sem-causar-problema).

---

## 1. Introdução

Plataformas grandes costumam ter três camadas entre você e os dados:

1. **Renderização no cliente:** o HTML inicial é quase vazio e o conteúdo chega depois, por requisições JSON.
2. **API interna não documentada:** as rotas, os parâmetros e os cabeçalhos são feitos para o front-end do próprio site, não para terceiros.
3. **Proteção contra automação (antibot/WAF):** um serviço analisa cada visita e decide se é humana. Se não for, devolve um desafio, um erro ou dados vazios.

A engenharia reversa resolve as duas primeiras: descobrir **quais requisições** trazem os dados e **o que elas exigem**. As estratégias contra bloqueio tratam da terceira.

```mermaid
flowchart LR
    A["Abrir a página<br/>com DevTools"] --> B["Filtrar Fetch/XHR"]
    B --> C["Achar a resposta<br/>com os dados"]
    C --> D["Mapear URL, método,<br/>cabeçalhos e corpo"]
    D --> E["Descobrir o que é<br/>fixo e o que é de sessão"]
    E --> F["Reproduzir<br/>a requisição"]
    F -->|"bloqueado"| G["Mudar de estratégia<br/>(seção 5)"]
```

## 2. Pré-requisitos

- DevTools do navegador, principalmente as abas **Network** e **Application** ([guia](../../tools/devtools.md)).
- Noções de HTTP: métodos, cabeçalhos, cookies, códigos de status.
- Noções de GraphQL: uma única rota recebe um `POST` com `query` e `variables`.

## 3. Configuração

Para investigar, use um perfil de navegador separado, sem extensões que alterem requisições, e com o DevTools configurado assim:

- **Preserve log** ligado, para não perder requisições ao trocar de página;
- **Disable cache** ligado, para ver todas as requisições de novo a cada recarga;
- filtro **Fetch/XHR**, para esconder imagens, fontes e scripts.

## 4. Utilização: mapeando a API

### Passo 1: achar a resposta certa

Abra a página de uma loja e procure, no Network, as respostas cujo **Preview** mostra o dado que você quer. Uma busca (`Ctrl+F` dentro do Network) por um texto visível na tela, como o nome de um prato, leva direto à resposta que o contém.

No Pi-Delivery, duas respostas bastavam:

| Dado | Forma da requisição |
|---|---|
| Informações da loja | `POST` para uma rota GraphQL, com o ID da loja em `variables` |
| Catálogo | `GET` para uma rota REST com o ID da loja no caminho: `/api/loja/<id>/catalogo` |

### Passo 2: separar o fixo do variável

Use **Copy as cURL** e compare duas lojas diferentes. Classifique cada parte da requisição:

| Tipo | Exemplo | O que fazer |
|---|---|---|
| Fixo | versão do app, `content-type`, texto da query GraphQL | Copiar uma vez |
| Por recurso | ID da loja | Substituir em cada chamada |
| Por sessão | cookies, tokens de acesso, cabeçalhos de identificação do cliente | **Capturar de uma sessão real** (não dá para inventar) |
| De contexto | latitude e longitude, região | Avaliar se são necessários |

Os valores **por sessão** decidem a arquitetura. Se eles podem ser gerados por código, uma automação simples resolve. Se dependem de JavaScript ofuscado ou de um desafio do antibot, é mais fácil **deixar o navegador real gerá-los e reaproveitar**. Foi o que levou às vias B e C.

### Passo 3: entender os parâmetros que mudam a resposta

Depois de reproduzir a requisição, teste um parâmetro por vez. Dois achados do projeto mostram o tipo de coisa que aparece:

- **Parâmetros de localização filtram o resultado.** Com coordenadas, a API só devolvia a loja se ela entregasse naquele ponto. Remover latitude e longitude da URL fazia a rota devolver os dados de qualquer loja, sem passar pelo filtro logístico.
- **Campos opcionais na query GraphQL.** A query original pedia um bloco de dados (endereço, horários) marcado como opcional, e a resposta às vezes vinha sem ele. Trocar a marcação para obrigatória fazia o bloco vir sempre.

Em GraphQL vale também olhar a query inteira: ela costuma pedir mais campos do que a tela mostra, e às vezes aceita campos que a tela não usa.

### Passo 4: descobrir a lista de recursos

Para saber **quais** lojas coletar, procure a requisição da página de listagem ou de busca. Ela costuma devolver "cards" com ID, nome, categoria e um link. No Pi-Delivery, o link da loja era montado com o `slug` (vindo de um parâmetro da ação do card) e o ID. Filtrar pela categoria já nesta fase evita coletar lojas que o ETL vai descartar.

## 5. Estratégias contra bloqueio

Serviços antibot combinam vários sinais. Nenhuma técnica isolada resolve. O que funciona é **reduzir a diferença entre a coleta e uma visita humana** e, quando não der mais, **usar uma visita humana de verdade**.

### Sinais que denunciam automação

| Sinal | Exemplo |
|---|---|
| Propriedades do navegador | `navigator.webdriver = true`, lista de plugins vazia, idiomas ausentes |
| Ambiente | navegador headless, resolução incomum, fuso horário incoerente com a região |
| Comportamento | requisições em intervalo fixo, sem carregar a página antes, sem rolagem |
| Rede | muitas requisições do mesmo IP, IP de datacenter, impressão TLS/HTTP de biblioteca e não de navegador |
| Sessão | sem cookies de desafio resolvido, sessão nova a cada acesso |

### Estratégias, da mais simples à mais robusta

**1. Usar um navegador real, não um cliente HTTP.** Bibliotecas como `requests` têm impressão TLS e HTTP diferente da de um navegador e são barradas logo. Playwright com Chromium já elimina esse sinal.

**2. Rodar com interface.** O modo headless tem diferenças detectáveis. Em servidor sem tela, o projeto rodou o navegador com interface dentro de um display virtual (`xvfb-run`).

**3. Ajustar o contexto do navegador para parecer coerente:**

```python
context = await p.chromium.launch_persistent_context(
    user_data_dir=perfil,
    headless=False,
    locale="pt-BR",
    timezone_id="America/Sao_Paulo",
    geolocation={"latitude": lat, "longitude": lon},  # coerente com a região coletada
    permissions=["geolocation"],
    args=["--disable-blink-features=AutomationControlled"],
)
```

**4. Mascarar propriedades de automação** com um script injetado antes de qualquer código da página (`page.add_init_script`). O padrão é redefinir `navigator.webdriver`, preencher `navigator.plugins` e `navigator.languages` e criar o objeto `window.chrome`. Bibliotecas de *stealth* para Playwright e Puppeteer fazem isso de forma mais completa.

**5. Reaproveitar uma sessão que já passou no desafio.** Exportar os cookies de uma navegação humana e injetá-los no contexto automatizado (`context.add_cookies`). Funciona até a sessão expirar.

**6. Variar o ritmo.** Esperar um intervalo aleatório entre acessos (o projeto usou 2,5 a 5,5 s) em vez de um valor fixo. Além de imitar uma pessoa, reduz a carga no servidor.

**7. Começar limpo a cada recurso.** Na via A, cada loja abria um perfil novo e o apagava no fim. Isso evita que um bloqueio "contamine" as lojas seguintes.

**8. Distribuir.** Vários containers em paralelo, cada um com sua lista. Se for usar IPs diferentes, prefira proxies residenciais. IPs de datacenter são os primeiros a serem barrados.

**9. Deixar o humano gerar a sessão e a máquina fazer o resto.** Quando as técnicas acima param de funcionar, o operador navega normalmente e um **proxy local** ([via B](proxy-navegador.md)) ou uma **conexão ao navegador dele** ([via C](sessao-assistida.md)) captura as respostas. Toda requisição sai do navegador real, com cookies, tokens e impressão de rede legítimos.

**10. Reproduzir requisições a partir de um molde capturado.** Variante da estratégia 9 usada na via B: o proxy guarda **uma** requisição real (URL, cabeçalhos, query) e um script no próprio navegador repete essa requisição trocando só o ID. Como a chamada parte da página aberta, ela herda a sessão válida.

### Como saber que foi bloqueado

O bloqueio nem sempre é um erro 403. Fique atento a:

- status 200 com corpo vazio ou com uma página HTML de desafio no lugar do JSON;
- redirecionamento para outra URL (o projeto verificava se a URL final ainda continha o ID da loja);
- respostas que chegam sem os campos de sempre;
- queda brusca na taxa de arquivos salvos por minuto (o relatório do `entrypoint.sh` mostra isso).

## 6. Problemas comuns

1. **A requisição copiada funciona no navegador mas falha no script.** Falta um valor de sessão. Compare os cabeçalhos um a um e veja quais cookies a página define antes da chamada (aba Application).
2. **Funcionava ontem e hoje não.** Tokens expiraram ou a proteção mudou. Recapture a sessão e reavalie qual estratégia ainda funciona. Mantenha mais de uma via de coleta pronta.
3. **A query GraphQL mudou.** O front-end foi atualizado. Capture a query nova pelo Network. Na via B o molde é capturado a cada sessão, o que evita esse problema.
4. **HTTP/2 quebra a interceptação.** Alguns proxies lidam mal com multiplexação e cabeçalhos do HTTP/2. Forçar HTTP/1.1 no proxy resolve.

## 7. Referências

- [Chrome DevTools: Network](https://developer.chrome.com/docs/devtools/network)
- [Playwright: BrowserContext](https://playwright.dev/python/docs/api/class-browsercontext)
- [Playwright: add_init_script](https://playwright.dev/python/docs/api/class-page#page-add-init-script)
- [GraphQL: Queries](https://graphql.org/learn/queries/)
- [Introdução ao robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro?hl=pt-br)
- [Visão geral do Pi-Delivery](index.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
