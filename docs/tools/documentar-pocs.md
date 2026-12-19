# Como documentar POCs?

Guia para transformar o repositório de um projeto conceito (POC) em documentação no `pi-lib`. É o modelo usado em [Pi-Importadora](../poc/piimportadora/index.md), [Pi-Delivery](../poc/pidelivery/index.md) e [Pi-Editais](../poc/pieditais/index.md).

O objetivo de uma página de POC não é descrever o código. É permitir que outra pessoa da Pi Júnior **entenda as decisões, reproduza o projeto e reaproveite a solução** em outro contexto, sem expor quem contratou o trabalho.

---

## 1. Introdução

### O que mudou no padrão

As primeiras POCs eram uma página única que misturava instalação, arquitetura e código. O padrão atual mudou em quatro pontos:

| Antes | Agora | Por quê |
|---|---|---|
| Uma página por projeto | Uma **pasta** com visão geral + um guia por arquitetura ou etapa | Cada guia fica curto e pode ser lido de forma independente |
| Nome do cliente ou da plataforma no título | Codinome no formato **Pi-&lt;Nome&gt;** | O `pi-lib` é público. A documentação não pode expor clientes nem criar risco para eles. |
| Prompts resumidos | Prompts **na íntegra**, com o porquê de cada bloco | Prompt é o código-fonte da parte de IA. Sem ele não dá para reproduzir. |
| Só o caminho feliz | Seções de **problemas comuns** e **lições e melhorias**, com os defeitos encontrados no código | O que deu errado é o conhecimento mais valioso para o próximo projeto |

### Estrutura de uma POC

```text
docs/poc/pi<nome>/
├── index.md                # visão geral (sempre)
├── <arquitetura-ou-etapa>.md
├── <arquitetura-ou-etapa>.md
└── tratamento-com-ia.md    # sempre que houver LLM
```

| POC | Guias além do `index.md` |
|---|---|
| Pi-Importadora | `webhook-e-estados`, `tratamento-com-ia`, `dados-e-dashboard` |
| Pi-Delivery | `engenharia-reversa`, `automacao-em-lote`, `proxy-navegador`, `sessao-assistida`, `etl`, `tratamento-com-ia` |
| Pi-Editais | `extracao-de-pdf`, `tratamento-com-ia`, `revisao-e-geracao` |

**Como dividir em guias:** um guia por **arquitetura alternativa** (três formas de coletar dados viram três guias) ou por **etapa da esteira** (extração → IA → revisão). Se um guia passar de umas 400 linhas, provavelmente são dois.

## 2. Pré-requisitos

- Acesso ao repositório da POC e permissão para documentá-la.
- O ambiente do `pi-lib` funcionando ([MkDocs](docs.md)).
- Tempo para **ler o código inteiro**, não só o README. Os READMEs de POC costumam estar desatualizados ou otimistas.

## 3. Configuração

### Nome e pasta

- Codinome: **Pi-&lt;Nome&gt;**, descrevendo o domínio e não o cliente (`Pi-Delivery`, `Pi-Editais`).
- Pasta: `docs/poc/pi<nome>/`, sem hífen e em minúsculas (`pidelivery`, `pieditais`).
- Título da visão geral: `# <Tipo de projeto>: Pi-<Nome>` (`# Chatbot: Pi-Importadora`).
- No menu: `<Tipo> - Pi <Nome>`, com subitens.

### Branch

```bash
git switch master && git pull
git switch -c docs/pi<nome>
```

### O modelo de cada página

Toda página segue as 7 seções do [padrão de documentos](docs.md#14-padrao-recomendado-para-documentos), adaptadas a POCs:

```markdown
# Título da página

Uma ou duas frases: o que esta parte faz e por que existe.

---

## 1. Introdução
O problema, um diagrama Mermaid e uma tabela de componentes ou decisões.

## 2. Pré-requisitos
Bibliotecas, contas, chaves e leituras recomendadas no pi-lib.

## 3. Configuração
Estrutura de pastas, variáveis de ambiente, trechos de configuração.

## 4. Utilização
Como rodar e como funciona por dentro, em subseções numeradas.

## 5. Exemplos
Código comentado, exemplos de entrada e saída, variações úteis.

## 6. Problemas comuns
Lista numerada: **sintoma.** causa e solução.

## 7. Referências
Documentação oficial e páginas relacionadas do pi-lib.

---
*Documentação mantida pela Diretoria de Projetos/TI.*
```

`tratamento-com-ia.md` ganha uma seção extra, **7. Lições e melhorias**, e as referências passam para a 8.

## 4. Utilização

### Passo 1: ler o projeto e mapear

Antes de escrever, responda por escrito:

1. Qual problema a POC resolve e para quem?
2. Quais são as etapas ou arquiteturas? Desenhe o fluxo.
3. Onde entra a IA? Liste cada chamada: prompt, parâmetros, formato de saída, validação.
4. Que decisões foram tomadas e por quê?
5. O que está quebrado, incompleto ou arriscado?

Ler o código com essas perguntas já revela defeitos. Nas POCs documentadas até agora, a leitura encontrou placeholders que nunca eram substituídos, categorias com caracteres trocados, colunas gravadas que não existiam no modelo e formulários que trocavam valores sem avisar.

### Passo 2: anonimizar

O `pi-lib` é público. Antes de escrever qualquer frase, separe o que é do cliente do que é conhecimento da Pi Júnior.

| Remova sempre | Substitua por |
|---|---|
| Nome do cliente, razão social, marca, logo | Codinome Pi-&lt;Nome&gt; ou "o cliente" |
| Nome de plataformas de terceiros que foram alvo do projeto | "uma plataforma de delivery", "o site-alvo" |
| Telefones, e-mails, endereços, CNPJ | `+5511999999999`, `contato@exemplo.example` |
| URLs, rotas e nomes de campos de APIs de terceiros | `plataforma.example`, `/api/loja/<id>`, `lojaId` |
| Nomes de órgãos, pessoas, lojas e clientes reais | "PREFEITURA DE CIDADE EXEMPLO", "Loja A" |
| Nome do repositório interno quando ele revela o cliente | "Repositório interno do Pi-&lt;Nome&gt; (privado)" |
| Chaves de API, tokens, `.env` | `<sua-chave>` |
| Dados reais coletados ou processados | Dados fictícios ou números agregados |

**O que fica, de forma genérica:** técnicas, estratégias, arquitetura, prompts (escritos pela Pi Júnior), decisões e lições. No Pi-Delivery, por exemplo, as estratégias de engenharia reversa e contra bloqueio continuam documentadas, mas descritas para "um site que carrega dados por API", sem identificar a plataforma.

**Atenção a vazamentos indiretos:**

- exemplos dentro de prompts e de `Field(description=...)` costumam citar casos reais do cliente;
- templates HTML e PDF carregam identidade visual e contatos;
- logs, relatórios de custo e arquivos de exemplo trazem nomes reais;
- alterações locais não commitadas podem conter ajustes para um cliente específico. Documente a versão commitada.

### Passo 3: escrever a visão geral (`index.md`)

Elementos obrigatórios:

1. **Aviso de anonimização** em um bloco `!!! note`.
2. **O problema**, em linguagem de negócio.
3. **Diagrama da esteira ou arquitetura** em Mermaid.
4. **Tabela de decisões de projeto** (decisão | motivo).
5. **Estrutura de pastas** e passos para rodar.
6. **Tabela de guias**, com um link e uma linha para cada página.
7. **Como reutilizar**: o que trocar para aplicar a solução em outro domínio.
8. **Tabela de problemas comuns** apontando para o guia que resolve cada um.

### Passo 4: escrever os guias

- **Diagrama primeiro.** Todo guia abre com um `flowchart`, `sequenceDiagram` ou `stateDiagram` do que ele cobre.
- **Código real, simplificado.** Copie do repositório, remova o que for ruído (logs, prints, imports óbvios) e anonimize os identificadores. Não invente comportamento que o código não tem.
- **Explique o porquê.** Depois de cada bloco de código ou prompt, diga o que ele resolve.
- **Tabelas para comparar** (vias de coleta, tipos de resposta, estados, rotas).
- **Links para o Aprofundamento** quando um conceito tiver página própria (memória, agentes, avaliação, extração).

### Passo 5: documentar a parte de IA

`tratamento-com-ia.md` é a página mais importante da POC. Ela deve ter:

| Seção | Conteúdo |
|---|---|
| Visão da pipeline | Diagrama do texto de entrada até a saída gravada |
| Tabela de chamadas | Agente/função, prompt, formato de saída, temperatura, limite de tokens |
| Decisões | Por que uma chamada por item, por que JSON, por que aquela temperatura |
| **Prompts na íntegra** | Em bloco `text`, sem cortar regras. Depois, o papel de cada bloco ou regra. |
| Chamada e validação | O código da chamada e como a resposta é convertida e validada (Pydantic) |
| Pós-processamento | O que o código faz com a resposta antes de gravar ou mostrar |
| Robustez | Checkpoint, retomada, fallback, novas tentativas |
| Custo | Tokens de entrada e saída por chamada, de logs reais (só números agregados) |
| Problemas comuns | Defeitos encontrados, com a correção |
| Lições e melhorias | O que mudaria numa próxima versão e como medir a qualidade |

### Passo 6: transformar defeitos em lições

Todo defeito encontrado vira um item em **Problemas comuns**, no formato:

```markdown
1. **Sintoma que a pessoa vê.** Causa no código, em uma ou duas frases. Correção.
```

Sem tom de culpa: uma POC existe para testar hipóteses, e defeitos são esperados. O que importa é que a próxima equipe não os repita.

Números só entram se vierem do projeto (logs, relatórios). Exemplos inventados devem ser marcados como "(números ilustrativos)" ou "(dados fictícios)".

### Passo 7: integrar ao site

1. Adicione a pasta ao `nav` do `mkdocs.yml`, dentro de **Projetos Conceito**:

    ```yaml
    - Projetos Conceito:
        - Chatbots - Pi Importadora:
            - Visão geral: poc/piimportadora/index.md
            - Webhook e estados: poc/piimportadora/webhook-e-estados.md
    ```

2. Atualize as referências que listam as POCs:

    | Arquivo | Onde |
    |---|---|
    | `docs/index.md` | Linha "Ver exemplos de projetos" |
    | `README.md` | Linha "Projetos conceito" |
    | `docs/aprofundamento/index.md` | Tabela de temas |
    | `docs/tools/docs.md` | Árvores de pastas de exemplo |
    | Páginas do Aprofundamento ligadas ao tema | Seção "Veja também" |

3. Se a POC substituir uma página antiga, apague a antiga e procure links quebrados:

    ```bash
    grep -rn "poc/nome-antigo" docs README.md mkdocs.yml
    ```

### Passo 8: verificar

```bash
mkdocs build --strict          # o mesmo teste do deploy
mkdocs serve                   # leitura no navegador, inclusive dos diagramas
```

E procure vazamentos com os termos do cliente:

```bash
grep -rniE "nome-do-cliente|marca|dominio-real|telefone" docs README.md mkdocs.yml
```

O resultado precisa ser vazio.

## 5. Exemplos

### Bloco de anonimização

```markdown
!!! note "Sobre a anonimização"
    A plataforma de origem, as rotas e os nomes de campos foram substituídos por nomes
    genéricos. O que importa aqui é **a estratégia**, que vale para qualquer site com
    dados carregados por API.
```

### Tabela de decisões

```markdown
| Decisão | Motivo |
|---|---|
| **Revisão humana obrigatória** | O resumo vai para decisões com dinheiro e prazo. A IA faz o rascunho, uma pessoa assina. |
| **Temperatura 0** | A mesma entrada deve dar a mesma classificação. |
```

### Prompt documentado

````markdown
```text
Você é o classificador de intenções...
REGRAS DE RESPOSTA:
1. Responda APENAS com o nome exato da categoria.
```

O que faz esse prompt funcionar:

- **Cada categoria tem definição e exemplos.** O modelo decide pelo critério, não pelo nome.
- **Saída de uma palavra** com `max_tokens=30`: barato e fácil de validar.
````

### Problema comum

```markdown
1. **O bot confirma uma compra que o cliente não pediu.** O prompt usa `{client_message}`,
   mas o código só substitui `{mensagem}`, então o classificador nunca vê a mensagem.
   Use o mesmo nome nos dois lugares e torne a categoria padrão a menos arriscada.
```

### Checklist final

- [ ] Pasta `docs/poc/pi<nome>/` com `index.md` e um guia por arquitetura ou etapa
- [ ] Todas as páginas com as 7 seções e o rodapé
- [ ] Nenhuma referência ao cliente, a plataformas-alvo, a pessoas ou a dados reais
- [ ] Prompts na íntegra, com explicação
- [ ] Diagramas Mermaid em todas as páginas
- [ ] Defeitos encontrados documentados em "Problemas comuns" ou "Lições e melhorias"
- [ ] Números reais só agregados. Fictícios marcados como tal.
- [ ] `mkdocs.yml`, `README.md`, `docs/index.md`, `docs/aprofundamento/index.md` e `docs/tools/docs.md` atualizados
- [ ] `mkdocs build --strict` sem avisos e `grep` de vazamento vazio
- [ ] Pull Request aberto a partir de `docs/pi<nome>`

## 6. Problemas comuns

1. **O build quebra com link inválido.** `--strict` transforma links quebrados em erro. Links entre páginas usam caminho relativo ao arquivo (`../pidelivery/index.md`), e âncoras usam o título sem acentos e com hífens (`#7-licoes-e-melhorias`).
2. **O diagrama não aparece.** O bloco precisa ser ` ```mermaid `. Rótulos com caracteres especiais vão entre aspas (`A["texto (com parênteses)"]`), e `<` e `>` em rótulos viram `&lt;` e `&gt;`.
3. **A documentação descreve o que o README diz, não o que o código faz.** Sempre confira no código. Se algo do README não existe no código, não documente como funcionalidade.
4. **Um termo do cliente passou no `grep`.** Procure também por variações: sigla, nome com e sem acento, domínio, nome de arquivo (`cliente_icon.jpg`), nome de pasta e exemplos em prompts.
5. **A página ficou um despejo de código.** Cada bloco de código precisa de uma frase antes (o que é) e de uma explicação depois (por que é assim). Se não há nada a explicar, o bloco provavelmente não precisa estar ali.

## 7. Referências

- [Manual de Documentação (MkDocs)](docs.md)
- [Material for MkDocs: Admonitions](https://squidfunk.github.io/mkdocs-material/reference/admonitions/)
- [Mermaid: sintaxe](https://mermaid.js.org/intro/syntax-reference.html)
- POCs no padrão: [Pi-Importadora](../poc/piimportadora/index.md), [Pi-Delivery](../poc/pidelivery/index.md), [Pi-Editais](../poc/pieditais/index.md)

---
*Documentação mantida pela Diretoria de Projetos/TI.*
