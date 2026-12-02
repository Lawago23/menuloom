-- Menuloom v3: Free собирает до 3 меню без публикации; Pro 10 и публикация; Business 100.
create or replace function public.plan_limits(p text) returns jsonb language sql immutable as $$
  select case p when 'business' then '{"menus":100,"langs":7,"publish":true}'::jsonb
                when 'pro' then '{"menus":10,"langs":7,"publish":true}'::jsonb
                else '{"menus":3,"langs":3,"publish":false}'::jsonb end $$;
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
  if new.published and not (lim->>'publish')::boolean then raise exception 'publishing needs Pro'; end if;
  new.data := jsonb_set(new.data, '{plan}', to_jsonb(coalesce(pl, 'free')));
  return new;
end $$;
