# L&H Cosméticos — site

Site estático (HTML, CSS e JavaScript puros), sem build e sem dependências.
Visual preto & dourado, foco em body splash.

**Publicar o site, ligar o painel e o Melhor Envio:** veja [GUIA-PUBLICACAO.md](GUIA-PUBLICACAO.md).

## Como visualizar
```
node dev-server.mjs
```
Abra http://localhost:5500

## Onde editar
| O quê | Arquivo |
|---|---|
| WhatsApp, e-mail, redes, frete grátis, nº de parcelas, juros, desconto Pix | `js/data.js` → `STORE` |
| Tabela de frete (PAC/SEDEX por região do CEP, prazo de postagem, valor por item extra) | `js/data.js` → `SHIPPING` |
| Produtos, preços, promoções (`oldPrice`), estoque, fotos, notas olfativas | `js/data.js` → `PRODUCTS` |
| Categorias (as vazias somem do site sozinhas) | `js/data.js` → `CATEGORIES` |
| Banners da página inicial | `js/home.js` → `SLIDES` |
| Cores e fontes | `css/style.css` → `:root` |
| Logo | `img/logo-mark.svg` (monograma) · `img/logo-original.webp` (arte original) |

## Painel de estoque (`/admin.html`)
Pelo painel você altera, sem mexer em código: **estoque** (+ / −), **esgotado**, **preço**,
**preço "de"** (promoção) e **mostrar/ocultar** o produto. O site atualiza sozinho:
- estoque 0 → selo "Esgotado", compra bloqueada e botão "Avise-me pelo WhatsApp";
- até 5 unidades → "Últimas X unidades";
- a sacola não aceita mais unidades do que há em estoque.

Sem banco conectado, o painel abre em **modo demonstração** (as alterações valem só no navegador usado).

### Conectar o banco (uma vez, ~10 minutos)
1. Crie uma conta grátis em https://supabase.com e um projeto (região: São Paulo).
2. **SQL Editor → New query**: cole o conteúdo de `supabase/setup.sql`, troque o
   e-mail na última linha pelo seu e clique em **Run**.
3. **Authentication → Sign In / Providers**: desligue **"Allow new users to sign up"**.
4. **Authentication → Users → Add user → Create new user**: seu e-mail (o mesmo do
   passo 2) e uma senha forte. Marque "Auto Confirm User".
5. **Project Settings → API**: copie a **Project URL** e a chave **anon public** e cole em
   `js/data.js` → `SUPABASE` (`url` e `anonKey`). A chave "anon" é pública por natureza;
   **nunca** use a chave "service_role" no site.
6. Abra `/admin.html`, entre com seu e-mail e senha. Na primeira alteração de cada
   produto ele passa a ser controlado pelo painel.

## Cadastrar um produto
Copie um bloco de produto em `PRODUCTS` e altere os campos. Fotos:
coloque em `img/produtos/` e use `images: ['img/produtos/minha-foto.jpg']`.
Sem foto, use a ilustração automática: `images: [art('#cor', 'Nome no rótulo')]`
(tipos: `'mist'` splash, `'lotion'` creme, `'kit'`, `'oil'`).

Produtos com `exemplo: true` são de demonstração e devem ser substituídos pelos reais.

## Categorias
`body-splash`, `kits`, `hidratantes`, `perfumes`, `beleza`. Perfumes e Beleza aparecem
automaticamente no menu assim que houver um produto nelas.

## Pagamento online (futuro)
`js/checkout.js` → função `submitOrder()`: hoje envia o pedido pelo WhatsApp; troque pela chamada ao gateway
(Mercado Pago, Pagar.me, Stripe…) usando `Cart.items()` e `Cart.subtotal()`.
