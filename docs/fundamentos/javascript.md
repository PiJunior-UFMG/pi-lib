# Desenvolvimento Web: JavaScript

Este documento apresenta os fundamentos de **JavaScript** utilizados nos projetos da **Pi Júnior**: variáveis, tipos, condicionais, laços, funções, *arrays* e objetos, manipulação da página (DOM), eventos, formulários e consumo de APIs com `fetch`.

Na organização, esta base permite criar páginas interativas e entender como sites carregam seus dados. Isso também ajuda em *web scraping*: muitas páginas chegam vazias e só mostram conteúdo depois que o JavaScript consulta uma API.

O objetivo é dar a primeira visão e servir de consulta. Para se aprofundar, siga para um dos [cursos recomendados](#7-proximo-passo-cursos).

---

## 1. Introdução

**JavaScript** é a linguagem de programação executada pelos navegadores. Enquanto o [HTML e o CSS](html-css.md) definem estrutura e aparência, o JavaScript define o **comportamento**: o que acontece ao clicar, digitar ou receber dados.

### Onde ele roda

| Ambiente | O que tem de próprio | Uso |
| :--- | :--- | :--- |
| **Navegador** | `document`, `window`, eventos | Páginas e interfaces |
| **Node.js** | Arquivos, rede, processos | Servidores, automações e ferramentas de desenvolvimento |

A linguagem é a mesma nos dois. `document` não existe no Node.js, e ler arquivos do disco livremente não é permitido no navegador.

> **Atenção:** **Java** e **JavaScript** são linguagens diferentes, apesar do nome. **TypeScript** é JavaScript com tipos declarados: aprenda JavaScript primeiro.

### Como uma página interativa funciona

```mermaid
flowchart LR
    A[Evento<br/>clique, digitação] --> B[Função<br/>JavaScript]
    B --> C{Precisa de<br/>dados?}
    C -- sim --> D[fetch<br/>consulta a API]
    D --> E[Atualiza<br/>o DOM]
    C -- não --> E
```

O **DOM** é a árvore de elementos que o navegador monta a partir do HTML. O JavaScript lê e altera essa árvore, e a tela acompanha.

### Para quem já sabe Python

| Conceito | Python | JavaScript |
| :--- | :--- | :--- |
| Bloco de código | Indentação | Chaves `{ }` |
| Variável | `x = 1` | `let x = 1;` ou `const x = 1;` |
| Nomes | `preco_medio` | `precoMedio` |
| Vazio | `None` | `null` e `undefined` |
| Lógicos | `and`, `or`, `not` | `&&`, `||`, `!` |
| Igualdade | `==` | `===` |
| Texto formatado | `f"Olá, {nome}"` | `` `Olá, ${nome}` `` |
| Lista e dicionário | `list`, `dict` | *array*, objeto |
| Exibir | `print(x)` | `console.log(x)` |
| Comentário | `# texto` | `// texto` |

---

## 2. Pré-requisitos e Contexto

* **[Lógica de Programação](logica-programacao.md):** condicionais, laços e funções. Se você nunca programou, comece por lá.
* **[HTML e CSS](html-css.md):** elementos, `class`, `id` e seletores, para as seções 4.7 em diante.
* **Editor e navegador:** [VS Code](../tools/vscode.md) e Chrome, Edge ou Firefox.
* **Ajuda:** [Chrome DevTools](../tools/devtools.md), para acompanhar requisições e erros.

---

## 3. Estruturação e Setup

### 3.1. Console do navegador

É o jeito mais rápido de testar, sem instalar nada. Abra qualquer página, tecle `F12`, vá em **Console** e digite:

```javascript
console.log("Olá, Pi Júnior!");
2 + 3 * 4;
```

> **Atenção:** nunca cole no Console um código que você não entende. Ele roda com a sua sessão aberta e pode roubar sua conta.

### 3.2. Ligar um arquivo à página

```html
<head>
  <link rel="stylesheet" href="estilo.css">
  <script src="script.js" defer></script>
</head>
```

O `defer` faz o script rodar só depois que o HTML foi lido. Sem ele, o código procura elementos que ainda não existem.

### 3.3. Servidor local

Rode a página por um servidor, e não com dois cliques no arquivo. Em `file://`, o navegador bloqueia o `fetch`.

```bash
python3 -m http.server 8000   # acesse http://localhost:8000
```

### 3.4. Node.js (opcional)

Só é necessário para rodar JavaScript fora do navegador ou usar ferramentas como React e Vite. Instale a versão **LTS** pela [página oficial](https://nodejs.org/pt-br/download), com as instruções de Linux. No Windows, faça isso dentro do [WSL](../tools/wsl-windows.md).

```bash
node --version
node meu-script.js
```

---

## 4. Aplicação Prática

### 4.1. Variáveis e tipos

```javascript
const nome = "Ana";       // const: não pode ser reatribuída
let idade = 20;           // let: pode mudar
idade = 21;

const preco = 19.9;       // inteiros e decimais são do tipo number
const ativo = true;
const semValor = null;    // vazio de propósito
let semDefinir;           // undefined: ainda sem valor

console.log(typeof preco);                          // number
console.log(`Total: R$ ${(5 * preco).toFixed(2)}`); // Total: R$ 99.50
```

Use `const` por padrão e `let` quando o valor precisar mudar. Não use `var`, que aparece em código antigo e tem regras de escopo confusas.

**Conversões.** O que vem de um formulário é sempre texto:

```javascript
console.log("5" + 2);          // 52: com texto, + junta
console.log(Number("5") + 2);  // 7
console.log(Number("abc"));    // NaN: não é um número
console.log(Number("19,90"));  // NaN: o decimal é ponto
```

**Formato brasileiro:**

```javascript
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
console.log(moeda.format(1234.5));   // R$ 1.234,50
```

### 4.2. Operadores e comparações

| Categoria | Operadores | Observações |
| :--- | :--- | :--- |
| **Aritméticos** | `+`, `-`, `*`, `/`, `%`, `**` | `/` sempre pode dar decimal; `%` é o resto. |
| **Comparação** | `===`, `!==`, `<`, `>`, `<=`, `>=` | Use sempre três sinais para igualdade. |
| **Lógicos** | `&&`, `||`, `!` | E, ou, não. |
| **Valor padrão** | `??` | Usa o da direita se o da esquerda for `null` ou `undefined`. |
| **Acesso seguro** | `?.` | Devolve `undefined` em vez de erro se o objeto não existir. |

```javascript
console.log(5 == "5");    // true: converte antes de comparar
console.log(5 === "5");   // false: compara também o tipo
```

> **Atenção:** em condições, são tratados como falso: `false`, `0`, `""`, `null`, `undefined` e `NaN`. Um *array* vazio `[]` é **verdadeiro**, ao contrário do Python. Para saber se está vazio, use `lista.length === 0`.

### 4.3. Condicionais

```javascript
const valor = 120;
let categoria;

if (valor > 500) {
  categoria = "caro";
} else if (valor > 100) {
  categoria = "medio";
} else {
  categoria = "barato";
}
console.log(categoria);  // medio

// Forma curta, para escolher entre dois valores
const situacao = valor > 100 ? "com frete grátis" : "com frete";
```

### 4.4. Laços

```javascript
const precos = [10, 25.5, 8];

let soma = 0;
for (const p of precos) {          // percorre os valores
  soma += p;
}
console.log(soma / precos.length); // 14.5

for (let i = 0; i < 3; i++) {      // com contador
  console.log("Rodada", i);        // 0, 1 e 2
}
```

Para *arrays*, use `for...of`. O `for...in` percorre **chaves**, não valores.

### 4.5. Funções

```javascript
function calcularMedia(valores) {
  if (valores.length === 0) {
    return 0;
  }
  let soma = 0;
  for (const valor of valores) {
    soma += valor;
  }
  return soma / valores.length;
}

// Função de seta: comum quando a função é passada para outra
const dobrar = (n) => n * 2;

console.log(calcularMedia([10, 20]));  // 15
console.log(dobrar(4));                // 8
```

Uma função pode ser guardada em uma variável e entregue como argumento. É assim que funcionam os métodos de *array* e os eventos, a seguir.

### 4.6. Arrays e objetos

```javascript
const nomes = ["Teclado", "Mouse"];
nomes.push("Monitor");            // adiciona ao final
console.log(nomes[0]);            // Teclado
console.log(nomes.at(-1));        // Monitor
console.log(nomes.includes("Mouse")); // true

const produto = { nome: "Teclado", preco: 120, estoque: 15 };
console.log(produto.nome);        // Teclado
produto.preco = 130;
console.log(produto.cor ?? "n/d"); // n/d

const { nome: titulo, estoque } = produto;      // extrai campos
const promocao = { ...produto, preco: 99 };     // copia e altera
```

#### Métodos que substituem a maioria dos laços

```javascript
const produtos = [
  { nome: "Teclado", preco: 120, estoque: 15 },
  { nome: "Mouse", preco: 45, estoque: 0 },
  { nome: "Monitor", preco: 899.9, estoque: 4 },
];

const disponiveis = produtos.filter((p) => p.estoque > 0);           // escolhe
const soNomes = produtos.map((p) => p.nome);                         // transforma
const mouse = produtos.find((p) => p.nome === "Mouse");              // primeiro que atende
const total = produtos.reduce((acc, p) => acc + p.preco * p.estoque, 0); // acumula
const porPreco = [...produtos].sort((a, b) => a.preco - b.preco);    // ordena uma cópia

console.log(soNomes);                     // [ 'Teclado', 'Mouse', 'Monitor' ]
console.log(disponiveis.length, mouse.preco, porPreco[0].nome); // 2 45 Mouse
```

> **Atenção:** `sort` altera o *array* original e, sem a função, ordena como **texto**: `[10, 9, 1].sort()` devolve `[1, 10, 9]`.

#### JSON

É o formato de texto usado por APIs, muito parecido com um objeto:

```javascript
const texto = JSON.stringify(produto);   // objeto para texto
const copia = JSON.parse(texto);         // texto para objeto
```

### 4.7. Ler e alterar a página (DOM)

```javascript
const botao = document.querySelector("#enviar");       // o primeiro que atende ao seletor
const cartoes = document.querySelectorAll(".cartao");  // todos

botao.textContent = "Enviando...";        // muda o texto
botao.disabled = true;                    // muda uma propriedade
botao.classList.add("carregando");        // também: remove, toggle

for (const cartao of cartoes) {
  console.log(cartao.querySelector("h3").textContent);
}

// Criar um elemento e colocar na página
const item = document.createElement("li");
item.textContent = "Novo item";
document.querySelector("#lista").append(item);
```

Os seletores são os mesmos do [CSS](html-css.md#46-seletores-css). Mude a aparência trocando **classes**, e deixe as regras no arquivo CSS.

> **Segurança:** para exibir dados do usuário ou de uma API, use `textContent`. O `innerHTML` interpreta o texto como HTML, e um valor malicioso pode executar código na página. Esse ataque se chama **XSS**.

### 4.8. Eventos e formulários

```javascript
botao.addEventListener("click", () => {
  console.log("clicou");
});
```

| Evento | Quando acontece |
| :--- | :--- |
| `click` | Clique, toque ou `Enter` em um botão |
| `input` | A cada caractere digitado |
| `change` | Ao confirmar a mudança, como em um `<select>` |
| `submit` | Envio do formulário |
| `keydown` | Tecla pressionada |

```javascript
const formulario = document.querySelector("form");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();                    // impede o recarregamento da página
  const dados = new FormData(formulario);
  console.log(dados.get("email"));            // usa o atributo name do campo
});
```

> **Atenção:** passe a função **sem parênteses**. `addEventListener("click", salvar)` entrega a função; `salvar()` a executa na hora.

### 4.9. Buscar dados de uma API

Uma requisição demora, e o JavaScript não para a página enquanto espera. O `fetch` devolve uma **Promise**, um resultado que ainda vai chegar. Com `async` e `await`, o código espera por ele e continua fácil de ler.

```javascript
async function buscarFeriados(ano) {
  const resposta = await fetch(`https://brasilapi.com.br/api/feriados/v1/${ano}`);

  if (!resposta.ok) {                          // fetch não gera erro em 404 ou 500
    throw new Error(`Erro HTTP ${resposta.status}`);
  }
  return resposta.json();                      // converte o JSON
}

async function mostrar() {
  try {
    const feriados = await buscarFeriados(2027);
    console.log(feriados[0].name, feriados[0].date);
  } catch (erro) {
    console.error("Não foi possível carregar:", erro.message);
  }
}

mostrar();
```

* `await` só funciona dentro de uma função `async` ou em um módulo.
* Sempre trate três situações na tela: **carregando**, **erro** e **sem resultados**.
* Para enviar dados, informe método, cabeçalho e corpo:

```javascript
await fetch("/api/contatos", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "ana@exemplo.com" }),
});
```

> **Segurança:** todo JavaScript da página é visível para quem a acessa. **Nunca coloque chave de API ou senha nele.** A chave fica no servidor, e a página conversa com o seu servidor.

### 4.10. Módulos

Para dividir o código em arquivos, exporte de um e importe no outro:

```javascript
// formatos.js
export function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
```

```javascript
// script.js
import { formatarPreco } from "./formatos.js";
```

No HTML, use `<script type="module" src="script.js"></script>`. Módulos já têm o efeito do `defer`.

---

## 5. Casos de Uso e Exemplos

### Guia Prático: Catálogo Interativo

**Objetivo:** pegar o catálogo do guia de [HTML e CSS](html-css.md#5-casos-de-uso-e-exemplos) e carregar os produtos de um arquivo JSON, com busca por nome e filtro de disponíveis.

#### Passo 1: Criar os dados

```json title="produtos.json"
[
  { "nome": "Teclado", "preco": 120.0, "estoque": 15 },
  { "nome": "Mouse", "preco": 45.0, "estoque": 0 },
  { "nome": "Monitor", "preco": 899.9, "estoque": 4 },
  { "nome": "Cabo HDMI", "preco": 19.9, "estoque": 50 }
]
```

#### Passo 2: Ajustar o `index.html`

No `<head>`, depois do CSS, ligue o script:

```html
<script src="script.js" defer></script>
```

Troque a seção de produtos inteira por esta. Os cartões saem do HTML, porque o JavaScript vai criá-los:

```html title="index.html (seção de produtos)"
<section id="produtos">
  <h2>Produtos</h2>
  <div class="filtros">
    <label for="busca">Buscar por nome</label>
    <input type="search" id="busca">
    <label>
      <input type="checkbox" id="so-disponiveis">
      Só disponíveis
    </label>
  </div>
  <p id="resumo" role="status">Carregando...</p>
  <div id="lista" class="grade"></div>
</section>
```

O `role="status"` faz o leitor de tela anunciar a mudança no texto. No fim do `estilo.css`, acrescente:

```css title="estilo.css (acréscimo)"
.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
}
```

#### Passo 3: Escrever o `script.js`

```javascript title="script.js"
const campoBusca = document.querySelector("#busca");
const campoDisponiveis = document.querySelector("#so-disponiveis");
const resumo = document.querySelector("#resumo");
const lista = document.querySelector("#lista");

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

let produtos = [];

// Lógica: recebe dados e devolve dados, sem tocar na página
function filtrar(itens, busca, soDisponiveis) {
  const termo = busca.trim().toLowerCase();
  return itens.filter((produto) => {
    const nomeCombina = produto.nome.toLowerCase().includes(termo);
    const estoqueCombina = !soDisponiveis || produto.estoque > 0;
    return nomeCombina && estoqueCombina;
  });
}

function criarCartao(produto) {
  const cartao = document.createElement("article");
  cartao.className = "cartao";
  cartao.classList.toggle("esgotado", produto.estoque === 0);

  const titulo = document.createElement("h3");
  titulo.textContent = produto.nome;

  const preco = document.createElement("p");
  preco.className = "preco";
  preco.textContent = moeda.format(produto.preco);

  const estoque = document.createElement("p");
  estoque.textContent = produto.estoque > 0 ? `${produto.estoque} em estoque` : "Esgotado";

  cartao.append(titulo, preco, estoque);
  return cartao;
}

function atualizar() {
  const visiveis = filtrar(produtos, campoBusca.value, campoDisponiveis.checked);
  lista.replaceChildren(...visiveis.map(criarCartao));
  resumo.textContent =
    visiveis.length === 0
      ? "Nenhum produto encontrado."
      : `Mostrando ${visiveis.length} de ${produtos.length} produtos.`;
}

async function iniciar() {
  try {
    const resposta = await fetch("produtos.json");
    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }
    produtos = await resposta.json();
    campoBusca.addEventListener("input", atualizar);
    campoDisponiveis.addEventListener("change", atualizar);
    atualizar();
  } catch (erro) {
    console.error(erro);
    resumo.textContent = "Não foi possível carregar os produtos. Tente recarregar a página.";
  }
}

iniciar();
```

O código segue um padrão que vale para qualquer interface: os **dados** ficam em uma variável, a função `filtrar` contém a **regra**, e `atualizar` redesenha a **tela**. Como `filtrar` não depende da página, dá para testá-la sozinha.

#### Passo 4: Executar e conferir

```bash
python3 -m http.server 8000
```

![Catálogo interativo com campo de busca, filtro marcado e três produtos disponíveis](imagens/catalogo-javascript.png)

| Ação | Resultado esperado |
| :--- | :--- |
| Abrir a página | `Mostrando 4 de 4 produtos.` |
| Marcar **Só disponíveis** | `Mostrando 3 de 4 produtos.`, sem o Mouse |
| Buscar `mo`, com o filtro desmarcado | Mouse e Monitor |
| Buscar `xyz` | `Nenhum produto encontrado.` |
| Renomear `produtos.json` e recarregar | Mensagem de erro na página e detalhes no Console |

#### Passo 5: Registrar no Git

```bash
git add index.html estilo.css script.js produtos.json
git commit -m "Torna o catálogo interativo"
```

#### Passo 6: Desafios de Evolução

1. Adicione um `<select>` que ordena por nome ou por preço.
2. Mostre o valor total em estoque dos produtos visíveis, com `reduce`.
3. Faça o formulário de contato mostrar uma mensagem de confirmação, sem recarregar a página.
4. Faça a busca ignorar acentos. Pesquise por `normalize("NFD")`.
5. Guarde o último filtro com `localStorage` e recupere ao abrir a página.

---

## 6. Desafios Comuns e Soluções

**Regra de ouro de depuração:** com algo errado, abra o **Console** primeiro. A mensagem em vermelho traz o erro e, à direita, o arquivo e a linha. Para ver o valor de uma variável em um ponto do código, use `console.log` ou escreva `debugger;` com o DevTools aberto.

| Erro ou sintoma | Causa Provável e Solução |
| :--- | :--- |
| `Cannot read properties of null` | O `querySelector` não achou o elemento. Confira o seletor e o `defer` no script. |
| `x is not defined` | Variável inexistente: erro de digitação ou uso fora do bloco onde foi criada. |
| `x is not a function` | O valor não é uma função, ou o método não existe para aquele tipo. Confira com `console.log(typeof x)`. |
| `Assignment to constant variable` | Você tentou reatribuir um `const`. Use `let`. |
| `Unexpected token '<'` ao ler JSON | O servidor devolveu HTML, normalmente uma página de erro. Veja a resposta na aba **Network**. |
| `blocked by CORS policy` | A API não autoriza o acesso a partir do seu site. Isso se resolve no servidor: faça a chamada por ele. |
| `Failed to fetch` | Sem rede, URL errada, bloqueio de CORS ou página aberta por `file://`. |
| Aparece `[object Promise]` | Faltou `await`. |
| A soma virou `"52"` | Um dos valores é texto. Converta com `Number()`. |
| A página recarrega ao enviar | Faltou `evento.preventDefault()`. |
| `0.1 + 0.2` dá `0.30000000000000004` | Limite dos decimais em computadores, igual ao Python. Para dinheiro, calcule em centavos. |

---

## 7. Próximo Passo: Cursos

Esta página cobre o essencial para ler código e montar interações simples. Escolha **um** curso e vá até o fim:

| Curso | Idioma | Formato | Indicado para |
| :--- | :--- | :--- | :--- |
| **[Curso em Vídeo: JavaScript](https://www.cursoemvideo.com/curso/javascript/)** | Português | Vídeo, 40 h | Quem está começando do zero e prefere vídeo |
| **[MDN: Dynamic scripting with JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting)** | Inglês | Texto com exercícios | Quem prefere ler e já viu HTML e CSS |
| **[freeCodeCamp: JavaScript](https://www.freecodecamp.org/learn/javascript-v9/)** | Inglês | Exercícios no navegador | Quem aprende praticando |
| **[The Modern JavaScript Tutorial](https://javascript.info/)** | Inglês | Texto, do básico ao avançado | Quem já programa e quer dominar a linguagem |

Deixe **React**, **Vue** e outras bibliotecas para depois de se sentir à vontade com funções, *arrays*, DOM e `fetch`. Elas partem desses conceitos.

Na Pi lib, veja **[Chrome DevTools](../tools/devtools.md)**, para descobrir as APIs que uma página usa.

---

## 8. Referências

* **MDN, Guia de JavaScript:** [https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide)
* **MDN, CORS:** [https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CORS](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CORS)
* **web.dev, Learn JavaScript (em inglês):** [https://web.dev/learn/javascript](https://web.dev/learn/javascript)
* **The Modern JavaScript Tutorial (em inglês):** [https://javascript.info/](https://javascript.info/)
* **BrasilAPI, usada no exemplo:** [https://brasilapi.com.br/docs](https://brasilapi.com.br/docs)

---

## Apêndice: Exercícios e Checklist de Aprendizagem

### Exercícios de Fixação

> **Orientação:** antes de abrir o editor, escreva em 3 a 5 linhas a estratégia de resolução. Os exercícios 1 a 5 podem ser feitos no Console.

1. **Aprovado ou reprovado:** escreva uma função que recebe uma nota e devolve `"aprovado"` (6 ou mais), `"recuperação"` (de 4 a menos de 6) ou `"reprovado"`.
2. **Prever antes de rodar:** qual é o resultado de `"3" + 4`, `"3" * 4`, `3 === "3"` e `Boolean([])`? Explique cada um.
3. **Maior preço:** encontre o produto mais caro da lista da seção 4.6, primeiro com `for...of` e depois com `reduce`.
4. **Transformação:** a partir da mesma lista, gere textos como `"Teclado: R$ 120,00"`, só dos produtos em estoque, em ordem alfabética.
5. **Contador de palavras:** conte quantas vezes cada palavra aparece em um texto, usando um objeto.
6. **Contador de cliques:** faça uma página com um número e os botões **+**, **−** e **Zerar**. O número não pode ficar negativo.
7. **Lista de tarefas:** permita adicionar, concluir e remover tarefas. Use `textContent`, e não `innerHTML`. O que acontece se a tarefa for `<b>oi</b>`?
8. **Desafio:** com a [BrasilAPI](https://brasilapi.com.br/docs), faça uma página que recebe um ano e lista os feriados. Trate carregamento, erro e ano inválido.

### Checklist de Aprendizagem

- [ ] Escolher entre `const` e `let`.
- [ ] Usar `===` e converter texto em número.
- [ ] Escrever funções, inclusive de seta.
- [ ] Usar `filter`, `map`, `find` e `reduce`.
- [ ] Selecionar, criar e alterar elementos da página.
- [ ] Reagir a eventos e tratar o envio de um formulário.
- [ ] Buscar dados com `fetch`, `async` e `await`, tratando erros.
- [ ] Explicar por que `innerHTML` e chaves no navegador são perigosos.
- [ ] Encontrar a causa de um erro pelo Console.

---

*Documentação mantida pela Diretoria de Projetos/TI.*
