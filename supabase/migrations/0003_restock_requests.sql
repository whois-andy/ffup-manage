-- "To order" list: employees report a flavor that is missing or running out,
-- the admin sees the reports, prints the list and marks them as ordered.
-- Adding stock to a product closes its open reports by itself.

create table if not exists public.restock_requests (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  reported_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  resolved_at  timestamptz,
  resolved_by  uuid references public.profiles (id) on delete set null
);
create index if not exists restock_requests_open_idx on public.restock_requests (product_id) where resolved_at is null;
-- One open report per product per person (tapping twice does not count twice).
create unique index if not exists restock_requests_one_open
  on public.restock_requests (product_id, reported_by) where resolved_at is null;

alter table public.restock_requests enable row level security;

drop policy if exists restock_admin_select on public.restock_requests;
create policy restock_admin_select on public.restock_requests for select to authenticated
  using (public.is_admin());

-- Any active employee or admin. Returns nothing about other people's reports.
create or replace function public.report_missing(p_product_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'NOT_ALLOWED'; end if;
  if not exists (select 1 from products where id = p_product_id and active) then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;
  insert into restock_requests (product_id, reported_by)
  values (p_product_id, auth.uid())
  on conflict (product_id, reported_by) where resolved_at is null do nothing;
end $$;

-- Admin: mark products as ordered (closes all their open reports).
create or replace function public.resolve_restock(p_product_ids uuid[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  update restock_requests set resolved_at = now(), resolved_by = auth.uid()
   where resolved_at is null and product_id = any (p_product_ids);
end $$;

-- Admin: the list, one row per product.
create or replace function public.restock_list()
returns table (
  product_id uuid, name text, flavor text, category text, image_url text,
  stock integer, reports bigint, reporters text, first_reported timestamptz
)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.flavor, c.name, p.image_url, p.stock,
         count(r.id), string_agg(distinct coalesce(pr.full_name, '—'), ', '), min(r.created_at)
  from restock_requests r
  join products p on p.id = r.product_id
  left join categories c on c.id = p.category_id
  left join profiles pr on pr.id = r.reported_by
  where public.is_admin() and r.resolved_at is null
  group by p.id, p.name, p.flavor, c.name, p.image_url, p.stock
  order by c.name nulls last, p.name, p.flavor;
$$;

-- Buying stock closes the open reports for that product.
create or replace function public.close_restock_on_purchase()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update restock_requests set resolved_at = now(), resolved_by = new.created_by
   where product_id = new.product_id and resolved_at is null;
  return new;
end $$;
drop trigger if exists stock_purchases_close_restock on public.stock_purchases;
create trigger stock_purchases_close_restock after insert on public.stock_purchases
  for each row execute function public.close_restock_on_purchase();

revoke execute on function public.report_missing(uuid) from public, anon;
revoke execute on function public.resolve_restock(uuid[]) from public, anon;
revoke execute on function public.restock_list() from public, anon;
revoke execute on function public.close_restock_on_purchase() from public, anon, authenticated;
grant execute on function public.report_missing(uuid) to authenticated;
grant execute on function public.resolve_restock(uuid[]) to authenticated;
grant execute on function public.restock_list() to authenticated;
