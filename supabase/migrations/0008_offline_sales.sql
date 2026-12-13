-- Offline sales: a phone without internet keeps its sales and sends them later.
--
-- * Every sale carries a client_id made on the phone. Sending the same sale twice
--   (e.g. the answer got lost on a bad connection) returns the first one: never a double sale.
-- * A sale sent late keeps the time it really happened (p_sold_at), as long as that time
--   is in the last 7 days and not in the future; otherwise it is dated "now".
-- * A late sale is always recorded, because the vape already left the shop. If the stock
--   says there are fewer left than that, the stock goes to 0 instead of refusing the sale.

alter table public.sales add column if not exists client_id uuid;
create unique index if not exists sales_client_id_key on public.sales (client_id) where client_id is not null;

drop function if exists public.register_sale(uuid, integer);

create or replace function public.register_sale(
  p_product_id uuid,
  p_quantity   integer default 1,
  p_client_id  uuid default null,
  p_sold_at    timestamptz default null
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_product products%rowtype;
  v_id      uuid;
  v_late    boolean := p_sold_at is not null;
  v_when    timestamptz := now();
begin
  if not public.is_staff() then raise exception 'NOT_ALLOWED'; end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then raise exception 'BAD_QUANTITY'; end if;

  if p_client_id is not null then
    select id into v_id from sales where client_id = p_client_id;
    if found then return v_id; end if;
  end if;

  if v_late and p_sold_at <= now() and p_sold_at >= now() - interval '7 days' then
    v_when := p_sold_at;
  end if;

  select * into v_product from products where id = p_product_id for update;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  if not v_late and not v_product.active then raise exception 'PRODUCT_NOT_FOUND'; end if;

  if v_product.stock < p_quantity then
    if not v_late then raise exception 'OUT_OF_STOCK'; end if;
    update products set stock = 0, updated_at = now() where id = p_product_id;
  else
    update products set stock = stock - p_quantity, updated_at = now() where id = p_product_id;
  end if;

  insert into sales (product_id, product_name, employee_id, quantity, unit_price, unit_cost, created_at, client_id)
  values (
    p_product_id,
    trim(v_product.name || ' ' || v_product.flavor),
    auth.uid(), p_quantity, v_product.selling_price, v_product.purchase_price, v_when, p_client_id
  )
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.register_sale(uuid, integer, uuid, timestamptz) from public, anon;
grant execute on function public.register_sale(uuid, integer, uuid, timestamptz) to authenticated;
