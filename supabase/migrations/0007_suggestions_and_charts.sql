-- 1. Order suggestions: how fast each flavor sells, and how many packs of 10 to order
--    so the shop has enough for p_cover_days.
-- 2. Chart data for the dashboard: sales per day (or per week for long periods),
--    sales per hour of the day, and the top 10 flavors. Days and hours are Kosovo time.

create or replace function public.restock_suggestions(p_cover_days integer default 14, p_window_days integer default 28)
returns table (
  product_id uuid, name text, flavor text, category text, image_url text, stock integer,
  sold integer, per_week numeric, days_left integer, suggested_packs integer
)
language plpgsql stable security definer set search_path = public as $$
declare
  v_days numeric;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;
  -- A young shop has fewer days of history than the window: divide by the real number of days.
  select greatest(1, least(p_window_days, extract(epoch from now() - min(s.created_at)) / 86400))
    into v_days
    from sales s where s.created_at > now() - make_interval(days => p_window_days);
  v_days := coalesce(v_days, p_window_days);

  return query
  select p.id, p.name, p.flavor, c.name, p.image_url, p.stock,
         coalesce(x.units, 0)::integer,
         round(coalesce(x.units, 0) * 7.0 / v_days, 1),
         case when coalesce(x.units, 0) = 0 then null
              else floor(p.stock / (x.units / v_days))::integer end,
         greatest(0, ceil((coalesce(x.units, 0) / v_days * p_cover_days - p.stock) / 10.0))::integer
    from products p
    left join categories c on c.id = p.category_id
    left join (
      select s.product_id as pid, sum(s.quantity)::numeric as units
        from sales s
       where s.created_at > now() - make_interval(days => p_window_days)
       group by s.product_id
    ) x on x.pid = p.id
   where p.active
   order by c.name nulls last, p.name, p.flavor;
end $$;

create or replace function public.admin_charts(p_from timestamptz default null, p_to timestamptz default null)
returns json language plpgsql stable security definer set search_path = public as $$
declare
  v_tz      constant text := 'Europe/Belgrade';
  v_from    timestamptz := coalesce(p_from, '-infinity'::timestamptz);
  v_to      timestamptz := coalesce(p_to, 'infinity'::timestamptz);
  v_start   date;
  v_end     date;
  v_bucket  text;
  v_result  json;
begin
  if not public.is_admin() then raise exception 'NOT_ALLOWED'; end if;

  v_start := coalesce((p_from at time zone v_tz)::date,
                      (select min(created_at at time zone v_tz)::date from sales),
                      (now() at time zone v_tz)::date);
  v_end   := coalesce(((p_to at time zone v_tz) - interval '1 second')::date, (now() at time zone v_tz)::date);
  v_bucket := case when v_end - v_start > 62 then 'week' else 'day' end;

  select json_build_object(
    'bucket', v_bucket,
    'by_time', (
      select coalesce(json_agg(json_build_object(
               't', b::date,
               'revenue', coalesce(s.revenue, 0),
               'units', coalesce(s.units, 0),
               'profit', coalesce(s.profit, 0)) order by b), '[]'::json)
        from generate_series(date_trunc(v_bucket, v_start::timestamp),
                             date_trunc(v_bucket, v_end::timestamp),
                             ('1 ' || v_bucket)::interval) b
        left join (
          select date_trunc(v_bucket, created_at at time zone v_tz) as k,
                 sum(quantity * unit_price) as revenue,
                 sum(quantity) as units,
                 sum(quantity * (unit_price - unit_cost)) as profit
            from sales where created_at >= v_from and created_at < v_to
           group by 1
        ) s on s.k = b),
    'by_hour', (
      select json_agg(json_build_object('h', h, 'units', coalesce(s.units, 0)) order by h)
        from generate_series(0, 23) h
        left join (
          select extract(hour from created_at at time zone v_tz)::int as hh, sum(quantity) as units
            from sales where created_at >= v_from and created_at < v_to
           group by 1
        ) s on s.hh = h),
    'top_flavors', (
      select coalesce(json_agg(t), '[]'::json) from (
        select product_name as name, sum(quantity) as units, sum(quantity * unit_price) as revenue
          from sales where created_at >= v_from and created_at < v_to
         group by product_name order by sum(quantity) desc, product_name limit 10) t)
  ) into v_result;
  return v_result;
end $$;

revoke execute on function public.restock_suggestions(integer, integer) from public, anon;
revoke execute on function public.admin_charts(timestamptz, timestamptz) from public, anon;
grant execute on function public.restock_suggestions(integer, integer) to authenticated;
grant execute on function public.admin_charts(timestamptz, timestamptz) to authenticated;
