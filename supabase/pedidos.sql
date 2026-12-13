-- =========================================================
-- L&H Cosméticos — contas de clientes, pedidos e rastreio
-- Rode DEPOIS do setup.sql (ele cria a função is_admin()).
-- Cole tudo no Supabase → SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (não apaga dados).
-- =========================================================

-- ---------- Perfil da cliente (dados para preencher o checkout) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  nome        text check (char_length(nome) <= 120),
  telefone    text check (char_length(telefone) <= 20),
  cep         text check (char_length(cep) <= 9),
  cidade      text check (char_length(cidade) <= 80),
  endereco    text check (char_length(endereco) <= 160),
  numero      text check (char_length(numero) <= 20),
  complemento text check (char_length(complemento) <= 120),
  updated_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles_own_select" on public.profiles;
create policy "profiles_own_select" on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists "profiles_own_insert" on public.profiles;
create policy "profiles_own_insert" on public.profiles
  for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles_own_update" on public.profiles;
create policy "profiles_own_update" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ---------- Pedidos ----------
create table if not exists public.orders (
  id             bigint generated always as identity primary key,
  code           text not null unique,
  user_id        uuid references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  status         text not null default 'recebido'
                 check (status in ('recebido', 'pago', 'separando', 'enviado', 'entregue', 'cancelado')),
  status_history jsonb not null default '[]'::jsonb,
  tracking_code  text,
  nome           text not null,
  telefone       text not null,
  email          text,
  cep            text,
  cidade         text,
  endereco       text,
  numero         text,
  complemento    text,
  pagamento      text,
  frete_servico  text,
  frete_prazo    text,
  frete_valor    numeric(10,2) not null default 0,
  subtotal       numeric(10,2) not null default 0,
  total          numeric(10,2) not null default 0,
  items          jsonb not null
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_created_idx on public.orders (created_at desc);
alter table public.orders enable row level security;

-- A cliente vê só os pedidos dela; a administradora vê todos.
-- Ninguém grava direto na tabela: criar e alterar é só pelas funções abaixo.
drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------- Criar pedido (usada pelo checkout do site) ----------
-- Funciona com ou sem conta. Os preços são conferidos com a tabela products.
create or replace function public.create_order(p jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code   text;
  v_items  jsonb := '[]'::jsonb;
  v_sub    numeric(10,2) := 0;
  v_frete  numeric(10,2);
  v_price  numeric(10,2);
  v_qty    int;
  it       jsonb;
  v_phone  text := regexp_replace(coalesce(p->>'telefone', ''), '\D', '', 'g');
begin
  if char_length(trim(coalesce(p->>'nome', ''))) < 2 or char_length(p->>'nome') > 120 then
    raise exception 'Nome inválido';
  end if;
  if char_length(v_phone) < 10 or char_length(v_phone) > 13 then
    raise exception 'WhatsApp inválido';
  end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') < 1 or jsonb_array_length(p->'items') > 30 then
    raise exception 'Itens inválidos';
  end if;

  for it in select * from jsonb_array_elements(p->'items') loop
    v_qty := least(greatest(coalesce((it->>'qty')::int, 1), 1), 99);
    select price into v_price from public.products where id = it->>'id';
    v_price := coalesce(v_price, (it->>'price')::numeric, 0);
    v_sub := v_sub + v_price * v_qty;
    v_items := v_items || jsonb_build_object(
      'id', left(it->>'id', 80), 'name', left(it->>'name', 160), 'volume', left(coalesce(it->>'volume', ''), 60),
      'image', left(coalesce(it->>'image', ''), 300), 'qty', v_qty, 'price', v_price);
  end loop;

  v_frete := least(greatest(coalesce((p->>'frete_valor')::numeric, 0), 0), 1000);

  loop
    v_code := 'LH' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.orders where code = v_code);
  end loop;

  insert into public.orders (code, user_id, nome, telefone, email, cep, cidade, endereco, numero, complemento,
                             pagamento, frete_servico, frete_prazo, frete_valor, subtotal, total, items, status_history)
  values (v_code, auth.uid(), left(trim(p->>'nome'), 120), v_phone, left(p->>'email', 160), left(p->>'cep', 9),
          left(p->>'cidade', 80), left(p->>'endereco', 160), left(p->>'numero', 20), left(p->>'complemento', 120),
          left(coalesce(p->>'pagamento', 'Pix'), 30), left(p->>'frete_servico', 40), left(p->>'frete_prazo', 40),
          v_frete, v_sub, v_sub + v_frete, v_items,
          jsonb_build_array(jsonb_build_object('status', 'recebido', 'at', now())));
  return v_code;
end;
$$;

-- ---------- Acompanhar pedido sem conta (código + WhatsApp) ----------
-- Devolve só o andamento: não mostra endereço nem dados pessoais.
create or replace function public.track_order(p_code text, p_phone text)
returns table (code text, created_at timestamptz, status text, status_history jsonb, tracking_code text,
               frete_servico text, frete_prazo text, total numeric, items jsonb)
language sql
security definer
stable
set search_path = public
as $$
  select o.code, o.created_at, o.status, o.status_history, o.tracking_code, o.frete_servico, o.frete_prazo, o.total, o.items
  from public.orders o
  where o.code = upper(trim(p_code))
    and char_length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 8
    and right(o.telefone, 8) = right(regexp_replace(p_phone, '\D', '', 'g'), 8)
  limit 1;
$$;

-- ---------- Atualizar status e rastreio (só administradora) ----------
create or replace function public.admin_update_order(p_id bigint, p_status text, p_tracking text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Sem permissão';
  end if;
  update public.orders o
     set status_history = case when o.status is distinct from p_status
                               then o.status_history || jsonb_build_object('status', p_status, 'at', now())
                               else o.status_history end,
         status        = p_status,
         tracking_code = nullif(upper(trim(coalesce(p_tracking, ''))), ''),
         updated_at    = now()
   where o.id = p_id;
end;
$$;

-- ---------- Permissões ----------
grant select, insert, update on public.profiles to authenticated;
grant select on public.orders to authenticated;
revoke all on function public.create_order(jsonb) from public;
revoke all on function public.track_order(text, text) from public;
revoke all on function public.admin_update_order(bigint, text, text) from public;
grant execute on function public.create_order(jsonb) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.admin_update_order(bigint, text, text) to authenticated;
