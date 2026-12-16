-- Limitation du nombre d'actions sensibles (ex. création de commandes) par client.
-- La clé est une empreinte (hachage salé) de l'adresse IP : l'adresse n'est jamais stockée.
create table public.rate_limit_hits (
  id bigint generated always as identity primary key,
  bucket text not null check (char_length(bucket) <= 40),
  key_hash text not null check (char_length(key_hash) = 64),
  created_at timestamptz not null default now()
);
create index rate_limit_hits_lookup on public.rate_limit_hits (bucket, key_hash, created_at desc);

alter table public.rate_limit_hits enable row level security;
-- Aucune règle RLS : table inaccessible aux visiteurs et aux comptes connectés.

/**
 * Enregistre une tentative et indique si elle est autorisée :
 * au plus p_max tentatives par fenêtre de p_window_seconds secondes.
 * Les entrées de plus de 2 jours sont purgées au passage.
 */
create or replace function public.consume_rate_limit(
  p_bucket text, p_key_hash text, p_window_seconds integer, p_max integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- Sérialise les appels concurrents pour une même clé.
  perform pg_advisory_xact_lock(hashtext(p_bucket || ':' || p_key_hash));

  select count(*) into v_count
  from public.rate_limit_hits
  where bucket = p_bucket and key_hash = p_key_hash
    and created_at > now() - make_interval(secs => p_window_seconds);

  if v_count >= p_max then
    return false;
  end if;

  insert into public.rate_limit_hits (bucket, key_hash) values (p_bucket, p_key_hash);
  delete from public.rate_limit_hits where created_at < now() - interval '2 days';
  return true;
end;
$$;

revoke all on function public.consume_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer) to service_role;
revoke all on table public.rate_limit_hits from anon, authenticated;
