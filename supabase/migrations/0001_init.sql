-- FFUP Manage: inventory for disposable vapes.
--
-- Security model (the browser is never trusted):
--   * Every table has row level security on.
--   * Admin: full access to products, prices, stock, sales, purchases and employees.
--   * Employee: NO direct access to products, sales or purchases. They only call
--     list_available_products() (no purchase price, no stock numbers), register_sale(),
--     my_recent_sales() and cancel_sale() (their own sale, within 10 minutes).
--   * Nobody can sign up on their own: the very first account becomes the admin,
--     every later account needs an invite that the admin created.

-- ---------------------------------------------------------------- tables

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  email       text,
  role        text not null check (role in ('admin', 'employee')),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.employee_invites (
  email       text primary key check (email = lower(email)),
  full_name   text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (length(trim(name)) > 0),
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid references public.categories (id) on delete set null,
  name            text not null check (length(trim(name)) > 0),
  flavor          text not null default '',
  image_url       text,
  purchase_price  numeric(10, 2) not null default 0 check (purchase_price >= 0),
  selling_price   numeric(10, 2) not null default 0 check (selling_price >= 0),
  stock           integer not null default 0 check (stock >= 0),
  low_stock_at    integer not null default 5 check (low_stock_at >= 0),
  active          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Every sale keeps a copy of the price and cost at that moment, so changing a price
-- later never rewrites old profit.
create table if not exists public.sales (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete restrict,
  product_name  text not null,
  employee_id   uuid references public.profiles (id) on delete set null,
  quantity      integer not null check (quantity > 0),
  unit_price    numeric(10, 2) not null,
  unit_cost     numeric(10, 2) not null,
  created_at    timestamptz not null default now()
);
create index if not exists sales_created_at_idx on public.sales (created_at desc);
create index if not exists sales_employee_idx on public.sales (employee_id, created_at desc);

-- Every time stock is bought: this is "money spent on stock".
create table if not exists public.stock_purchases (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete restrict,
  quantity    integer not null check (quantity > 0),
  unit_cost   numeric(10, 2) not null check (unit_cost >= 0),
  note        text,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists stock_purchases_created_at_idx on public.stock_purchases (created_at desc);

-- ---------------------------------------------------------------- helpers

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and active);
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and active and role = 'admin');
$$;

-- ---------------------------------------------------------------- row level security

alter table public.profiles         enable row level security;
alter table public.employee_invites enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.sales            enable row level security;
alter table public.stock_purchases  enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists invites_admin on public.employee_invites;
create policy invites_admin on public.employee_invites for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Sales and purchases are only written through the functions below.
drop policy if exists sales_admin_select on public.sales;
create policy sales_admin_select on public.sales for select to authenticated
  using (public.is_admin());

drop policy if exists purchases_admin_select on public.stock_purchases;
create policy purchases_admin_select on public.stock_purchases for select to authenticated
  using (public.is_admin());

-- The last active admin can never be demoted or switched off (no lock-out).
create or replace function public.protect_last_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.role = 'admin' and old.active and (new.role <> 'admin' or not new.active) then
    if not exists (select 1 from profiles where role = 'admin' and active and id <> old.id) then
      raise exception 'LAST_ADMIN';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists profiles_protect_last_admin on public.profiles;
create trigger profiles_protect_last_admin before update on public.profiles
  for each row execute function public.protect_last_admin();

-- ---------------------------------------------------------------- sign-up gate

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_invite employee_invites%rowtype;
begin
  perform pg_advisory_xact_lock(424242);

  if not exists (select 1 from profiles) then
    insert into profiles (id, full_name, email, role)
    values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), 'Admin'), new.email, 'admin');
    return new;
  end if;

  select * into v_invite from employee_invites where email = lower(new.email);
  if not found then
    raise exception 'SIGNUP_NOT_ALLOWED';
  end if;

  insert into profiles (id, full_name, email, role)
  values (new.id, v_invite.full_name, new.email, 'employee');
  delete from employee_invites where email = v_invite.email;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- employee functions

create or replace function public.list_available_products()
returns table (
  id uuid, name text, flavor text, image_url text,
  selling_price numeric, category text, in_stock boolean
)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.flavor, p.image_url, p.selling_price, c.name, p.stock > 0
  from products p
  left join categories c on c.id = p.category_id
  where public.is_staff() and p.active
  order by c.name nulls last, p.name, p.flavor;
$$;

create or replace function public.register_sale(p_product_id uuid, p_quantity integer default 1)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_product products%rowtype;
  v_id uuid;
begin
  if not public.is_staff() then raise exception 'NOT_ALLOWED'; end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then raise exception 'BAD_QUANTITY'; end if;

  select * into v_product from products where id = p_product_id for update;
  if not found or not v_product.active then raise exception 'PRODUCT_NOT_FOUND'; end if;
  if v_product.stock < p_quantity then raise exception 'OUT_OF_STOCK'; end if;

  update products set stock = stock - p_quantity, updated_at = now() where id = p_product_id;

  insert into sales (product_id, product_name, employee_id, quantity, unit_price, unit_cost)
  values (
    p_product_id,
    trim(v_product.name || ' ' || v_product.flavor),
    auth.uid(), p_quantity, v_product.selling_price, v_product.purchase_price
  )
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.my_recent_sales()
returns table (
  id uuid, product_name text, quantity integer, unit_price numeric,
  created_at timestamptz, can_cancel boolean
)
language sql stable security definer set search_path = public as $$
  select s.id, s.product_name, s.quantity, s.unit_price, s.created_at,
         s.created_at > now() - interval '10 minutes'
  from sales s
  where public.is_staff() and s.employee_id = auth.uid()
    and s.created_at > now() - interval '24 hours'
  order by s.created_at desc
  limit 30;
$$;

-- Employee: own sale, within 10 minutes. Admin: any sale. Stock goes back.
create or replace function public.cancel_sale(p_sale_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_sale sales%rowtype;
begin
  if not public.is_staff() then raise exception 'NOT_ALLOWED'; end if;
  select * into v_sale from sales where id = p_sale_id for update;
  if not found then raise exception 'SALE_NOT_FOUND'; end if;

  if not public.is_admin() then
    if v_sale.employee_id is distinct from auth.uid()
       or v_sale.created_at < now() - interval '10 minutes' then
      raise exception 'NOT_ALLOWED';
    end if;
  end if;

  update products set stock = stock + v_sale.quantity, updated_at = now() where id = v_sale.product_id;
  delete from sales where id = p_sale_id;
end $$;

-- ---------------------------------------------------------------- admin functions

-- Buying stock: adds to stock and records the money spent.
create or replace function public.add_stock(
  p_product_id uuid, p_quantity integer, p_unit_cost numeric default null, p_note text default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_product products%rowtype;
  v_cost numeric;
  v_id uuid;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  if p_quantity is null or p_quantity < 1 then raise exception 'BAD_QUANTITY'; end if;

  select * into v_product from products where id = p_product_id for update;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;

  v_cost := coalesce(p_unit_cost, v_product.purchase_price);
  if v_cost < 0 then raise exception 'BAD_PRICE'; end if;

  insert into stock_purchases (product_id, quantity, unit_cost, note, created_by)
  values (p_product_id, p_quantity, v_cost, nullif(trim(coalesce(p_note, '')), ''), auth.uid())
  returning id into v_id;

  update products
     set stock = stock + p_quantity, purchase_price = v_cost, updated_at = now()
   where id = p_product_id;
  return v_id;
end $$;

-- Undo a purchase entered by mistake: takes the stock back out.
create or replace function public.delete_purchase(p_purchase_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_purchase stock_purchases%rowtype;
  v_stock integer;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  select * into v_purchase from stock_purchases where id = p_purchase_id for update;
  if not found then raise exception 'PURCHASE_NOT_FOUND'; end if;

  select stock into v_stock from products where id = v_purchase.product_id for update;
  if v_stock < v_purchase.quantity then raise exception 'STOCK_ALREADY_SOLD'; end if;

  update products set stock = stock - v_purchase.quantity, updated_at = now()
   where id = v_purchase.product_id;
  delete from stock_purchases where id = p_purchase_id;
end $$;

-- All the money numbers for the dashboard, for a period.
create or replace function public.admin_stats(p_from timestamptz default null, p_to timestamptz default null)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  v_from timestamptz := coalesce(p_from, '-infinity'::timestamptz);
  v_to   timestamptz := coalesce(p_to, 'infinity'::timestamptz);
  v_result json;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;

  select json_build_object(
    'spent',        (select coalesce(sum(quantity * unit_cost), 0) from stock_purchases
                      where created_at >= v_from and created_at < v_to),
    'units_bought', (select coalesce(sum(quantity), 0) from stock_purchases
                      where created_at >= v_from and created_at < v_to),
    'revenue',      (select coalesce(sum(quantity * unit_price), 0) from sales
                      where created_at >= v_from and created_at < v_to),
    'cost_of_sold', (select coalesce(sum(quantity * unit_cost), 0) from sales
                      where created_at >= v_from and created_at < v_to),
    'profit',       (select coalesce(sum(quantity * (unit_price - unit_cost)), 0) from sales
                      where created_at >= v_from and created_at < v_to),
    'units_sold',   (select coalesce(sum(quantity), 0) from sales
                      where created_at >= v_from and created_at < v_to),
    'sales_count',  (select count(*) from sales
                      where created_at >= v_from and created_at < v_to),
    'stock_units',  (select coalesce(sum(stock), 0) from products where active),
    'stock_value_cost',   (select coalesce(sum(stock * purchase_price), 0) from products where active),
    'stock_value_retail', (select coalesce(sum(stock * selling_price), 0) from products where active),
    'low_stock',    (select count(*) from products where active and stock <= low_stock_at),
    'top_products', (select coalesce(json_agg(t), '[]'::json) from (
                       select product_name as name, sum(quantity) as units,
                              sum(quantity * unit_price) as revenue,
                              sum(quantity * (unit_price - unit_cost)) as profit
                         from sales where created_at >= v_from and created_at < v_to
                        group by product_name order by sum(quantity) desc limit 5) t),
    'by_employee',  (select coalesce(json_agg(t), '[]'::json) from (
                       select coalesce(p.full_name, '—') as name, sum(s.quantity) as units,
                              sum(s.quantity * s.unit_price) as revenue
                         from sales s left join profiles p on p.id = s.employee_id
                        where s.created_at >= v_from and s.created_at < v_to
                        group by p.full_name order by sum(s.quantity * s.unit_price) desc) t)
  ) into v_result;
  return v_result;
end $$;

-- ---------------------------------------------------------------- function permissions

revoke execute on function public.list_available_products() from public, anon;
revoke execute on function public.register_sale(uuid, integer) from public, anon;
revoke execute on function public.my_recent_sales() from public, anon;
revoke execute on function public.cancel_sale(uuid) from public, anon;
revoke execute on function public.add_stock(uuid, integer, numeric, text) from public, anon;
revoke execute on function public.delete_purchase(uuid) from public, anon;
revoke execute on function public.admin_stats(timestamptz, timestamptz) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_last_admin() from public, anon, authenticated;

grant execute on function public.list_available_products() to authenticated;
grant execute on function public.register_sale(uuid, integer) to authenticated;
grant execute on function public.my_recent_sales() to authenticated;
grant execute on function public.cancel_sale(uuid) to authenticated;
grant execute on function public.add_stock(uuid, integer, numeric, text) to authenticated;
grant execute on function public.delete_purchase(uuid) to authenticated;
grant execute on function public.admin_stats(timestamptz, timestamptz) to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------- product pictures

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists product_images_insert on storage.objects;
create policy product_images_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists product_images_update on storage.objects;
create policy product_images_update on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists product_images_delete on storage.objects;
create policy product_images_delete on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
