# Guia educativo: catálogo com React, TypeScript e Vite

Este documento explica o projeto do começo ao fim. A ideia é que você consiga ler, entender e reconstruir a aplicação manualmente.

## 1. O que o projeto faz

A aplicação é um catálogo de produtos. Ela:

1. inicia pelo arquivo `main.tsx`;
2. renderiza a página `Home`;
3. busca produtos na Fake Store API;
4. guarda produtos, busca, carrinho e status no estado da Home;
5. envia esses dados por `props` para os containers;
6. filtra e ordena os produtos;
7. mostra cada produto em um card;
8. soma o valor do carrinho com `reduce`.

## 2. Estrutura do projeto

```text
src/
├── main.tsx                         # ponto de entrada do React
├── index.css                        # reset global mínimo
├── Home.css                         # estilos da aplicação
├── pages/
│   └── Home.tsx                     # estado principal e chamada da API
├── components/
│   ├── MainContainer.tsx            # organiza sidebar e catálogo
│   ├── SideNavContainer.tsx         # barra lateral fixa
│   ├── CatalogContainer.tsx         # busca, filtro, ordenação e cards
│   ├── ProfileContainer.tsx         # perfil exibido no catálogo
│   └── SearchContainer.tsx          # input de busca e select de ordenação
├── service/
│   └── api.ts                       # comunicação com a API
├── types/
│   └── Product.ts                   # interface dos produtos
└── vite-env.d.ts                    # tipos necessários do Vite
```

## 3. Ordem de execução

O navegador carrega `index.html`, que aponta para `src/main.tsx`.

```text
index.html
  -> main.tsx
    -> Home.tsx
      -> MainContainer.tsx
        -> SideNavContainer.tsx
        -> CatalogContainer.tsx
          -> ProfileContainer.tsx
          -> SearchContainer.tsx
          -> cards dos produtos
```

A regra mais importante é: o componente pai controla os dados e os componentes filhos recebem esses dados por props.

## 4. Interface do produto

Arquivo: `src/types/Product.ts`

```ts
export interface Product {
\tid: number
\ttitle: string
\tprice: number
\tdescription: string
\tcategory: string
\timage: string
}
```

### Como entender

A `interface` descreve o formato que um produto precisa ter.

```ts
id: number
```

O campo `id` precisa ser um número.

```ts
title: string
```

O campo `title` precisa ser texto.

A interface não cria produtos e não faz uma requisição. Ela apenas informa ao TypeScript qual formato é esperado.

Quando a API retorna um array, a função pode informar:

```ts
Promise<Product[]>
```

Isso significa: a função assíncrona promete retornar uma lista de objetos `Product`.

## 5. Serviço da API

Arquivo: `src/service/api.ts`

```ts
import type { Product } from '../types/Product'

const BASE_URL = 'https://fakestoreapi.com/products'

export const getCatalogo = async (): Promise<Product[]> => {
\tconst response = await fetch(BASE_URL)

\tif (!response.ok) {
\t\tthrow new Error(`Erro ao carregar produtos: ${response.status}`)
\t}

\treturn response.json()
}
```

### Explicação

```ts
import type { Product } from '../types/Product'
```

Importa somente o tipo. Esse import desaparece no JavaScript final porque não é código executado.

```ts
const BASE_URL = '...'
```

Guarda a URL em uma constante para evitar repetir a string.

```ts
export const getCatalogo = async (): Promise<Product[]> => {
```

Cria e exporta uma função assíncrona. O retorno declarado é uma lista de produtos.

```ts
const response = await fetch(BASE_URL)
```

`fetch` faz a requisição HTTP. `await` espera a resposta antes de continuar.

```ts
if (!response.ok) {
  throw new Error(...)
}
```

`fetch` não rejeita automaticamente respostas como 404 ou 500. Por isso verificamos `response.ok` e lançamos um erro manualmente.

```ts
return response.json()
```

Converte o corpo da resposta para objetos JavaScript.

Não há fallback local. Se a API falhar, a Home exibe o estado de erro.

## 6. Página Home: estado e regras principais

Arquivo: `src/pages/Home.tsx`

```tsx
import { useEffect, useState } from 'react'
import { getCatalogo } from '../service/api'
import MainContainer from '../components/MainContainer'
import '../Home.css'
import type { Product } from '../types/Product'

function Home() {
\tconst [products, setProducts] = useState<Product[]>([])
\tconst [search, setSearch] = useState('')
\tconst [cart, setCart] = useState<Product[]>([])
\tconst [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

\tfunction addToCart(product: Product) {
\t\tsetCart((items) => [...items, product])
\t}

\tuseEffect(() => {
\t\tlet active = true

\t\tgetCatalogo()
\t\t\t.then((catalog) => {
\t\t\t\tif (active) {
\t\t\t\t\tsetProducts(catalog)
\t\t\t\t\tsetStatus('ready')
\t\t\t\t}
\t\t\t})
\t\t\t.catch(() => {
\t\t\t\tif (active) setStatus('error')
\t\t\t})

\t\treturn () => {
\t\t\tactive = false
\t\t}
\t}, [])

\treturn (
\t\t<MainContainer
\t\t\tcart={cart}
\t\t\tonAddToCart={addToCart}
\t\t\tproducts={products}
\t\t\tsearch={search}
\t\t\tonSearchChange={setSearch}
\t\t\tstatus={status}
\t\t/>
\t)
}

export default Home
```

### Estados

```tsx
const [products, setProducts] = useState<Product[]>([])
```

- `products`: valor atual;
- `setProducts`: função para atualizar;
- `Product[]`: array de produtos;
- `[]`: valor inicial vazio.

```tsx
const [search, setSearch] = useState('')
```

Guarda o texto digitado na busca.

```tsx
const [cart, setCart] = useState<Product[]>([])
```

Guarda os produtos adicionados ao carrinho.

```tsx
const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
```

O status só pode ser uma destas três strings. Isso evita estados escritos incorretamente.

### Função `addToCart`

```tsx
function addToCart(product: Product) {
\tsetCart((items) => [...items, product])
}
```

Recebe um produto tipado e cria um novo array com os itens antigos e o novo produto.

O operador `...items` copia os itens anteriores. Em React, não devemos alterar diretamente o array original.

### `useEffect`

```tsx
useEffect(() => {
  getCatalogo().then(...).catch(...)
}, [])
```

O array vazio `[]` significa que a busca acontece quando a Home é montada.

A função `active` evita atualizar estado depois que o componente foi desmontado.

### Props enviadas

```tsx
<MainContainer
  cart={cart}
  onAddToCart={addToCart}
  products={products}
  search={search}
  onSearchChange={setSearch}
  status={status}
/>
```

Aqui a Home passa dados e funções para o componente filho.

## 7. MainContainer

Arquivo: `src/components/MainContainer.tsx`

```tsx
import SideNavContainer from './SideNavContainer'
import CatalogContainer from './CatalogContainer'
import type { Product } from '../types/Product'

interface MainContainerProps {
\tcart: Product[]
\tonAddToCart: (product: Product) => void
\tproducts: Product[]
\tsearch: string
\tonSearchChange: (value: string) => void
\tstatus: 'loading' | 'ready' | 'error'
}

function MainContainer({ cart, onAddToCart, products, search, onSearchChange, status }: MainContainerProps) {
\treturn (
\t\t<main className="store-shell">
\t\t\t<SideNavContainer cart={cart} />
\t\t\t<CatalogContainer
\t\t\t\tproducts={products}
\t\t\t\tsearch={search}
\t\t\t\tonSearchChange={onSearchChange}
\t\t\t\tstatus={status}
\t\t\t\tonAddToCart={onAddToCart}
\t\t\t/>
\t\t</main>
\t)
}

export default MainContainer
```

### Interface de props

```ts
interface MainContainerProps { ... }
```

Define tudo o que `MainContainer` precisa receber.

```ts
onAddToCart: (product: Product) => void
```

Essa função recebe um `Product` e não retorna valor.

O `MainContainer` não busca dados e não calcula produtos. Ele somente organiza os dois grandes blocos da tela:

```tsx
<SideNavContainer />
<CatalogContainer />
```

## 8. SideNavContainer

Arquivo: `src/components/SideNavContainer.tsx`

```tsx
import type { Product } from '../types/Product'

interface SideNavContainerProps {
\tcart: Product[]
}

function SideNavContainer({ cart }: SideNavContainerProps) {
\tconst cartTotal = cart.reduce((total, product) => total + product.price, 0)

\treturn (
\t\t<aside className="sidebar">
\t\t\t<a className="brand" href="/" aria-label="Página inicial">
\t\t\t\t<span className="brand-mark">L</span>
\t\t\t</a>

\t\t\t<nav className="side-nav" aria-label="Navegação principal">
\t\t\t\t<a className="active" href="#catalogo"> <span>Explorar</span></a>
\t\t\t</nav>

\t\t\t<div className="sidebar-bottom">
\t\t\t\t<p>Seu carrinho</p>
\t\t\t\t<div className="side-cart">
\t\t\t\t\t<span>Total do carrinho</span>
\t\t\t\t\t<strong>R$ {cartTotal.toFixed(2).replace('.', ',')}</strong>
\t\t\t\t</div>
\t\t\t</div>
\t\t</aside>
\t)
}

export default SideNavContainer
```

### `reduce`

```tsx
const cartTotal = cart.reduce((total, product) => total + product.price, 0)
```

O `reduce` percorre todos os produtos do carrinho.

- `total`: acumulador;
- `product`: item atual;
- `product.price`: valor do item;
- `0`: valor inicial.

Exemplo:

```text
cart = [{ price: 10 }, { price: 25 }]
resultado = 0 + 10 + 25
resultado = 35
```

O clique no carrinho não altera esse valor. O valor só muda quando um produto é adicionado pelo botão do card.

## 9. CatalogContainer

Arquivo: `src/components/CatalogContainer.tsx`

```tsx
import { useState } from 'react'
import ProfileContainer from './ProfileContainer'
import SearchContainer from './SearchContainer'
import type { Product } from '../types/Product'

interface CatalogContainerProps {
\tproducts: Product[]
\tsearch: string
\tonSearchChange: (value: string) => void
\tstatus: 'loading' | 'ready' | 'error'
\tonAddToCart: (product: Product) => void
}

function CatalogContainer({ products, search, onSearchChange, status, onAddToCart }: CatalogContainerProps) {
\tconst term = search.trim().toLowerCase()
\tconst [sortOrder, setSortOrder] = useState('default')
\tconst filteredProducts = products.filter(({ title, category }) =>
\t\t`${title} ${category}`.toLowerCase().includes(term),
\t)
\tconst sortedProducts = [...filteredProducts].sort((firstProduct, secondProduct) => {
\t\tif (sortOrder === 'highest') return secondProduct.price - firstProduct.price
\t\tif (sortOrder === 'lowest') return firstProduct.price - secondProduct.price
\t\treturn 0
\t})

\treturn (
\t\t<div className="store-content">
\t\t\t<ProfileContainer />
\t\t\t<SearchContainer search={search} onSearchChange={onSearchChange} sortOrder={sortOrder} onSortChange={setSortOrder} />

\t\t\t<section className="catalog" id="catalogo" aria-label="Catálogo de produtos">
\t\t\t\t<div className="catalog-heading">
\t\t\t\t\t<strong>Todos os produtos</strong>
\t\t\t\t\t<span>{filteredProducts.length} produtos</span>
\t\t\t\t</div>

\t\t\t\t{status === 'loading' && <p className="feedback">Carregando produtos...</p>}
\t\t\t\t{status === 'error' && <p className="feedback error">Não foi possível carregar o catálogo.</p>}
\t\t\t\t{status === 'ready' && filteredProducts.length === 0 && <p className="feedback">Nenhum produto encontrado.</p>}

\t\t\t\t<div className="product-grid">
\t\t\t\t\t{sortedProducts.map((product) => (
\t\t\t\t\t\t<article className="product-card" key={product.id}>
\t\t\t\t\t\t\t<div className="product-image">
\t\t\t\t\t\t\t\t<img src={product.image} alt={product.title} loading="lazy" />
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t\t<p className="product-category">{product.category}</p>
\t\t\t\t\t\t\t<h3>{product.title}</h3>
\t\t\t\t\t\t\t<div className="card-footer">
\t\t\t\t\t\t\t\t<strong>R$ {product.price.toFixed(2).replace('.', ',')}</strong>
\t\t\t\t\t\t\t\t<button type="button" aria-label={`Adicionar ${product.title} ao carrinho`} onClick={() => onAddToCart(product)}>+</button>
\t\t\t\t\t\t\t</div>
\t\t\t\t\t\t</article>
\t\t\t\t\t))}
\t\t\t\t</div>
\t\t\t</section>
\t\t</div>
\t)
}

export default CatalogContainer
```

### Busca

```ts
const term = search.trim().toLowerCase()
```

Remove espaços das pontas e transforma o texto em minúsculo.

```ts
products.filter(({ title, category }) => ...)
```

Mantém produtos cujo título ou categoria contém o termo pesquisado.

### Ordenação

```ts
const sortedProducts = [...filteredProducts].sort(...)
```

`[...]` cria uma cópia. Isso é importante porque `sort` altera o array original.

```ts
if (sortOrder === 'highest')
```

Maior preço primeiro.

```ts
if (sortOrder === 'lowest')
```

Menor preço primeiro.

### Renderização dos cards

```tsx
sortedProducts.map((product) => (...))
```

Para cada produto, cria um `<article>`.

```tsx
key={product.id}
```

A `key` identifica cada item para o React atualizar a lista corretamente.

```tsx
onClick={() => onAddToCart(product)}
```

Ao clicar, envia o produto para a função que está na Home.

## 10. ProfileContainer

Arquivo: `src/components/ProfileContainer.tsx`

```tsx
function ProfileContainer() {
\treturn (
\t\t<section className="profile-hero">
\t\t\t<div className="profile-avatar">A</div>
\t\t\t<div className="profile-copy">
\t\t\t\t<h1>Ateliê Aurora</h1>
\t\t\t\t<p>Rua das Flores, 120 - São Paulo, SP</p>
\t\t\t</div>
\t\t</section>
\t)
}

export default ProfileContainer
```

Esse componente não recebe props porque o perfil é apenas um exemplo fixo para a tela inicial. Em uma aplicação real, o nome e o endereço poderiam vir da API e ser tipados com outra interface.

## 11. SearchContainer

Arquivo: `src/components/SearchContainer.tsx`

```tsx
interface SearchContainerProps {
\tsearch: string
\tonSearchChange: (value: string) => void
\tsortOrder: string
\tonSortChange: (value: string) => void
}

function SearchContainer({ search, onSearchChange, sortOrder, onSortChange }: SearchContainerProps) {
\treturn (
\t\t<div className="search-row">
\t\t\t<label className="search-box">
\t\t\t\t<span className="sr-only">Buscar produtos</span>
\t\t\t\t<span aria-hidden="true">⌕</span>
\t\t\t\t<input
\t\t\t\t\ttype="search"
\t\t\t\t\tplaceholder="Buscar no catálogo"
\t\t\t\t\tvalue={search}
\t\t\t\t\tonChange={(event) => onSearchChange(event.target.value)}
\t\t\t\t/>
\t\t\t</label>
\t\t\t<select value={sortOrder} onChange={(event) => onSortChange(event.target.value)}>
\t\t\t\t<option value="default">Ordenar por</option>
\t\t\t\t<option value="highest">Maior preço</option>
\t\t\t\t<option value="lowest">Menor preço</option>
\t\t\t</select>
\t\t</div>
\t)
}

export default SearchContainer
```

### Como o input funciona

```tsx
value={search}
```

O valor vem do estado da Home.

```tsx
onChange={(event) => onSearchChange(event.target.value)}
```

Cada alteração chama a função recebida por props e atualiza o estado no componente pai.

Esse padrão é chamado de componente controlado.

## 12. Entrada da aplicação

Arquivo: `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Home from './pages/Home'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
```

### Explicação

```tsx
createRoot(document.getElementById('root')!)
```

Encontra o elemento `<div id="root">` do HTML e informa ao TypeScript que ele existe. O `!` é uma afirmação de que o valor não é `null`.

```tsx
<StrictMode>
```

Ajuda a encontrar problemas durante o desenvolvimento. Em desenvolvimento, alguns efeitos podem ser executados mais de uma vez para detectar problemas; isso não significa que a aplicação fará duas requisições em produção.

## 13. Código global de CSS

Arquivo: `src/index.css`

```css
* {
\tbox-sizing: border-box;
}

body {
\tmin-width: 320px;
\tmargin: 0;
}
```

### Classes e regras

Não há classes neste arquivo. São regras globais:

- `*`: seleciona todos os elementos;
- `box-sizing: border-box`: inclui padding e borda dentro da largura definida;
- `body`: remove a margem padrão do navegador;
- `min-width: 320px`: evita que a interface fique estreita demais em telas pequenas.

## 14. CSS da aplicação

Arquivo: `src/Home.css`

### Variáveis de cor

```css
:root {
\t--dark: #17171c;
\t--dark-soft: #202a2c;
\t--text: #24302f;
\t--muted: #68726d;
\t--light: #f4f0e8;
\t--white: #fffdf9;
\t--border: #d8d2c7;
\t--green: #82e5c1;
\t--orange: #d85d3b;
}
```

`--nome` cria uma variável CSS. Depois ela é usada com `var(--nome)`.

Benefício: para trocar uma cor, você altera um único lugar.

### Estrutura principal

```css
.store-shell {
\tdisplay: flex;
\tmin-height: 100vh;
\tbackground: var(--light);
}
```

- `display: flex`: coloca sidebar e conteúdo na mesma linha;
- `min-height: 100vh`: ocupa pelo menos a altura da janela;
- `background`: cor geral da aplicação.

### Sidebar fixa

```css
.sidebar {
\tposition: fixed;
\tinset: 0 auto 0 0;
\tdisplay: flex;
\twidth: 240px;
\tflex-direction: column;
\tpadding: 30px 22px;
\tcolor: #e8e8ed;
\tbackground: var(--dark);
}
```

- `position: fixed`: fica presa à tela durante a rolagem;
- `inset: 0 auto 0 0`: topo `0`, direita automática, baixo `0`, esquerda `0`;
- `width`: largura da barra;
- `flex-direction: column`: empilha logo, navegação e carrinho;
- `padding`: espaço interno.

```css
.store-content {
\twidth: calc(100% - 240px);
\tmargin-left: 240px;
}
```

Como a sidebar saiu do fluxo normal por ser fixa, o conteúdo recebe `margin-left` igual à largura dela.

### Logo

```css
.brand {
\tcolor: #fff;
\ttext-decoration: none;
}

.brand-mark {
\tdisplay: grid;
\twidth: 34px;
\theight: 34px;
\tplace-items: center;
\tcolor: var(--dark);
\tbackground: var(--green);
\tborder-radius: 50%;
}
```

`.brand-mark` é um círculo de 34 por 34 pixels. `place-items: center` centraliza o conteúdo.

### Link Explorar

```css
.side-nav {
\tdisplay: grid;
\tgap: 8px;
\tmargin-top: 58px;
}

.side-nav a {
\tdisplay: block;
\tpadding: 12px 14px;
\tcolor: #94949f;
\tborder-radius: 4px;
\ttext-decoration: none;
}

.side-nav a.active {
\tcolor: var(--dark);
\tbackground: var(--green);
}
```

- `.side-nav`: organiza os links;
- `.side-nav a`: transforma o link em bloco clicável;
- `.active`: indica a página atual com fundo diferente.

### Carrinho da sidebar

```css
.sidebar-bottom {
\tmargin-top: auto;
\tpadding-top: 22px;
\tborder-top: 1px solid #292930;
}

.side-cart {
\tdisplay: flex;
\talign-items: center;
\tjustify-content: space-between;
\tpadding: 12px;
\tcolor: #dddde3;
\tbackground: #202026;
\tborder: 1px solid #303038;
\tborder-radius: 7px;
}
```

`margin-top: auto` empurra o carrinho para o final da sidebar.

### Perfil

```css
.profile-hero {
\tdisplay: flex;
\talign-items: center;
\tgap: 24px;
\tpadding: 48px clamp(24px, 5vw, 72px) 36px;
\tbackground: var(--dark-soft);
}

.profile-avatar {
\tdisplay: grid;
\twidth: 104px;
\theight: 104px;
\tflex-shrink: 0;
\tplace-items: center;
\tcolor: var(--dark);
\tbackground: var(--green);
\tborder-radius: 50%;
}

.profile-copy h1 {
\tmargin: 0 0 10px;
\tcolor: #fff;
}

.profile-copy p {
\tmargin: 0;
\tcolor: #c2c4c9;
}
```

O perfil usa flex para manter avatar e texto lado a lado. `flex-shrink: 0` impede o avatar de diminuir.

### Busca e select

```css
.search-row {
\tdisplay: flex;
\talign-items: center;
\tgap: 12px;
\tpadding: 22px clamp(24px, 5vw, 72px);
\tbackground: var(--light);
}

.search-box {
\tdisplay: flex;
\twidth: min(520px, 100%);
\talign-items: center;
\tgap: 10px;
\tpadding: 0 14px;
\tbackground: var(--white);
\tborder: 1px solid var(--border);
\tborder-radius: 4px;
}

.search-box input {
\twidth: 100%;
\tpadding: 12px 0;
\tborder: 0;
\toutline: 0;
\tbackground: transparent;
}

.search-row select {
\tpadding: 12px;
\tcolor: var(--text);
\tbackground: var(--white);
\tborder: 1px solid var(--border);
\tborder-radius: 4px;
}
```

- `.search-row`: coloca input e select lado a lado;
- `min(520px, 100%)`: usa no máximo 520px, mas nunca ultrapassa o espaço disponível;
- `outline: 0`: remove a borda padrão do input, pois o contêiner já possui borda.

### Catálogo e cards

```css
.catalog {
\tpadding: 35px clamp(24px, 5vw, 72px) 70px;
\tcolor: var(--text);
}

.catalog-heading {
\tdisplay: flex;
\talign-items: center;
\tjustify-content: space-between;
\tmargin-bottom: 27px;
\tborder-bottom: 1px solid var(--border);
}

.product-grid {
\tdisplay: grid;
\tgrid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
\tgap: 20px;
}
```

- `.catalog`: espaçamento da área;
- `.catalog-heading`: título à esquerda e quantidade à direita;
- `.product-grid`: grade responsiva;
- `auto-fill`: cria quantas colunas couberem;
- `minmax(190px, 1fr)`: cada card tem no mínimo 190px e divide o espaço restante.

```css
.product-card {
\toverflow: hidden;
\tbackground: var(--white);
\tborder: 1px solid var(--border);
\tborder-radius: 6px;
}

.product-image {
\tdisplay: grid;
\theight: 220px;
\toverflow: hidden;
\tpadding: 24px;
\tplace-items: center;
\tbackground: #f0f0ec;
}

.product-image img {
\tdisplay: block;
\twidth: 100%;
\theight: 100%;
\tobject-fit: cover;
}
```

- `overflow: hidden`: corta qualquer conteúdo que ultrapasse o card;
- `height`: mantém todos os placeholders iguais;
- `object-fit: cover`: preenche o espaço mantendo a proporção e corta o excesso;
- `display: block`: remove espaços extras que imagens inline podem criar.

```css
.product-category,
.product-card h3,
.card-footer {
\tmargin-right: 16px;
\tmargin-left: 16px;
}
```

Agrupa seletores que compartilham as mesmas margens.

```css
.card-footer {
\tdisplay: flex;
\talign-items: center;
\tjustify-content: space-between;
\tmargin-bottom: 16px;
}
```

Coloca preço e botão `+` em lados opostos.

### Estados

```css
.feedback {
\tpadding: 25px 0;
\tcolor: var(--muted);
}

.feedback.error {
\tcolor: var(--orange);
}
```

A mesma classe base define o estado normal. `.error` altera somente a cor do erro.

### Texto acessível visualmente escondido

```css
.sr-only {
\tposition: absolute;
\twidth: 1px;
\theight: 1px;
\tpadding: 0;
\toverflow: hidden;
\tclip: rect(0, 0, 0, 0);
\twhite-space: nowrap;
}
```

O texto continua disponível para leitores de tela, mas não ocupa espaço visual. É usado no label da busca.

### Responsividade

```css
@media (max-width: 680px) {
\t.store-shell { flex-direction: column; }
\t.sidebar { position: static; width: 100%; min-height: auto; padding: 18px 20px; }
\t.store-content { width: 100%; margin-left: 0; }
}
```

Quando a tela tem até 680px:

- o layout deixa de ser horizontal;
- a sidebar deixa de ser fixa;
- a sidebar ocupa a largura inteira;
- o conteúdo remove a margem lateral.

Isso evita que uma sidebar de 240px consuma quase toda a tela do celular.

## 15. O que estudar para reproduzir

### Passo 1: criar o tipo

Comece definindo o formato dos dados:

```ts
export interface Product {
  id: number
  title: string
  price: number
  category: string
  image: string
}
```

### Passo 2: criar o serviço

Depois faça uma função que retorna `Promise<Product[]>`:

```ts
export async function getCatalogo(): Promise<Product[]> {
  const response = await fetch(URL)
  if (!response.ok) throw new Error('Erro')
  return response.json()
}
```

### Passo 3: criar estado na página

```tsx
const [products, setProducts] = useState<Product[]>([])
```

A página é o lugar adequado para controlar dados que serão usados por várias partes.

### Passo 4: buscar os dados

```tsx
useEffect(() => {
  getCatalogo().then(setProducts)
}, [])
```

### Passo 5: criar props tipadas

```tsx
interface CatalogProps {
  products: Product[]
}
```

### Passo 6: filtrar e renderizar

```tsx
const filteredProducts = products.filter((product) => ...)

return filteredProducts.map((product) => (
  <article key={product.id}>{product.title}</article>
))
```

### Passo 7: adicionar ao carrinho

```tsx
const [cart, setCart] = useState<Product[]>([])

function addToCart(product: Product) {
  setCart((items) => [...items, product])
}
```

### Passo 8: somar com `reduce`

```tsx
const total = cart.reduce((sum, product) => sum + product.price, 0)
```

### Passo 9: estilizar por responsabilidade

Crie primeiro o layout principal, depois:

1. sidebar;
2. perfil;
3. busca;
4. grade;
5. card;
6. responsividade.

## 16. Comandos do projeto

```bash
npm run dev
```

Inicia o servidor de desenvolvimento.

```bash
npm run lint
```

Verifica problemas de estilo e regras do código.

```bash
npm run typecheck
```

Verifica os tipos TypeScript sem gerar arquivos.

```bash
npm run build
```

Gera o build de produção.

## 17. Checklist para explicar em uma entrevista

- A interface `Product` define o formato recebido da API.
- `api.ts` concentra a chamada HTTP.
- `Home` controla estados e efeitos.
- Props levam dados e funções para os filhos.
- `MainContainer` organiza a estrutura da tela.
- `SideNavContainer` mostra a navegação e o total do carrinho.
- `CatalogContainer` filtra, ordena e cria os cards.
- `SearchContainer` é um componente controlado.
- `reduce` soma os preços do carrinho.
- `map` cria um card para cada produto.
- `object-fit: cover` ajusta a imagem ao placeholder.
- `@media` adapta o layout para telas pequenas.
