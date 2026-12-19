# Via B: Proxy no Navegador

Coleta híbrida: o operador navega com o próprio navegador, um proxy local (`mitmproxy`) intercepta as respostas da API e um **bookmarklet** dispara as requisições de várias lojas de uma vez. Todo o tráfego sai de uma sessão humana real, o que torna a via resistente a bloqueios.

Foi a via principal do projeto depois que a automação em lote passou a ser barrada.

---

## 1. Introdução

```mermaid
flowchart LR
    N["Navegador do operador<br/>(proxy 127.0.0.1:8080)"] <-->|"HTTPS"| P["mitmproxy<br/>+ coleta_mitm.py"]
    P <--> S["Servidores<br/>da plataforma"]
    P -->|"2 respostas por loja"| O[("output/&lt;id&gt;.json")]
    B["Bookmarklet"] -->|"roda dentro da página"| N
```

O `mitmproxy` fica entre o navegador e a internet. Com o certificado dele instalado, ele consegue ler o tráfego HTTPS. O addon `coleta_mitm.py` inspeciona cada resposta e guarda as que interessam.

Há dois bookmarklets, que correspondem a dois modos de uso:

| Bookmarklet | O que faz | Vantagem |
|---|---|---|
| **Disparo de requisições** | Na página de listagem, lê os IDs das lojas e chama a API de cada uma usando um molde capturado pelo proxy | Rápido: não abre nenhuma página |
| **Abertura sincronizada** | Abre cada loja em uma aba, espera o proxy confirmar que salvou e fecha a aba | Mais natural: é a própria página que faz as requisições |

## 2. Pré-requisitos

- `pip install mitmproxy`.
- Extensão de gerenciamento de proxy no navegador (por exemplo, FoxyProxy) para ligar e desligar o proxy com um clique.
- Pop-ups permitidos no site, para a abertura sincronizada.

## 3. Configuração

### Proxy e certificado

1. Inicie o proxy forçando HTTP/1.1 e em modo silencioso:

    ```bash
    mitmdump -s src/coleta_mitm.py --set http2=false -q
    ```

    Forçar HTTP/1.1 evita problemas do proxy com a multiplexação e os cabeçalhos do HTTP/2.

2. Na extensão de proxy, crie um perfil para `127.0.0.1:8080` e ative.
3. Com o proxy ligado, acesse `http://mitm.it`, baixe o certificado do seu sistema e instale-o como **Autoridade de Certificação Raiz Confiável** no navegador.

!!! warning "Certificado raiz"
    Um certificado raiz instalado permite ler **todo** o tráfego HTTPS daquele navegador. Use um perfil de navegador exclusivo para a coleta e remova o certificado quando o projeto terminar.

### Bookmarklets

1. Pegue o script em `scripts/` (comece copiando da linha com `javascript:`).
2. Minifique-o em um minificador de JavaScript.
3. Crie um favorito e cole o código minificado no campo de URL. Ele precisa começar com `javascript:`.

## 4. Utilização

### Modo disparo

1. Ligue o proxy e a extensão.
2. **Abra uma loja qualquer.** Isso faz o site gerar uma requisição real de informações e outra de catálogo, que o proxy guarda como **molde** (URL, cabeçalhos e query).
3. Volte à listagem, busque pela palavra-chave e role a página para carregar as lojas.
4. Clique no favorito. O script:
    1. pede o molde ao proxy por uma rota local;
    2. lê os IDs das lojas nos links visíveis;
    3. para cada loja, repete as duas requisições do molde trocando só o ID;
    4. espera um intervalo aleatório entre lojas.
5. O proxy intercepta as respostas e salva um JSON por loja.

### Modo abertura sincronizada

1. Proxy ligado, listagem carregada.
2. Clique no favorito. Para cada loja, o script abre uma aba e pergunta ao proxy, a cada 500 ms, se aquela loja já foi salva. Quando a resposta é "concluído" (ou depois de 15 s), fecha a aba e passa para a próxima.
3. Mantenha a aba da listagem em primeiro plano. Navegadores reduzem a atividade de abas em segundo plano.

```mermaid
sequenceDiagram
    participant Op as Operador
    participant BM as Bookmarklet
    participant Nav as Navegador
    participant Px as Proxy (addon)
    participant Srv as Plataforma

    Op->>Nav: Abre uma loja (gera o molde)
    Nav->>Srv: Requisições reais
    Srv-->>Px: Respostas
    Px->>Px: Guarda molde e salva a loja
    Op->>BM: Clica no favorito na listagem
    loop Para cada loja
        BM->>Px: GET /status-extracao?id=<id>
        BM->>Nav: Abre aba da loja
        Nav->>Srv: Informações + catálogo
        Srv-->>Px: Respostas
        Px->>Px: Junta as duas e grava <id>.json
        BM->>Px: GET /status-extracao?id=<id>
        Px-->>BM: {"status": "concluido"}
        BM->>Nav: Fecha a aba
    end
```

## 5. Exemplos

### Addon do mitmproxy

O addon guarda as respostas por loja e só grava quando as duas chegam:

```python
from mitmproxy import http
import json, os, re

class ColetorPiDelivery:
    def __init__(self):
        self.pasta = "output"
        os.makedirs(self.pasta, exist_ok=True)
        self.pendentes = {}       # id -> {"informacoes_loja": ..., "catalogo_loja": ...}
        self.concluidos = set()

    def _registrar(self, loja_id, chave, conteudo):
        item = self.pendentes.setdefault(loja_id, {"informacoes_loja": None, "catalogo_loja": None})
        item[chave] = conteudo
        if item["informacoes_loja"] is not None and item["catalogo_loja"] is not None:
            with open(os.path.join(self.pasta, f"{loja_id}.json"), "w", encoding="utf-8") as f:
                json.dump(item, f, indent=4, ensure_ascii=False)
            self.concluidos.add(loja_id)
            del self.pendentes[loja_id]

    def request(self, flow: http.HTTPFlow):
        # Rota "falsa": o proxy responde sem repassar ao servidor
        if "status-extracao" in flow.request.pretty_url:
            m = re.search(r"id=([\w\-]+)", flow.request.pretty_url)
            status = "concluido" if m and m.group(1) in self.concluidos else "pendente"
            flow.response = http.Response.make(
                200, json.dumps({"status": status}).encode(), {"Content-Type": "application/json"}
            )

    def response(self, flow: http.HTTPFlow):
        if not flow.response or flow.error:
            return
        url = flow.request.pretty_url

        if "/api/graphql" in url and flow.request.method == "POST":
            corpo = json.loads(flow.request.text or "{}")
            loja_id = corpo.get("variables", {}).get("lojaId")
            if loja_id:
                self._registrar(loja_id, "informacoes_loja", json.loads(flow.response.text))

        m = re.search(r"/api/loja/([\w\-]+)/catalogo", url)
        if m and flow.response.status_code == 200:
            self._registrar(m.group(1), "catalogo_loja", json.loads(flow.response.text))

addons = [ColetorPiDelivery()]
```

Dois detalhes importantes:

- **Rota falsa no domínio do site.** O bookmarklet chama `https://plataforma.example/status-extracao`. Como a URL é do mesmo domínio da página, não há bloqueio de CORS. O proxy responde antes de a requisição sair para a internet. É um canal de comunicação entre a página e o Python sem precisar de servidor extra. O modo disparo usa o mesmo truque para entregar o molde ao bookmarklet.
- **Identificar a loja em cada resposta.** No GraphQL o ID está no **corpo da requisição** (`variables`). No catálogo, está no **caminho da URL**. Vale conferir também um trecho da query, para não confundir com outras chamadas à mesma rota.

### Bookmarklet de disparo (estrutura)

```javascript
javascript:(async () => {
  const molde = await (await fetch('/molde-proxy')).json();   // rota falsa servida pelo proxy
  if (!molde.graphql) { alert('Abra uma loja primeiro para gerar o molde.'); return; }

  const ids = [...new Set(
    [...document.querySelectorAll('a[href*="/loja/"]')]
      .map(a => a.href.split('?')[0].split('/').pop())
      .filter(id => id.length > 20)
  )];

  for (const id of ids) {
    const url = new URL(molde.graphql.url);
    url.searchParams.delete('latitude');                       // ver engenharia reversa, passo 3
    url.searchParams.delete('longitude');

    await fetch(url, {
      method: 'POST',
      headers: { ...molde.graphql.headers, 'content-type': 'application/json' },
      body: JSON.stringify({ query: molde.graphql.query, variables: { lojaId: id } }),
    });
    await fetch(`/api/loja/${id}/catalogo`, { headers: molde.catalogo.headers });

    await new Promise(r => setTimeout(r, 2500 + Math.random() * 2000));
  }
})();
```

## 6. Problemas comuns

1. **O navegador recusa as páginas com erro de certificado.** O certificado do `mitmproxy` não está instalado como raiz confiável, ou foi instalado no sistema e o navegador usa um repositório próprio (caso do Firefox). Instale no lugar certo e reinicie o navegador.
2. **O proxy vê o tráfego mas não salva nada.** Só uma das duas respostas chegou e a loja ficou em `pendentes`. Recarregue a página da loja (`F5`) para disparar as duas requisições de novo.
3. **O bookmarklet diz que não há molde.** Nenhuma loja foi aberta desde que o proxy subiu. Abra uma loja e rode de novo.
4. **Pop-up bloqueado na abertura sincronizada.** Permita pop-ups para o site e rode de novo.
5. **Abas param de carregar no meio da fila.** A aba principal saiu de foco. Mantenha-a em primeiro plano.
6. **Erros estranhos de protocolo.** Confirme que o proxy foi iniciado com `--set http2=false`.

## 7. Referências

- [Documentação do mitmproxy](https://docs.mitmproxy.org/stable/)
- [mitmproxy: addons](https://docs.mitmproxy.org/stable/addons/overview/)
- [Bookmarklets (MDN)](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Schemes/javascript)
- [Engenharia reversa e estratégias contra bloqueio](engenharia-reversa.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
