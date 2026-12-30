-- Invitations à durée limitée : le délai part du premier Éclairage, pas de l'envoi du code.
-- duree_mois vide : pas de limite de temps (invitations déjà distribuées).
alter table public.acces_analyse add column duree_mois integer check (duree_mois > 0);

-- Ajoute 'expire' (test terminé) aux réponses : 'ok', 'code' (inconnu ou coupé), 'quota', 'complet'.
create or replace function public.reserver_analyse(p_hash text, p_plafond_mois integer) returns text
language plpgsql security definer set search_path = '' as $$
declare
  a public.acces_analyse;
  m date := date_trunc('month', now())::date;
begin
  select * into a from public.acces_analyse where code_hash = p_hash for update;
  if not found or not a.actif then return 'code'; end if;
  if a.expire_le <= now() then return 'expire'; end if;
  if a.utilisees >= a.plafond then return 'quota'; end if;
  insert into public.compteur_analyse (mois) values (m) on conflict do nothing;
  update public.compteur_analyse set n = n + 1 where mois = m and n < p_plafond_mois;
  if not found then return 'complet'; end if;
  update public.acces_analyse set utilisees = utilisees + 1,
    expire_le = coalesce(expire_le, now() + make_interval(months => duree_mois)) where id = a.id;
  return 'ok';
end $$;
