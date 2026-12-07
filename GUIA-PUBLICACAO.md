# Guia: colocar a L&H Cosméticos no ar

São 3 etapas, nesta ordem. Leva por volta de 40 minutos no total.

| Etapa | Serviço | Para quê | Custo |
|---|---|---|---|
| 1 | **GitHub** | Hospedar o site | Grátis |
| 2 | **Supabase** | Painel de estoque + frete do Melhor Envio | Grátis |
| 3 | **Melhor Envio** | Cotação real de PAC e SEDEX | Grátis (paga só as etiquetas) |

> **Segurança:** nenhuma senha ou token precisa ser enviado pelo chat. Os únicos
> dados que você me passa são a **Project URL** e a chave **anon public** do Supabase,
> que são públicas por natureza.

---

## Etapa 1 — Publicar o site no GitHub Pages

1. Crie uma conta em **github.com**.
2. Clique em **+ → New repository**.
   - Nome: `lhcosmeticos` (ou outro de sua preferência)
   - Marque **Public** (o GitHub Pages grátis exige repositório público)
   - Clique em **Create repository**.
3. Na página do repositório, clique em **uploading an existing file**.
4. Abra a pasta do projeto no computador e **arraste para o navegador**:
   - as pastas `css`, `img`, `js` e `supabase`
   - todos os arquivos `.html`
   - o arquivo `.nojekyll` (se não aparecer, ative "Itens ocultos" no Explorador de Arquivos)
   - **Não** envie a pasta `.claude`.
5. Clique em **Commit changes**.
6. Vá em **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: **main** e pasta **/ (root)** → **Save**
7. Em 1 a 2 minutos o site estará em `https://SEU-USUARIO.github.io/lhcosmeticos/`.

**Para atualizar o site depois:** repita os passos 3 a 5 com os arquivos alterados
(o GitHub substitui os antigos).

**Domínio próprio (opcional):** registre `lhcosmeticos.com.br` no Registro.br e, em
**Settings → Pages → Custom domain**, siga as instruções do GitHub.

---

## Etapa 2 — Supabase (estoque + função de frete)

### 2.1 Projeto e banco do estoque
1. Crie uma conta em **supabase.com** → **New project** (região **South America (São Paulo)**).
2. **SQL Editor → New query**: cole todo o arquivo `supabase/setup.sql`, troque o
   e-mail da última linha pelo seu e clique em **Run**.
3. **Authentication → Sign In / Providers**: desligue **Allow new users to sign up**.
4. **Authentication → Users → Add user → Create new user**: o mesmo e-mail do passo 2
   e uma senha forte. Marque **Auto Confirm User**.

### 2.2 Função de frete
1. **Edge Functions → Deploy a new function → Via Editor**.
2. Nome da função: **`frete`** (exatamente assim).
3. Apague o código de exemplo e cole todo o conteúdo de
   `supabase/functions/frete/index.ts`. Clique em **Deploy**.
4. Nas configurações da função (**Details**), **desligue "Verify JWT"**
   (a cotação é pública, como em qualquer loja) e salve.

### 2.3 Me envie
Em **Project Settings → API** (ou **API Keys**), copie e me mande:
- **Project URL** (ex.: `https://abcdefgh.supabase.co`)
- chave **anon public**

⚠️ **Nunca** envie nem cole no site a chave **service_role** / **secret**.

---

## Etapa 3 — Melhor Envio

1. Crie a conta em **melhorenvio.com.br** e cadastre o endereço de envio
   (CEP **17511-325**).
2. **Configurações → Permissões de acesso → Gerar novo token**.
   - Nome: `site L&H`
   - Permissão: **Cálculo de fretes** (`shipping-calculate`)
   - Copie o token (ele aparece uma única vez).
3. No Supabase: **Edge Functions → Secrets → Add new secret** e crie:

| Nome | Valor |
|---|---|
| `MELHOR_ENVIO_TOKEN` | o token copiado |
| `CONTACT_EMAIL` | o e-mail da loja |
| `ALLOWED_ORIGIN` | o endereço do site, ex. `https://seu-usuario.github.io` (sem barra no final) |

> Para testar antes no ambiente de testes do Melhor Envio, crie a conta em
> **sandbox.melhorenvio.com.br**, gere o token lá e adicione também o segredo
> `MELHOR_ENVIO_ENV` = `sandbox`. Depois troque o token pelo da conta real e apague
> esse segredo.

---

## Pronto
Depois que eu colocar a URL e a chave anon no site:
- `/admin.html` → painel de estoque (entre com o e-mail e a senha do passo 2.1);
- o frete passa a vir do **Melhor Envio**, com valor e prazo reais;
- se o Melhor Envio estiver fora do ar, o site usa a tabela estimada automaticamente.
