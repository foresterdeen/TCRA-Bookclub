create table if not exists public.suspended (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.suspended enable row level security;

create or replace function public.is_suspended() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.suspended where user_id = auth.uid()) $$;

create or replace function public.admin_members()
returns table (id uuid, name text, email text, is_admin boolean, suspended boolean)
language sql stable security definer set search_path = '' as
$$
  select u.id, coalesce(u.raw_user_meta_data->>'name', 'Reader'), u.email::text,
    exists (select 1 from public.admins a where a.user_id = u.id),
    exists (select 1 from public.suspended s where s.user_id = u.id)
  from auth.users u where public.is_admin() order by 2
$$;

create or replace function public.admin_member_action(target uuid, action text)
returns void language plpgsql security definer set search_path = '' as
$$
begin
  if public.is_admin() is not true then raise exception 'Admins only'; end if;
  if exists (select 1 from public.admins where user_id = target) then
    raise exception 'Admin accounts cannot be changed here';
  end if;
  if action = 'suspend' then
    insert into public.suspended values (target) on conflict do nothing;
  elsif action = 'restore' then
    delete from public.suspended where user_id = target;
  elsif action = 'delete' then
    delete from public.reflections where user_id = target;
    delete from public.votes where user_id = target;
    update public.suggestions set by_name = 'Former member' where user_id = target;
    delete from auth.users where id = target;
  else
    raise exception 'Unknown action';
  end if;
end
$$;

revoke execute on function public.admin_members(), public.admin_member_action(uuid, text) from public, anon;
grant execute on function public.admin_members(), public.admin_member_action(uuid, text) to authenticated;

-- Suspended members can still read, but cannot add, change or remove anything.
do $$
declare t text;
begin
  foreach t in array array['member_data','push_subscriptions','reflections','suggestions','votes'] loop
    execute format('drop policy if exists no_suspended_insert on public.%I', t);
    execute format('drop policy if exists no_suspended_update on public.%I', t);
    execute format('drop policy if exists no_suspended_delete on public.%I', t);
    execute format('create policy no_suspended_insert on public.%I as restrictive for insert to authenticated with check (not public.is_suspended())', t);
    execute format('create policy no_suspended_update on public.%I as restrictive for update to authenticated using (not public.is_suspended())', t);
    execute format('create policy no_suspended_delete on public.%I as restrictive for delete to authenticated using (not public.is_suspended())', t);
  end loop;
end
$$;
