-- Private launch list. The public API accepts one address and cannot read the list.
begin;
create table public.app_waitlist (
  email text primary key,
  joined_at timestamptz not null default now()
);
create index app_waitlist_joined_at on public.app_waitlist(joined_at);
alter table public.app_waitlist enable row level security;
revoke all on public.app_waitlist from public, anon, authenticated;

create function public.join_waitlist(p_email text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  address text := lower(btrim(p_email));
begin
  if address is null or length(address) > 254 or length(split_part(address,'@',1)) > 64
    or address !~ '^[^@[:space:]]+@[a-z0-9]([a-z0-9-]*[a-z0-9])?([.][a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'
    or address ~ '(^[.]|[.]@|[.][.])' then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  -- Serialize the global write ceiling. Do not reveal whether an email is registered.
  perform pg_advisory_xact_lock(728391);
  if (select count(*) from public.app_waitlist where joined_at >= now() - interval '1 hour') >= 500 then
    raise exception 'waitlist busy' using errcode = 'P0001';
  end if;
  insert into public.app_waitlist(email) values (address) on conflict do nothing;
  return true;
end $$;
revoke all on function public.join_waitlist(text) from public;
grant execute on function public.join_waitlist(text) to anon, authenticated;
commit;
