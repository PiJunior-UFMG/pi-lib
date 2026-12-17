# Desenvolvimento Web: HTML e CSS

Este documento apresenta os fundamentos de **HTML** e **CSS** utilizados nos projetos da **Pi Júnior**: estrutura de uma página, elementos semânticos, links, imagens, tabelas e formulários, seletores, *box model*, Flexbox, Grid e adaptação a telas de celular.

Na organização, esta base serve para dois caminhos: **construir** páginas e interfaces, e **ler** páginas de terceiros. Quem faz *web scraping* depende dos mesmos conceitos, porque localizar um dado em um site é localizar uma tag com um seletor CSS.

O objetivo é dar a primeira visão e servir de consulta. Para se aprofundar, siga para um dos [cursos recomendados](#7-proximo-passo-cursos).

---

## 1. Introdução

Uma página web combina três linguagens, cada uma com uma responsabilidade:

| Linguagem | Responsabilidade | Analogia com uma casa |
| :--- | :--- | :--- |
| **HTML** | Estrutura e significado do conteúdo | Paredes, portas e cômodos |
| **CSS** | Aparência: cores, espaços e posições | Pintura e disposição dos móveis |
| **[JavaScript](javascript.md)** | Comportamento: reagir a cliques e buscar dados | Instalação elétrica |

HTML e CSS **não são linguagens de programação**: não há variáveis de programa, laços ou funções como em Python. O HTML marca o conteúdo e o CSS declara regras de estilo.

### O que acontece ao abrir uma página

```mermaid
flowchart LR
    A[Navegador pede<br/>a URL] --> B[Servidor devolve<br/>o HTML]
    B --> C[Navegador baixa<br/>CSS, JS e imagens]
    C --> D[Monta a árvore<br/>de elementos: DOM]
    D --> E[Aplica o CSS<br/>e desenha a tela]
```

O navegador transforma o HTML em uma árvore de elementos, chamada **DOM** (*Document Object Model*). É ela que aparece na aba **Elements** do [Chrome DevTools](../tools/devtools.md), e é nela que o CSS e o JavaScript atuam.

### Anatomia de um elemento HTML

```html
<a href="https://www.pijunior.com.br" class="botao">Conheça a Pi Júnior</a>
```

| Parte | Nome | O que é |
| :--- | :--- | :--- |
| `<a ...>` | Tag de abertura | Diz o tipo do elemento. `a` é um link. |
| `href="..."` | Atributo | Informação extra, no formato `nome="valor"`. |
| `Conheça a Pi Júnior` | Conteúdo | O que aparece na página. |
| `</a>` | Tag de fechamento | Tem a barra `/`. |

Alguns elementos não têm conteúdo nem fechamento, como `<img>`, `<input>`, `<br>` e `<meta>`.

### Anatomia de uma regra CSS

```css
.botao {
  color: white;
  background-color: #1a5fb4;
}
```

* `.botao` é o **seletor**: escolhe quais elementos recebem o estilo.
* `color` é a **propriedade** e `white` é o **valor**. Cada linha é uma **declaração** e termina em `;`.

---

## 2. Pré-requisitos e Contexto

* **Conhecimento prévio:** nenhum de programação. Saber criar pastas e arquivos basta.
* **Editor:** [VS Code](../tools/vscode.md). No Windows, guarde o projeto dentro do [WSL](../tools/wsl-windows.md).
* **Navegador:** Chrome, Edge ou Firefox atualizado.
* **Versionamento:** [Git: Fundamentos](../tools/git.md), para registrar o projeto da seção 5.

---

## 3. Estruturação e Setup

### 3.1. Estrutura de pastas

HTML e CSS não precisam de instalação. Crie a pasta e três arquivos:

```bash
mkdir -p ~/projetos/catalogo/imagens
cd ~/projetos/catalogo
touch index.html estilo.css
code .
```

```text
catalogo/
├── index.html      # página inicial; este nome é o padrão dos servidores
├── estilo.css      # aparência
└── imagens/
```

Use nomes em minúsculas, sem espaços nem acentos: `sobre-nos.html`, e não `Sobre Nós.html`.

### 3.2. Esqueleto de uma página

Todo arquivo HTML parte desta estrutura. No VS Code, digite `!` e tecle `Tab` para gerar uma parecida.

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Catálogo</title>
  <link rel="stylesheet" href="estilo.css">
</head>
<body>
  <h1>Olá, Pi Júnior!</h1>
</body>
</html>
```

| Linha | Para quê |
| :--- | :--- |
| `<!DOCTYPE html>` | Informa que é HTML moderno. Sem ela, o navegador usa regras antigas. |
| `lang="pt-BR"` | Ajuda leitores de tela, tradutores e buscadores. |
| `<meta charset="UTF-8">` | Evita acentos quebrados, como `CatÃ¡logo`. |
| `<meta name="viewport" ...>` | Faz a página se ajustar à largura do celular. |
| `<link rel="stylesheet" ...>` | Liga o arquivo CSS. |
| `<head>` e `<body>` | Configurações da página e conteúdo visível. |

### 3.3. Abrir no navegador

Suba um servidor local na pasta do projeto:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. Depois de salvar uma alteração, recarregue a página. Para encerrar, use `Ctrl + C`.

> **Dica:** a extensão **Live Server**, do VS Code, recarrega a página sozinha a cada salvamento. Clique em **Go Live**, na barra inferior.

### 3.4. Inspecionar

Clique com o botão direito em qualquer parte da página e escolha **Inspecionar**. Na aba **Elements** você vê o HTML, as regras CSS aplicadas e pode testar mudanças na hora. Elas somem ao recarregar: copie para o arquivo o que funcionou.

---

## 4. Aplicação Prática

### 4.1. Textos, listas, links e imagens

```html
<h1>Título principal</h1>
<h2>Seção</h2>

<p>Um parágrafo com <strong>texto importante</strong> e <em>ênfase</em>.</p>

<ul>
  <li>Item sem ordem</li>
  <li>Outro item</li>
</ul>

<ol>
  <li>Primeiro passo</li>
  <li>Segundo passo</li>
</ol>

<a href="contato.html">Página do mesmo site</a>
<a href="#precos">Parte desta página com id="precos"</a>
<a href="https://developer.mozilla.org/pt-BR/" target="_blank" rel="noopener">Site externo em nova aba</a>

<img src="imagens/teclado.jpg" alt="Teclado preto com teclas numéricas" width="400">
```

* Use um único `<h1>` por página e não pule níveis (`h2` para `h4`).
* Escolha o título pelo **significado**, não pelo tamanho. Tamanho se resolve no CSS.
* `alt` descreve a imagem para quem usa leitor de tela e aparece se ela não carregar. Se for só decoração, use `alt=""`.

### 4.2. Elementos semânticos

Elementos **semânticos** dizem o que aquele bloco é. A página funciona com `<div>` para tudo, mas fica pior para leitores de tela, buscadores e para quem mantém o código.

| Elemento | Uso |
| :--- | :--- |
| `<header>` | Cabeçalho da página ou de uma seção |
| `<nav>` | Menu de navegação |
| `<main>` | Conteúdo principal, uma vez por página |
| `<section>` | Parte temática, normalmente com título |
| `<article>` | Conteúdo que faz sentido sozinho: um produto, uma notícia |
| `<footer>` | Rodapé |
| `<div>` e `<span>` | Agrupadores **sem significado**, em bloco e em linha. Use quando nenhum outro servir. |

### 4.3. Tabelas

Use tabelas para **dados**, nunca para posicionar elementos na tela.

```html
<table>
  <thead>
    <tr>
      <th>Produto</th>
      <th>Preço</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Teclado</td>
      <td>R$ 120,00</td>
    </tr>
  </tbody>
</table>
```

`tr` é linha, `th` é célula de cabeçalho e `td` é célula de dado.

### 4.4. Formulários

```html
<form action="/contato" method="post">
  <label for="nome">Nome</label>
  <input type="text" id="nome" name="nome" required>

  <label for="email">E-mail</label>
  <input type="email" id="email" name="email" required>

  <label for="assunto">Assunto</label>
  <select id="assunto" name="assunto">
    <option value="orcamento">Orçamento</option>
    <option value="duvida">Dúvida</option>
  </select>

  <label for="mensagem">Mensagem</label>
  <textarea id="mensagem" name="mensagem" rows="4"></textarea>

  <button type="submit">Enviar</button>
</form>
```

* O `for` do `<label>` aponta para o `id` do campo. Assim, clicar no texto ativa o campo, e o leitor de tela anuncia o nome certo.
* `name` é o nome com que o valor é enviado. Campo sem `name` não é enviado.
* O `type` muda o teclado no celular e a validação: `email`, `number`, `date`, `password`, `checkbox`, `radio`.

> **Atenção:** o HTML **não processa** o formulário. O `action` precisa apontar para um servidor. E a validação do navegador ajuda o usuário, mas não protege o sistema: valide de novo no servidor.

### 4.5. `class` e `id`

| Atributo | Regra | Uso |
| :--- | :--- | :--- |
| `class` | Pode se repetir, e um elemento pode ter várias: `class="cartao destaque"` | Estilo e agrupamento |
| `id` | Único na página | Âncoras, `label` e busca pelo JavaScript |

Para estilo, prefira `class`.

### 4.6. Seletores CSS

São os mesmos usados em `document.querySelector`, no JavaScript, e em bibliotecas de *scraping*, como o BeautifulSoup (`soup.select`).

| Seletor | Seleciona |
| :--- | :--- |
| `p` | Todos os parágrafos |
| `.cartao` | Elementos com a classe `cartao` |
| `#topo` | O elemento com `id="topo"` |
| `.cartao h2` | `h2` em qualquer nível dentro de `.cartao` |
| `.cartao > h2` | `h2` filho **direto** de `.cartao` |
| `.cartao.destaque` | Elementos com as duas classes |
| `h1, h2` | Os dois tipos |
| `input[type="email"]` | Elementos com esse atributo |
| `li:first-child` | `li` que é o primeiro filho |
| `a:hover` | Links com o mouse em cima |

### 4.7. Cascata: qual regra vence

Quando duas regras definem a mesma propriedade para o mesmo elemento, o navegador decide nesta ordem:

1. **Especificidade:** `id` vence `class`, que vence nome de tag.
2. **Ordem:** em caso de empate, vale a que aparece por último.

```css
p       { color: black; }
.aviso  { color: orange; }  /* vence para <p class="aviso">: classe é mais específica que tag */
```

Algumas propriedades, como `color` e `font-family`, são **herdadas** pelos elementos internos. Outras, como `border` e `padding`, não.

> **Atenção:** `!important` passa na frente de tudo isso. Evite: em pouco tempo, só outro `!important` resolve. Se uma regra não pega, veja no DevTools qual está vencendo.

### 4.8. Box model: tudo é uma caixa

Cada elemento é uma caixa com quatro camadas, de dentro para fora:

```text
┌───────────── margin ─────────────┐   espaço fora da borda
│  ┌────────── border ──────────┐  │   borda
│  │  ┌────── padding ───────┐  │  │   espaço entre a borda e o conteúdo
│  │  │       content        │  │  │   texto ou imagem
│  │  └──────────────────────┘  │  │
│  └────────────────────────────┘  │
└──────────────────────────────────┘
```

```css
/* Faz width incluir padding e borda. Coloque no topo de todo projeto. */
*, *::before, *::after {
  box-sizing: border-box;
}

.cartao {
  width: 300px;
  padding: 16px;               /* quatro lados */
  margin: 24px auto;           /* vertical e horizontal; auto centraliza */
  border: 1px solid #cccccc;
  border-radius: 8px;
}
```

Sem o `border-box`, esse cartão ocuparia 334 px: 300 de conteúdo, 32 de `padding` e 2 de borda.

**Bloco ou linha?** Elementos de **bloco** (`div`, `p`, `h1`, `section`) ocupam a linha inteira. Elementos **em linha** (`a`, `span`, `strong`) ocupam só o próprio conteúdo e ignoram `width` e `height`. A propriedade `display` muda isso.

### 4.9. Cores, fontes e unidades

```css
:root {
  --cor-principal: #1a5fb4;    /* variável: muda em um lugar, vale em todos */
}

body {
  font-family: system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #222222;
}

h1 {
  color: var(--cor-principal);
  font-size: 2rem;
}
```

| Unidade | Relativa a | Uso comum |
| :--- | :--- | :--- |
| `px` | Tamanho fixo | Bordas e detalhes |
| `rem` | Fonte da raiz, 16 px por padrão | Fontes e espaçamentos |
| `%` | Elemento pai | Larguras |
| `vw`, `vh` | Largura e altura da janela | Seções de tela cheia |
| `fr` | Fração do espaço livre | Colunas do Grid |

### 4.10. Flexbox: alinhar em uma direção

Use para menus, barras e botões lado a lado. As propriedades vão no elemento **pai**.

```css
.menu {
  display: flex;
  justify-content: space-between;  /* eixo principal: horizontal, por padrão */
  align-items: center;             /* eixo cruzado: vertical */
  gap: 16px;                       /* espaço entre os itens */
  flex-wrap: wrap;                 /* quebra a linha se não couber */
}
```

* `flex-direction: column` empilha os itens e troca os eixos.
* Valores úteis de `justify-content`: `flex-start`, `center`, `flex-end`, `space-between`.
* Centralizar nos dois eixos: `display: flex; justify-content: center; align-items: center;`.

### 4.11. Grid: linhas e colunas

Use para galerias, cartões e o layout geral.

```css
.grade {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
}
```

A regra acima cria quantas colunas de pelo menos 220 px couberem e divide a sobra entre elas. O número de colunas se adapta à tela sozinho.

### 4.12. Adaptar ao celular

**Design responsivo** é a página se ajustar ao tamanho da tela. Escreva primeiro o estilo do celular e acrescente regras para telas maiores com uma *media query*:

```css
.conteudo {
  padding: 16px;
}

/* só a partir de 768 px de largura */
@media (min-width: 768px) {
  .conteudo {
    padding: 32px;
    max-width: 1100px;
    margin: 0 auto;
  }
}

img {
  max-width: 100%;   /* a imagem nunca passa da largura do pai */
  height: auto;
}
```

Para testar, abra o DevTools e use `Ctrl + Shift + M`, que simula telas de celular.

---

## 5. Casos de Uso e Exemplos

### Guia Prático: Catálogo de Produtos

**Objetivo:** construir uma página de catálogo com menu, cartões de produto e formulário de contato, adaptada ao celular. O guia de [JavaScript](javascript.md#5-casos-de-uso-e-exemplos) continua deste ponto e torna o catálogo interativo.

#### Passo 1: Escrever o `index.html`

```html title="index.html"
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Catálogo | Loja Exemplo</title>
  <link rel="stylesheet" href="estilo.css">
</head>
<body>
  <header class="cabecalho">
    <strong>Loja Exemplo</strong>
    <nav class="menu">
      <a href="#produtos">Produtos</a>
      <a href="#contato">Contato</a>
    </nav>
  </header>

  <main class="conteudo">
    <h1>Catálogo de produtos</h1>

    <section id="produtos">
      <h2>Produtos</h2>
      <div class="grade">
        <article class="cartao">
          <h3>Teclado</h3>
          <p class="preco">R$ 120,00</p>
          <p>15 em estoque</p>
        </article>
        <article class="cartao esgotado">
          <h3>Mouse</h3>
          <p class="preco">R$ 45,00</p>
          <p>Esgotado</p>
        </article>
        <article class="cartao">
          <h3>Monitor</h3>
          <p class="preco">R$ 899,90</p>
          <p>4 em estoque</p>
        </article>
        <article class="cartao">
          <h3>Cabo HDMI</h3>
          <p class="preco">R$ 19,90</p>
          <p>50 em estoque</p>
        </article>
      </div>
    </section>

    <section id="contato">
      <h2>Contato</h2>
      <form class="formulario">
        <label for="email">E-mail</label>
        <input type="email" id="email" name="email" required>
        <label for="mensagem">Mensagem</label>
        <textarea id="mensagem" name="mensagem" rows="4" required></textarea>
        <button type="submit">Enviar</button>
      </form>
    </section>
  </main>

  <footer class="rodape">
    <p>Projeto de estudo com dados fictícios.</p>
  </footer>
</body>
</html>
```

Abra no navegador antes de escrever o CSS. A página já funciona, só não tem estilo: isso mostra o papel de cada linguagem.

#### Passo 2: Escrever o `estilo.css`

```css title="estilo.css"
:root {
  --cor-principal: #1a5fb4;
  --cor-fundo: #f5f7fa;
  --cor-texto: #222222;
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--cor-texto);
  background-color: var(--cor-fundo);
}

.cabecalho {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  color: white;
  background-color: var(--cor-principal);
}

.menu {
  display: flex;
  gap: 16px;
}

.menu a {
  color: white;
}

.conteudo {
  max-width: 1100px;
  margin: 0 auto;
  padding: 16px;
}

.grade {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
}

.cartao {
  padding: 16px;
  background-color: white;
  border: 1px solid #d0d7de;
  border-radius: 8px;
}

.cartao h3 {
  margin-top: 0;
}

.preco {
  font-size: 1.25rem;
  font-weight: bold;
  color: var(--cor-principal);
}

.esgotado {
  background-color: #eeeeee;
  border-style: dashed;
}

.formulario {
  display: grid;
  gap: 8px;
  max-width: 480px;
}

input,
textarea,
button {
  padding: 8px;
  font: inherit;
}

button {
  color: white;
  background-color: var(--cor-principal);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:hover {
  background-color: #134a8e;
}

.rodape {
  padding: 16px;
  text-align: center;
}

@media (min-width: 768px) {
  .cabecalho,
  .conteudo {
    padding: 24px 32px;
  }
}
```

#### Passo 3: Conferir

![Página do catálogo com menu azul, quatro cartões de produto lado a lado e formulário de contato](imagens/catalogo-html-css.png)

- O item esgotado é identificado por **texto** e borda tracejada, não só pela cor.
- Ao diminuir a janela, os cartões passam para menos colunas.
- Cole o HTML no [validador do W3C](https://validator.w3.org/#validate_by_input): ele aponta tags não fechadas e atributos errados.

#### Passo 4: Registrar no Git

```bash
git init
git add index.html estilo.css
git commit -m "Adiciona página do catálogo"
```

#### Passo 5: Desafios de Evolução

1. Adicione uma imagem com `alt` adequado a cada cartão.
2. Crie a página `sobre.html`, com o mesmo cabeçalho, e ligue as duas pelo menu.
3. Crie a classe `promocao`, que destaca um cartão, e use-a em um produto.
4. Inclua uma tabela comparando os quatro produtos.
5. Publique com o [GitHub Pages](https://docs.github.com/pt/pages/quickstart).

---

## 6. Desafios Comuns e Soluções

**Regra de ouro de depuração:** HTML e CSS **não param com erro**. O navegador ignora o que não entende e segue. Por isso, inspecione o elemento no DevTools: uma regra riscada perdeu para outra, e uma regra ausente indica seletor errado ou arquivo não carregado.

| Sintoma | Causa Provável e Solução |
| :--- | :--- |
| Nenhum estilo aparece | Caminho errado no `<link>`. Na aba **Network**, veja se `estilo.css` retorna `404`. |
| Mudei o CSS e nada acontece | Arquivo não salvo ou versão em cache. Salve e recarregue com `Ctrl + Shift + R`. |
| Só uma regra não funciona | Falta `;` ou `}` na linha anterior, ou outro seletor mais específico está vencendo. |
| Acentos viram `Ã§` | Falta `<meta charset="UTF-8">` ou o arquivo foi salvo em outra codificação. |
| Imagem quebrada | Caminho ou nome errado. No Linux, `Foto.JPG` e `foto.jpg` são arquivos diferentes. |
| `width` não faz efeito | O elemento é em linha. Use `display: inline-block` ou `block`. |
| Elemento passa da largura da tela | Falta `box-sizing: border-box`, ou há largura fixa em `px`. Troque por `max-width`. |
| `margin` de dois blocos não se soma | Margens verticais vizinhas se juntam e vale a maior. Use `gap` ou `padding`. |
| No celular, tudo fica minúsculo | Falta a `<meta name="viewport" ...>`. |
| `justify-content` não alinha | Falta `display: flex` ou `grid` no elemento **pai**. |

### Acessibilidade: o mínimo

* Navegue pela página só com `Tab` e `Enter`. Se não der para usar, falta usar `<a>` e `<button>` no lugar de `<div>`.
* Mantenha contraste entre texto e fundo. O DevTools mostra a razão ao clicar na cor; o mínimo recomendado para texto comum é 4,5:1.
* Não transmita informação só pela cor.

---

## 7. Próximo Passo: Cursos

Esta página cobre o essencial para ler e montar uma página simples. Escolha **um** curso e vá até o fim:

| Curso | Idioma | Formato | Indicado para |
| :--- | :--- | :--- | :--- |
| **[Curso em Vídeo: HTML5 e CSS3](https://www.cursoemvideo.com/curso/html5-css3-modulo1/)** | Português | Vídeo, 5 módulos; o primeiro tem 40 h | Quem está começando do zero e prefere vídeo |
| **[MDN: Aprendendo desenvolvimento web](https://developer.mozilla.org/pt-BR/docs/Learn_web_development)** | Português, com partes em inglês | Texto com exercícios | Quem prefere ler e quer uma base sólida |
| **[freeCodeCamp: Responsive Web Design](https://www.freecodecamp.org/learn/responsive-web-design-v9/)** | Inglês | Exercícios no navegador | Quem aprende praticando |
| **[web.dev: Aprenda CSS](https://web.dev/learn/css?hl=pt-br)** | Português, com partes em inglês | Texto com demonstrações | Quem já sabe o básico e quer dominar o CSS |

Para treinar só layout, jogue o **[Flexbox Froggy](https://flexboxfroggy.com/)** e o **[Grid Garden](https://cssgridgarden.com/)**.

Na Pi lib, continue em **[Desenvolvimento Web: JavaScript](javascript.md)**. Para analisar sites, veja **[Chrome DevTools](../tools/devtools.md)**.

---

## 8. Referências

* **MDN, referência de HTML:** [https://developer.mozilla.org/pt-BR/docs/Web/HTML](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
* **MDN, referência de CSS:** [https://developer.mozilla.org/pt-BR/docs/Web/CSS](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
* **MDN, box model (em inglês):** [https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model)
* **web.dev, Learn HTML (em inglês):** [https://web.dev/learn/html](https://web.dev/learn/html)
* **W3C, introdução à acessibilidade:** [https://www.w3.org/WAI/fundamentals/accessibility-intro/pt-BR](https://www.w3.org/WAI/fundamentals/accessibility-intro/pt-BR)
* **Can I use, suporte dos navegadores:** [https://caniuse.com/](https://caniuse.com/)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

> **Orientação:** antes de abrir o editor, desenhe a página no papel e marque as caixas. Depois, dê nome a cada uma: qual é `header`, `nav`, `main`, `section`?

1. **Currículo:** monte uma página com seu nome, uma foto, uma lista de habilidades e links. Use só HTML, sem CSS.
2. **Semântica:** pegue uma página feita só com `<div>` e troque cada uma pelo elemento adequado. Quais devem continuar `<div>`?
3. **Seletores:** no catálogo, escreva seletores para: todos os preços; só o cartão esgotado; o título dentro de cada cartão; o campo de e-mail. Teste no Console com `document.querySelectorAll("seletor")`.
4. **Cascata:** dado `<p id="a" class="b">`, com regras `p { color: red }`, `.b { color: green }` e `#a { color: blue }`, qual é a cor? Responda antes de testar.
5. **Caixa:** um elemento tem `width: 200px`, `padding: 10px` e `border: 5px solid`. Qual é a largura total com e sem `border-box`?
6. **Menu:** faça um menu que fica em coluna no celular e em linha a partir de 768 px.
7. **Leitura de página real:** abra um site que você usa, inspecione um título e um preço e escreva um seletor para cada um.
8. **Desafio:** reproduza a página inicial de um site simples, sem copiar o código. Compare sua estrutura com a original no DevTools.

### Checklist de Aprendizagem

- [ ] Explicar o papel do HTML, do CSS e do JavaScript.
- [ ] Escrever o esqueleto de uma página e ligar um arquivo CSS.
- [ ] Escolher elementos semânticos em vez de usar `<div>` para tudo.
- [ ] Criar um formulário com `label`, `name` e tipos corretos.
- [ ] Selecionar elementos por tag, classe, `id` e atributo.
- [ ] Prever qual regra vence na cascata.
- [ ] Calcular o tamanho de uma caixa.
- [ ] Alinhar itens com Flexbox e montar uma grade com Grid.
- [ ] Adaptar a página ao celular com *media query*.
- [ ] Encontrar no DevTools por que um estilo não funciona.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
