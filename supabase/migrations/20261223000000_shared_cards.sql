-- One row per visit someone chose to share. The journal itself is never uploaded.
create table public.shared_cards (
  id text primary key check (id ~ '^[a-z0-9]{22}$'),
  key_hash bytea not null,
  name text not null check (length(btrim(name)) between 1 and 44),
  area text not null check (length(btrim(area)) between 1 and 56),
  day date not null,
  taste text not null check (taste in ('okay','good','excellent')),
  atmosphere text not null check (atmosphere in ('quiet','buzzing','loud')),
  purpose text not null check (purpose in ('work','social','both')),
  return_intent text not null check (return_intent in ('no','maybe','yes')),
  created_at timestamptz not null default now()
);
create index shared_cards_created_at on public.shared_cards (created_at);

-- No policies and no grants: the table cannot be listed. Only the functions below reach it.
alter table public.shared_cards enable row level security;
revoke all on public.shared_cards from public, anon, authenticated;

-- Creates a card, or updates it when the caller holds its key. Safe to retry.
create function public.save_card(
  p_id text, p_key text, p_name text, p_area text, p_day date,
  p_taste text, p_atmosphere text, p_purpose text, p_return_intent text
) returns boolean language plpgsql security definer set search_path = '' as $$
declare v_hash bytea := sha256(convert_to(p_key, 'UTF8'));
begin
  if p_key is null or length(p_key) not between 22 and 64 then
    raise exception 'invalid key';
  end if;
  update public.shared_cards set name = p_name, area = p_area, day = p_day, taste = p_taste,
    atmosphere = p_atmosphere, purpose = p_purpose, return_intent = p_return_intent
    where id = p_id and key_hash = v_hash;
  if found then return true; end if;
  -- Crude ceiling on anonymous writes across the whole app.
  if (select count(*) from public.shared_cards where created_at > now() - interval '1 hour') >= 500 then
    raise exception 'too many cards';
  end if;
  insert into public.shared_cards (id, key_hash, name, area, day, taste, atmosphere, purpose, return_intent)
    values (p_id, v_hash, p_name, p_area, p_day, p_taste, p_atmosphere, p_purpose, p_return_intent);
  return true;
end $$;

create function public.get_card(p_id text)
returns table (name text, area text, day date, taste text, atmosphere text, purpose text, return_intent text)
language sql stable security definer set search_path = '' as $$
  select c.name, c.area, c.day, c.taste, c.atmosphere, c.purpose, c.return_intent
  from public.shared_cards c where c.id = p_id
$$;

-- Always true, so it does not reveal whether a card exists.
create function public.remove_card(p_id text, p_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from public.shared_cards where id = p_id and key_hash = sha256(convert_to(p_key, 'UTF8'));
  return true;
end $$;

revoke all on function public.save_card(text,text,text,text,date,text,text,text,text) from public;
revoke all on function public.get_card(text) from public;
revoke all on function public.remove_card(text,text) from public;
grant execute on function public.save_card(text,text,text,text,date,text,text,text,text) to anon, authenticated;
grant execute on function public.get_card(text) to anon, authenticated;
grant execute on function public.remove_card(text,text) to anon, authenticated;
