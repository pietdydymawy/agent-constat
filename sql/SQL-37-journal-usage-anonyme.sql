-- ════════════════════════════════════════════════════════════════════
-- SQL-37 — Journal d'utilisation ANONYME du module Rédaction
-- À lancer UNE fois dans Supabase > SQL Editor, APRÈS validation.
-- Non destructif : crée une table et deux fonctions, ne modifie aucune
-- table existante. Retour arrière : SQL-37-retour-arriere.sql
--
-- But (demande de Martin, 11/12/2026) : garder une trace de l'usage pour
-- pouvoir montrer l'intérêt de l'application, sans l'analyser et sans
-- surveiller les agents.
--
-- Anonymat :
--  * aucun identifiant d'agent, aucun identifiant de constat ;
--  * aucune donnée de contrevenant (ni plaque, ni nom, ni adresse, ni lieu) ;
--  * la date est gardée au jour (pas d'heure).
--  Limite honnête : avec très peu d'utilisateurs, un jour d'usage peut
--  encore se rattacher à une personne. Ne pas croiser avec les plannings.
--
-- Sécurité :
--  * RLS activée, aucune politique, privilèges retirés : aucune lecture ni
--    écriture directe depuis le navigateur ;
--  * ajout uniquement via appsac_journal_usage_ajouter(), réservé aux
--    comptes ayant la permission constatateur_developpeur, valeurs contrôlées ;
--  * lecture uniquement en totaux (appsac_journal_usage_totaux), réservée à
--    la permission gestion_autorisations.
-- ════════════════════════════════════════════════════════════════════

begin;

create table if not exists public.appsac_journal_usage (
  id          bigserial primary key,
  jour        date not null default (now() at time zone 'Europe/Brussels')::date,
  evenement   text not null check (evenement in ('constat_cree','numero_attribue','brouillon_enregistre','word_produit','plaque_lue','plaque_utilisee','excel_exporte')),
  matiere     text check (matiere in ('statio','rgp','env')),
  infraction  text check (infraction ~ '^[a-z0-9_]{0,40}$'),
  minutes     numeric(6,1) check (minutes >= 0 and minutes <= 10080),
  photos      smallint check (photos between 0 and 5),
  signe       boolean,
  zoom        boolean,
  plaque      text check (plaque in ('proposee','partielle','non_lue')),
  plaque_gardee boolean
);

alter table public.appsac_journal_usage enable row level security;
revoke all on table public.appsac_journal_usage from public, anon, authenticated;
revoke all on sequence public.appsac_journal_usage_id_seq from public, anon, authenticated;

-- Ajout d'un événement (aucun identifiant de personne n'est enregistré).
create or replace function public.appsac_journal_usage_ajouter(
  p_evenement text, p_matiere text default null, p_infraction text default null,
  p_minutes numeric default null, p_photos int default null, p_signe boolean default null,
  p_zoom boolean default null, p_plaque text default null, p_plaque_gardee boolean default null)
returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('constatateur_developpeur') then
    raise exception 'Permission insuffisante' using errcode = '42501';
  end if;
  insert into public.appsac_journal_usage(evenement, matiere, infraction, minutes, photos, signe, zoom, plaque, plaque_gardee)
  values (p_evenement, p_matiere, nullif(p_infraction,''), round(p_minutes, 1), p_photos, p_signe, p_zoom, p_plaque, p_plaque_gardee);
end;
$$;

-- Totaux par mois et par événement (pas de détail ligne à ligne).
create or replace function public.appsac_journal_usage_totaux()
returns table(mois text, evenement text, matiere text, nombre bigint, minutes_moyennes numeric)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Permission insuffisante' using errcode = '42501';
  end if;
  return query
    select to_char(j.jour, 'YYYY-MM'), j.evenement, coalesce(j.matiere, ''), count(*), round(avg(j.minutes), 1)
    from public.appsac_journal_usage j
    group by 1, 2, 3
    order by 1 desc, 2, 3;
end;
$$;

revoke all on function public.appsac_journal_usage_ajouter(text,text,text,numeric,int,boolean,boolean,text,boolean) from public, anon;
revoke all on function public.appsac_journal_usage_totaux() from public, anon;
grant execute on function public.appsac_journal_usage_ajouter(text,text,text,numeric,int,boolean,boolean,text,boolean) to authenticated;
grant execute on function public.appsac_journal_usage_totaux() to authenticated;

commit;

-- Contrôle après exécution (doit renvoyer 0 ligne et aucune erreur) :
-- select * from public.appsac_journal_usage limit 5;
