# Via A: Automação em Lote

Coleta automática e sem supervisão: um orquestrador Bash percorre os estados, sobe 4 containers Docker por lote e cada container abre as lojas com Playwright, captura as respostas da API e salva um JSON por loja.

É a via de maior escala e a primeira a ser tentada. Também é a mais exposta a bloqueios, porque o navegador é automatizado.

---

## 1. Introdução

A via A tem quatro componentes, um dentro do outro:

| Componente | Arquivo | Papel |
|---|---|---|
| Extrator de links | `scripts/extrator_link.py` | Converte as respostas de listagem em links por estado e divide em 4 partes |
| Orquestrador | `rodar_scrappers_lote.sh` | Percorre estados e lotes, sobe e derruba os containers, organiza a saída, notifica |
| Laço de resiliência | `entrypoint.sh` | Dentro de cada container, roda o coletor até atingir a meta ou o limite de ciclos |
| Coletor | `src/coleta_detalhes_api.py` | Abre cada loja, intercepta as duas respostas e grava o JSON |

```mermaid
flowchart TD
    A["input/page_json/<br/>links_&lt;uf&gt;-&lt;n&gt;.json"] -->|"extrator_link.py"| B["input/page_links/&lt;uf&gt;/<br/>links_&lt;uf&gt;-&lt;n&gt;_1..4.txt"]
    B --> C["rodar_scrappers_lote.sh"]
    C -->|"para cada estado e lote"| D["docker compose up"]
    D --> E1["scraper_01"]
    D --> E2["scraper_02"]
    D --> E3["scraper_03"]
    D --> E4["scraper_04"]
    E1 & E2 & E3 & E4 -->|"entrypoint.sh → coleta_detalhes_api.py"| F[("output/json_&lt;uf&gt;/")]
    F -->|"docker compose down<br/>move para loteN/"| G[("output/json_&lt;uf&gt;/loteN/")]
    C -.->|"status"| T["Telegram"]
```

## 2. Pré-requisitos

- Docker e Docker Compose ([guia](../../tools/docker-compose.md)).
- Python 3.11 com `playwright` para testes locais e `playwright install chromium`.
- Em servidor sem interface gráfica: `xvfb` (já incluído na imagem).
- Opcional: bot do Telegram para notificações.

## 3. Configuração

### Fase 0: descoberta

Salve as respostas da página de listagem de lojas de cada região (ver [engenharia reversa, passo 4](engenharia-reversa.md#passo-4-descobrir-a-lista-de-recursos)) em `input/page_json/`, com o nome `links_<uf>-<n>.json`. Por exemplo, `links_mg-1.json`.

O extrator:

1. lê as seções e os cards de lista de lojas;
2. **descarta lojas fora das categorias-alvo** (Carnes, Brasileira, Marmita, Italiana, Cozinha Rápida, Saudável);
3. monta o link de cada loja com o `slug` e o ID;
4. remove duplicados preservando a ordem;
5. grava em `input/page_links/<uf>/` e divide em 4 arquivos (`_1` a `_4`), um por container.

### Imagem Docker

A imagem é mínima: Python slim, `xvfb`, o Chromium do Playwright, o coletor e o `entrypoint.sh`.

```dockerfile
FROM python:3.11-slim
RUN apt-get update && apt-get install -y xvfb xauth && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN playwright install chromium --with-deps
COPY src/coleta_detalhes_api.py entrypoint.sh ./
CMD ["./entrypoint.sh"]
```

### docker-compose

Quatro serviços iguais. Cada um recebe sua parte da lista pelas variáveis `UF_ATUAL` e `GRUPO_LINKS`, exportadas pelo orquestrador:

```yaml
services:
  scraper_01:
    build: .
    container_name: scraper_01
    environment:
      - CONTAINER_NAME=scraper_01
      - ALVO_META=${ALVO_META:-25}
      - ARQUIVO_LINKS=/app/input/page_links/${UF_ATUAL}/${GRUPO_LINKS}_1.txt
      - PASTA_DESTINO=/app/output/json_${UF_ATUAL}
    volumes:
      - ./input/page_links:/app/input/page_links
      - ./output:/app/output
    deploy:
      resources:
        limits: { cpus: "2.0", memory: 1G }
    restart: on-failure
  # scraper_02..04 idênticos, mudando o sufixo _2.._4
```

O limite de 1 GB por container evita que um Chromium com vazamento de memória derrube o servidor.

## 4. Utilização

```bash
docker compose build
nohup ./rodar_scrappers_lote.sh > execucao.log 2>&1 &

tail -f execucao.log        # progresso do orquestrador
docker compose logs -f      # logs dos containers
```

Para interromper:

```bash
pkill -f rodar_scrappers_lote.sh
docker compose down
```

Para testar o coletor fora do Docker:

```bash
python src/coleta_detalhes_api.py ./input/page_links/mg/teste.txt ./output/json_mg
# em servidor sem tela: xvfb-run python src/coleta_detalhes_api.py ...
```

### Orquestrador

Para cada pasta de estado e para cada grupo de links, o orquestrador:

1. exporta `UF_ATUAL` e `GRUPO_LINKS` e roda `docker compose up -d`;
2. espera os 4 containers em paralelo com `docker wait` e notifica o resultado de cada um;
3. roda `docker compose down`;
4. move os JSON e relatórios para `output/json_<uf>/lote<N>/`.

Separar a saída em lotes facilita reprocessar só uma parte e saber de onde cada arquivo veio.

### Laço de resiliência

O coletor pode cair por bloqueio, timeout ou falta de memória. Em vez de tratar cada falha dentro do Python, o `entrypoint.sh` simplesmente **roda de novo**:

```bash
while true; do
    QTD_ATUAL=$(find "$PASTA_OUTPUT" -maxdepth 1 -name "${NOME_CONTAINER}_*.json" | wc -l)
    [ "$QTD_ATUAL" -ge "$ALVO_ARQUIVOS" ] && break       # meta atingida
    [ "$EXECUCOES" -ge "$LIMITE_CICLOS" ] && break       # evita laço infinito
    EXECUCOES=$((EXECUCOES + 1))

    xvfb-run -a --server-args="-screen 0 1280x800x24" \
        python coleta_detalhes_api.py "$LINKS_TXT" "$PASTA_OUTPUT"
    STATUS=$?

    [ $STATUS -eq 2 ] && break                           # não há links pendentes
    [ $STATUS -ne 0 ] && sleep 5 || sleep 2
done
```

Isso funciona porque o coletor é **idempotente**: na partida, ele lê os JSON já salvos e pula as lojas coletadas. O código de saída `2` é o sinal combinado de "nada mais a fazer". No fim, o script grava um relatório com total capturado, ciclos, tempo e arquivos por minuto.

### Coletor

Para cada loja pendente:

1. cria um contexto de navegador com perfil novo, geolocalização da capital do estado e ajustes contra detecção ([estratégias 2 a 5](engenharia-reversa.md#estrategias-da-mais-simples-a-mais-robusta));
2. bloqueia imagens, mídia, fontes e CSS para economizar banda e tempo;
3. registra um ouvinte de respostas que guarda as duas respostas de interesse;
4. espera um intervalo aleatório e abre a página;
5. confere se a URL final ainda é a da loja (se não for, a loja não existe mais);
6. espera um elemento da página que indica carregamento completo;
7. se o catálogo não chegou, recarrega uma vez;
8. salva `<container>_<id>.json` e apaga o perfil.

## 5. Exemplos

Bloqueio de recursos pesados e captura das respostas:

```python
async def bloquear(route, request):
    if request.resource_type in ["image", "media", "font", "stylesheet"]:
        await route.abort()
    else:
        await route.continue_()

async def capturar(response):
    url = response.url
    if f"/api/loja/{loja_id}/catalogo" in url and response.request.method == "GET":
        dados["catalogo_loja"] = await response.json()
    if "/api/graphql" in url:
        corpo = await response.json()
        if corpo.get("data"):
            dados["informacoes_loja"] = corpo

await page.route("**/*", bloquear)
page.on("response", capturar)
await asyncio.sleep(random.uniform(2.5, 5.5))
await page.goto(url, wait_until="domcontentloaded", timeout=90_000)
```

Retomada a partir do que já está em disco:

```python
def obter_ids_ja_coletados(pasta):
    ids = set()
    for nome in os.listdir(pasta):
        if nome.endswith(".json"):
            with open(os.path.join(pasta, nome), encoding="utf-8") as f:
                url = json.load(f).get("url_original", "")
            if url:
                ids.add(url.rstrip("/").split("/")[-1])
    return ids
```

## 6. Problemas comuns

1. **Containers terminam rápido com poucos arquivos.** O site está barrando a automação. Veja a taxa de arquivos por minuto no relatório. Se caiu para perto de zero, troque para a [via B](proxy-navegador.md).
2. **Memória do servidor esgota.** Chromium acumula memória. Mantenha o limite por container e o perfil novo a cada loja.
3. **Laço infinito no container.** Sem `LIMITE_CICLOS`, uma lista com lojas que nunca carregam prenderia o container para sempre. O limite garante que o lote avança.
4. **Docker acumula lixo depois de muitas rodadas.** `docker system prune` remove containers parados e imagens sem nome. Os arquivos em `./output` não são afetados.
5. **Loja "não existe mais".** O link foi gerado há muito tempo e a loja saiu da plataforma. Gere a lista de novo na fase 0.

## 7. Referências

- [Playwright para Python](https://playwright.dev/python/)
- [Docker Compose](../../tools/docker-compose.md)
- [Engenharia reversa e estratégias contra bloqueio](engenharia-reversa.md)
- [Operação de automações](../../aprofundamento/ia/operacao-de-automacoes.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
