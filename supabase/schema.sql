-- QR Studio: таблицы и правила доступа. Выполнить в Supabase → SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  plan text not null default 'free' check (plan in ('free','pro','business')),
  created_at timestamptz not null default now()
);
create table if not exists public.menus (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.menus enable row level security;
-- профиль: читать свой; тариф меняет только сервер (вебхук оплаты, service role)
create policy "own profile" on public.profiles for select using (auth.uid() = id);
-- меню: свои строки полностью, опубликованные читают все (страница по QR)
create policy "own menus" on public.menus for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "public menus" on public.menus for select using (published);
-- лимит меню по тарифу проверяет база, а не браузер
create or replace function public.menu_limit() returns trigger language plpgsql security definer as $$
declare lim int; cnt int;
begin
  select case plan when 'business' then 25 when 'pro' then 5 else 1 end into lim from public.profiles where id = new.user_id;
  select count(*) into cnt from public.menus where user_id = new.user_id;
  if cnt >= coalesce(lim, 1) then raise exception 'menu limit reached for plan'; end if;
  return new;
end $$;
drop trigger if exists menus_limit on public.menus;
create trigger menus_limit before insert on public.menus for each row execute function public.menu_limit();
-- профиль создаётся при первом входе
create or replace function public.new_user() returns trigger language plpgsql security definer as $$
begin insert into public.profiles (id) values (new.id) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user on auth.users;
create trigger on_auth_user after insert on auth.users for each row execute function public.new_user();
