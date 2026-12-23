-- Accès à l'analyse IA. Aucune donnée de santé ici : seulement des codes hachés et des compteurs.
create table public.acces_analyse (
  id uuid primary key default gen_random_uuid(),
  etiquette text not null,                 -- repère neutre (« testeur 1 »), jamais un nom
  code_hash text not null unique,          -- SHA-256 du code d'invitation
  plafond integer not null default 10 check (plafond >= 0),
  utilisees integer not null default 0 check (utilisees >= 0),
  actif boolean not null default true,
  expire_le timestamptz
);

create table public.compteur_analyse (
  mois date primary key,
  n integer not null default 0 check (n >= 0)
);

alter table public.acces_analyse enable row level security;
alter table public.compteur_analyse enable row level security;
revoke all on public.acces_analyse, public.compteur_analyse from public, anon, authenticated;

-- Réserve une analyse : 'ok', 'code' (inconnu, coupé ou expiré), 'quota' (code épuisé) ou 'complet' (plafond mensuel global).
create function public.reserver_analyse(p_hash text, p_plafond_mois integer) returns text
language plpgsql security definer set search_path = '' as $$
declare
  a public.acces_analyse;
  m date := date_trunc('month', now())::date;
begin
  select * into a from public.acces_analyse where code_hash = p_hash for update;
  if not found or not a.actif or a.expire_le <= now() then return 'code'; end if;
  if a.utilisees >= a.plafond then return 'quota'; end if;
  insert into public.compteur_analyse (mois) values (m) on conflict do nothing;
  update public.compteur_analyse set n = n + 1 where mois = m and n < p_plafond_mois;
  if not found then return 'complet'; end if;
  update public.acces_analyse set utilisees = utilisees + 1 where id = a.id;
  return 'ok';
end $$;

-- Rend l'analyse quand l'IA n'a pas répondu par notre faute.
create function public.rendre_analyse(p_hash text) returns void
language sql security definer set search_path = '' as $$
  update public.acces_analyse set utilisees = greatest(utilisees - 1, 0) where code_hash = p_hash;
  update public.compteur_analyse set n = greatest(n - 1, 0) where mois = date_trunc('month', now())::date;
$$;

revoke all on function public.reserver_analyse(text, integer), public.rendre_analyse(text) from public, anon, authenticated;
grant execute on function public.reserver_analyse(text, integer), public.rendre_analyse(text) to service_role;
