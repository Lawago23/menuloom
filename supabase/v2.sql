-- Menuloom v2: лимиты тарифов на сервере, короткие ссылки, статистика, отзывы.
-- Запуск после schema.sql. Можно запускать повторно.

-- лимиты: тариф берётся только из profiles
create or replace function public.plan_limits(p text) returns jsonb language sql immutable as $$
  select case p when 'business' then '{"menus":15,"langs":7}'::jsonb
                when 'pro' then '{"menus":3,"langs":7}'::jsonb
                else '{"menus":1,"langs":3}'::jsonb end $$;

create or replace function public.menu_limit() returns trigger language plpgsql security definer set search_path = public as $$
declare pl text; lim jsonb; n int;
begin
  select plan into pl from profiles where id = new.user_id;
  lim := plan_limits(coalesce(pl, 'free'));
  if tg_op = 'INSERT' then
    select count(*) into n from menus where user_id = new.user_id;
    if n >= (lim->>'menus')::int then raise exception 'menu limit reached for plan'; end if;
  end if;
  if jsonb_typeof(new.data->'langs') = 'array' and jsonb_array_length(new.data->'langs') > (lim->>'langs')::int then
    raise exception 'language limit reached for plan';
  end if;
  -- надпись Menuloom и тариф в данных меню выставляет сервер
  new.data := jsonb_set(new.data, '{plan}', to_jsonb(coalesce(pl, 'free')));
  return new;
end $$;
drop trigger if exists menus_limit on public.menus;
create trigger menus_limit before insert or update on public.menus for each row execute function public.menu_limit();

-- короткие ссылки
alter table public.menus add column if not exists slug text;
create unique index if not exists menus_slug_key on public.menus (slug) where slug is not null;
alter table public.menus drop constraint if exists menus_slug_check;
alter table public.menus add constraint menus_slug_check check (slug is null or slug ~ '^[a-z0-9][a-z0-9-]{1,40}$');

-- публичное чтение по id или slug, с тарифом владельца
create or replace function public.public_menu(key text) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', m.id, 'data', m.data, 'plan', coalesce(p.plan, 'free'))
  from menus m left join profiles p on p.id = m.user_id
  where m.published and (m.slug = lower(key) or m.id::text = key) limit 1 $$;
grant execute on function public.public_menu(text) to anon, authenticated;

-- статистика без cookie
create table if not exists public.menu_events (
  id bigint generated always as identity primary key,
  menu_id uuid not null references public.menus(id) on delete cascade,
  kind text not null check (kind in ('view','cart','order','waiter','bill')),
  tbl text, amount numeric, created_at timestamptz not null default now());
create index if not exists menu_events_menu_time on public.menu_events (menu_id, created_at);
alter table public.menu_events enable row level security;
drop policy if exists "own events" on public.menu_events;
create policy "own events" on public.menu_events for select using (exists (select 1 from menus m where m.id = menu_id and m.user_id = auth.uid()));

create or replace function public.track(mid uuid, k text, t text default null, amt numeric default null) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from menus where id = mid and published) then return; end if;
  insert into menu_events (menu_id, kind, tbl, amount) values (mid, k, left(t, 12), amt);
end $$;
grant execute on function public.track(uuid, text, text, numeric) to anon, authenticated;

-- отзывы 1–3 звезды: видит только владелец
create table if not exists public.menu_feedback (
  id bigint generated always as identity primary key,
  menu_id uuid not null references public.menus(id) on delete cascade,
  stars int not null check (stars between 1 and 5), body text, tbl text,
  created_at timestamptz not null default now());
alter table public.menu_feedback enable row level security;
drop policy if exists "own feedback" on public.menu_feedback;
create policy "own feedback" on public.menu_feedback for select using (exists (select 1 from menus m where m.id = menu_id and m.user_id = auth.uid()));
drop policy if exists "own feedback delete" on public.menu_feedback;
create policy "own feedback delete" on public.menu_feedback for delete using (exists (select 1 from menus m where m.id = menu_id and m.user_id = auth.uid()));

create or replace function public.send_feedback(mid uuid, s int, b text, t text default null) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from menus where id = mid and published) then return; end if;
  insert into menu_feedback (menu_id, stars, body, tbl) values (mid, greatest(1, least(5, s)), left(b, 1000), left(t, 12));
end $$;
grant execute on function public.send_feedback(uuid, int, text, text) to anon, authenticated;

-- сводка для кабинета: по дням за 30 дней
create or replace function public.menu_stats(mid uuid) returns jsonb language sql stable security invoker as $$
  select coalesce(jsonb_agg(x order by x->>'day'), '[]'::jsonb) from (
    select jsonb_build_object('day', d::date, 'view', count(*) filter (where kind='view'), 'order', count(*) filter (where kind='order'),
      'cart', count(*) filter (where kind='cart'), 'sum', coalesce(sum(amount) filter (where kind='order'),0)) x
    from menu_events, date_trunc('day', created_at) d
    where menu_id = mid and created_at > now() - interval '30 days' group by d) q $$;
grant execute on function public.menu_stats(uuid) to authenticated;
