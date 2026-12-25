# Como entregar uma atividade do trainee

O caminho da entrega é o mesmo em todas as trilhas do trainee: a sua cópia do repositório, uma branch por módulo e um Pull Request. Este guia mostra o passo a passo, o modelo da nota e como é o retorno.

Nos comandos, troque:

| No lugar de | Escreva |
|---|---|
| `<trilha>` | O nome da trilha, como `git`, `github` ou `kanban` |
| `XX` | O número do módulo, como `01` |
| `<seu-nome>` | `nome-sobrenome`, em minúsculas e sem acentos |
| `<seu-usuario>` | O seu usuário do GitHub |

!!! info "A trilha tem a palavra final"
    Algumas trilhas usam outro nome de pasta ou de branch, ou pedem que um módulo continue o anterior. Quando o módulo ou o `README.md` da trilha disser algo diferente daqui, siga a trilha.

---

## 1. O caminho

É o mesmo que você fez no [pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino). Ainda não fez? Faça antes: ele guia cada passo, sem valer nota.

```mermaid
flowchart TB
    O[Repositório oficial<br/>upstream] -- 1: fork --> F[Seu fork<br/>origin]
    F -- 2: clone --> P[Pasta no seu<br/>computador]
    P -- 3: branch e commit --> P
    P -- 4: push --> F
    F -- 5: Pull Request --> O
```

??? question "Esqueceu o que é cada palavra?"
    | Palavra | O que é |
    |---|---|
    | Repositório | A pasta do projeto com todo o histórico de mudanças. |
    | Fork | A sua cópia do repositório oficial, na sua conta do GitHub. |
    | Clone | Baixar essa cópia para o seu computador. |
    | Branch | Uma linha de trabalho separada, para não mexer direto na `main`. |
    | Commit | Um ponto salvo no histórico, com uma mensagem que diz o que mudou. |
    | Push | Enviar os seus commits do computador para o GitHub. |
    | Pull Request (PR) | O pedido para a equipe revisar o seu trabalho e juntá-lo ao repositório oficial. |

### Uma vez por trilha

Crie o fork, na página do repositório oficial.

![Página de um repositório no GitHub com o botão Fork marcado](../img/entrega/gh-01-fork.png)

Já na página **do seu fork**, copie o endereço SSH.

![Menu do botão Code, com a aba SSH e o botão de copiar marcados](../img/entrega/gh-03-copiar-ssh.png)

```bash
cd ~/projetos
git clone git@github.com:<seu-usuario>/trainee-<trilha>.git
cd trainee-<trilha>
git remote add upstream git@github.com:Pijunior-TRAINEE/trainee-<trilha>.git
```

### A cada módulo

Crie a branch a partir do repositório oficial, para a entrega não levar junto o que é de outro módulo.

```bash
git fetch upstream
git switch -c feat/<trilha>-mXX-<seu-nome> upstream/main
# crie os arquivos da entrega e então:
git add entregas/<seu-nome>/
git commit -m "feat(<trilha>-mXX): adiciona entrega do módulo XX"
git push -u origin feat/<trilha>-mXX-<seu-nome>
```

??? info "Quando um módulo continua o anterior"
    Em algumas trilhas, como IA e parte de Web, um módulo usa o código do módulo de antes. Nesse caso, crie a branch nova a partir da anterior, e não de `upstream/main`:

    ```bash
    git switch -c feat/<trilha>-m02-<seu-nome> feat/<trilha>-m01-<seu-nome>
    ```

Por fim, abra o seu fork no GitHub, clique em **Compare & pull request**, confira se o destino é a `main` do repositório oficial, em `Pijunior-TRAINEE`, e preencha o modelo que aparece na tela.

![Tela de abertura do PR: base, para onde vai, e head, de onde vem](../img/entrega/gh-13-base-e-origem.png)

A entrega só existe depois que o Pull Request é aberto. Algo deu errado? Veja a tabela "Se algo der errado" do [pi-treino](https://github.com/Pijunior-TRAINEE/pi-treino#se-algo-der-errado).

---

## 2. O que entregar

| O quê | Padrão |
|---|---|
| Pasta | `entregas/<seu-nome>/<trilha>/modulo-XX/`, no seu fork |
| Branch | `feat/<trilha>-mXX-<seu-nome>` |
| Título do PR e dos commits | `feat(<trilha>-mXX): descrição curta` |
| Nota | `docs/nota-mXX.md`, no modelo abaixo |
| Resultado do desafio | `entregaveis/`, com o que o módulo pede |

```text
entregas/<seu-nome>/<trilha>/modulo-XX/
├── docs/nota-mXX.md
├── src/             # só se houver código
├── entregaveis/
├── pyproject.toml   # só se houver Python
└── README.md        # o que entregou e como rodar
```

!!! warning "Regras"
    - Não altere nada fora de `entregas/<seu-nome>/`.
    - Nunca crie uma pasta `.git` dentro da entrega: ela quebra o PR.
    - Nada de senhas, chaves ou `.env` em nenhum arquivo.
    - Nomes de arquivos em minúsculas, sem acentos e sem espaços (use hífen).

Os arquivos da entrega são criados por você: não há nada pronto para baixar. O `README.md` explica, em passos, como outra pessoa repete o que você fez e, se houver código, como rodar com `uv run`. O `.gitkeep` só serve para versionar uma pasta vazia e pode sair quando ela tiver arquivos.

!!! tip "Guardar a saída de um comando"
    Use `>`. Exemplo: `git log --oneline > historico.txt`. Se o desafio pedir um histórico Git, guarde a saída de `git log --graph --oneline --all` ou publique o repositório à parte e coloque o link na nota.

---

## 3. Modelo da nota

````markdown
# [Nome do módulo]: nota de [Seu Nome]

## Contexto
O que eu precisava resolver, em 2 ou 3 frases.

## O que eu fiz
As decisões principais, na ordem em que aconteceram.
Inclua trechos de código ou comandos importantes em blocos com a linguagem indicada.

## O que deu errado e como resolvi
Pelo menos um erro, dúvida ou beco sem saída, e como saí dele.

## Resposta à pergunta de pesquisa
Minha resposta, com minhas palavras.

**Fontes:**
- [Título da fonte](link)

## Como reproduzir
Passos para outra pessoa repetir meu resultado.

## Dúvidas que ficaram
O que ainda não está claro para mim.
````

- **Primeira pessoa e palavras suas:** não copie trechos das fontes; resuma e cite o link.
- **Curta:** de 1 a 2 páginas.
- **Mostre o processo**, com os erros: eles são a parte mais valiosa da nota.
- **Código em blocos** com a linguagem indicada (` ```python `, ` ```bash `).
- **Nada de segredos:** chaves, senhas e tokens nunca entram na nota nem no código.
- **Revise antes de enviar**, como se fosse outra pessoa tentando reproduzir.

### Um exemplo pronto

??? example "Veja uma nota preenchida"
    É sobre o pi-treino, que não vale nota, para você ver o tamanho e o tom:

    ````markdown
    # pi-treino: nota de Ana Souza

    ## Contexto
    Eu precisava enviar um arquivo para um
    repositório em que não tenho permissão de
    escrita.

    ## O que eu fiz
    Fiz o fork, clonei por SSH e criei a branch
    `feat/treino-ana-souza`. Depois do commit,
    enviei com `git push -u origin
    feat/treino-ana-souza` e abri o Pull Request.

    ## O que deu errado e como resolvi
    O clone respondeu `Permission denied
    (publickey)`. Eu tinha criado a chave SSH no
    PowerShell, e não no Ubuntu. Criei outra dentro
    do Ubuntu, cadastrei no GitHub e conferi com
    `ssh -T git@github.com`.

    ## Resposta à pergunta de pesquisa
    Pergunta: por que a chave SSH tem duas partes?
    A pública funciona como um cadeado, que posso
    entregar ao GitHub. A privada é a chave que abre
    esse cadeado e nunca sai do meu computador.
    Testei tirando a chave pública do GitHub: a
    conexão parou de funcionar.

    **Fontes:**
    - [Sobre o SSH, GitHub Docs](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/about-ssh)

    ## Como reproduzir
    1. Faça o fork do pi-treino e clone por SSH.
    2. Crie a branch, copie o modelo e faça o
       commit.
    3. Envie e abra o Pull Request para o
       repositório oficial.

    ## Dúvidas que ficaram
    O que acontece se duas pessoas mudarem o mesmo
    arquivo?
    ````

**Sem ideia do que contar?** O erro não precisa ser grande. Esquecer um `git add` ou enviar para o repositório errado já vale: conte como percebeu e como resolveu.

---

## 4. Como é o retorno

Não há nota numérica. Quem corrige olha a **completude** da entrega e deixa **comentários** sobre pontos específicos, como uma decisão bem justificada ou um erro que passou despercebido.

Antes de abrir o Pull Request, confira se a entrega está completa:

- [ ] Os critérios de pronto do desafio foram atendidos.
- [ ] A nota segue o modelo, com o que deu errado e a resposta à pergunta de pesquisa, com fontes.
- [ ] O `README.md` explica como reproduzir, e você conseguiu seguir os passos do zero.
- [ ] Só há mudanças na sua pasta, em `entregas/`.
- [ ] Não há senhas, chaves nem uma pasta `.git` na entrega.

Faltou algo? O comentário aponta o trecho, explica o motivo e sugere um caminho. Ajuste na mesma branch e envie de novo: o PR se atualiza sozinho.

!!! tip "Dúvida não conta contra você"
    Registrar na nota o que não ficou claro mostra reflexão. A sua nota só vira material de consulta para outras turmas com a sua autorização.

---

## Referências

- [GitHub: Colaboração e Code Review](github.md), seção 4.2: o fluxo colaborativo em seis passos.
- [Git: Fundamentos](git.md): commits, branches e conflitos.
- [Fazer um fork de um repositório, GitHub Docs](https://docs.github.com/pt/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo).

**Sobre as imagens:** adaptadas da [documentação do GitHub](https://docs.github.com/pt), © GitHub, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com marcações nossas.
