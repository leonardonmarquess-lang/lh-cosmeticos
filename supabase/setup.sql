-- =========================================================
-- L&H Cosméticos — banco de dados do painel de estoque
-- Cole tudo no Supabase → SQL Editor → New query → Run.
-- Antes de rodar, troque o e-mail no final pelo seu.
-- =========================================================

-- Produtos: estoque, preço, preço "de" e visibilidade
create table if not exists public.products (
  id          text primary key,
  stock       integer not null default 0 check (stock >= 0),
  price       numeric(10,2) check (price > 0),
  old_price   numeric(10,2),
  hidden      boolean not null default false,
  coming_soon boolean,
  updated_at  timestamptz not null default now()
);

-- Se a tabela já existia, acrescenta a coluna de "Em breve"
alter table public.products add column if not exists coming_soon boolean;

-- Quem pode editar (só os e-mails desta lista)
create table if not exists public.admins (
  email text primary key
);

alter table public.products enable row level security;
alter table public.admins   enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

-- Qualquer visitante do site pode LER o estoque
drop policy if exists "products_read" on public.products;
create policy "products_read" on public.products
  for select using (true);

-- Só administradoras podem CRIAR e ALTERAR
drop policy if exists "products_insert" on public.products;
create policy "products_insert" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "products_update" on public.products;
create policy "products_update" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- >>> TROQUE PELO SEU E-MAIL (o mesmo que você vai usar para entrar no painel)
insert into public.admins (email) values ('seu-email@exemplo.com')
on conflict do nothing;
