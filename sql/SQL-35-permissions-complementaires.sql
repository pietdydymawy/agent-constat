-- ════════════════════════════════════════════════════════════════════
-- SQL-35 — Permissions complémentaires (module Rédaction)
-- À lancer UNE fois dans Supabase > SQL Editor, APRÈS validation.
-- Non destructif : crée de nouvelles tables et fonctions, ne modifie
-- aucune table existante. Retour arrière : SQL-35-retour-arriere.sql
--
-- Principe :
--  * le rôle principal (profiles.role) ne change pas ;
--  * une permission complémentaire s'ajoute dans user_permissions ;
--  * aucune écriture directe possible sur ces tables depuis le
--    navigateur (RLS activée, aucune politique, privilèges retirés) ;
--  * tout passe par des fonctions SECURITY DEFINER qui vérifient les
--    droits à CHAQUE appel → une révocation est effective immédiatement,
--    y compris pour les sessions déjà ouvertes ;
--  * personne ne peut s'attribuer ou se retirer une permission lui-même ;
--  * gérer les autorisations ne donne accès à aucun constat.
-- ════════════════════════════════════════════════════════════════════

begin;

-- 1. Catalogue des permissions ------------------------------------------
create table if not exists public.permissions_catalogue (
  code        text primary key,
  libelle     text not null,
  description text not null default '',
  attribuable boolean not null default true,   -- false = prévue, pas encore utilisable
  created_at  timestamptz not null default now()
);

insert into public.permissions_catalogue (code, libelle, description, attribuable) values
  ('constatateur_developpeur', 'Constatateur développeur',
   'Accès au module expérimental de rédaction des constats (phase de développement).', true),
  ('constatateur_testeur', 'Constatateur testeur',
   'Accès de test au module Rédaction pour des collègues désignés. Prévu, pas encore activé.', false),
  ('gestion_autorisations', 'Gestion des autorisations',
   'Attribuer et retirer les permissions complémentaires. Ne donne accès à aucun constat.', true)
on conflict (code) do nothing;

-- 2. Permissions attribuées ----------------------------------------------
create table if not exists public.user_permissions (
  id          bigserial primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  permission  text not null references public.permissions_catalogue(code),
  granted_by  uuid references auth.users(id),          -- null = attribution initiale par script
  granted_at  timestamptz not null default now(),
  revoked_at  timestamptz,
  revoked_by  uuid references auth.users(id)
);
-- Une seule attribution active par (utilisateur, permission)
create unique index if not exists user_permissions_active_uniq
  on public.user_permissions (user_id, permission) where revoked_at is null;

-- 3. Journal des modifications -------------------------------------------
create table if not exists public.permission_audit_log (
  id         bigserial primary key,
  at         timestamptz not null default now(),
  actor      uuid,                 -- null = script d'installation
  target     uuid not null,
  permission text not null,
  action     text not null check (action in ('attribution','retrait'))
);

-- 4. Verrouillage : aucune lecture/écriture directe depuis l'API ---------
alter table public.permissions_catalogue enable row level security;
alter table public.user_permissions      enable row level security;
alter table public.permission_audit_log  enable row level security;
revoke all on public.permissions_catalogue, public.user_permissions, public.permission_audit_log from anon, authenticated;
revoke all on sequence public.user_permissions_id_seq, public.permission_audit_log_id_seq from anon, authenticated;

-- 5. Fonctions -----------------------------------------------------------

-- Vrai si l'utilisateur connecté (profil actif) détient la permission.
-- Utilisable dans les politiques RLS des futures tables du module.
create or replace function public.appsac_a_permission(p text)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.user_permissions up
    join public.profiles pr on pr.id = up.user_id
    where up.user_id = auth.uid()
      and up.permission = p
      and up.revoked_at is null
      and pr.actif is true
  );
$$;

-- Liste des permissions actives de l'utilisateur connecté (pour l'interface).
create or replace function public.appsac_mes_permissions()
returns text[]
language sql stable security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(up.permission order by up.permission), '{}')
  from public.user_permissions up
  join public.profiles pr on pr.id = up.user_id
  where up.user_id = auth.uid()
    and up.revoked_at is null
    and pr.actif is true;
$$;

-- Vue d'administration : utilisateurs et permissions (réservé à gestion_autorisations).
create or replace function public.appsac_liste_autorisations()
returns table (user_id uuid, prenom text, nom text, email text, role text, actif boolean, permissions text[])
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  return query
    select pr.id, pr.prenom::text, pr.nom::text, pr.email::text, pr.role::text, pr.actif,
           coalesce((select array_agg(up.permission order by up.permission)
                     from public.user_permissions up
                     where up.user_id = pr.id and up.revoked_at is null), '{}')
    from public.profiles pr
    order by pr.nom nulls last, pr.prenom nulls last;
end;
$$;

-- Catalogue (réservé à gestion_autorisations).
create or replace function public.appsac_catalogue_permissions()
returns table (code text, libelle text, description text, attribuable boolean)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  return query select c.code, c.libelle, c.description, c.attribuable
               from public.permissions_catalogue c order by c.code;
end;
$$;

-- Attribuer une permission.
create or replace function public.appsac_attribuer_permission(cible uuid, p text)
returns void
language plpgsql volatile security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  if cible = auth.uid() then
    raise exception 'Impossible de modifier ses propres autorisations' using errcode = '42501';
  end if;
  if not exists (select 1 from public.permissions_catalogue where code = p and attribuable) then
    raise exception 'Permission inconnue ou non attribuable';
  end if;
  if not exists (select 1 from public.profiles where id = cible and actif is true) then
    raise exception 'Utilisateur introuvable ou inactif';
  end if;
  if exists (select 1 from public.user_permissions where user_id = cible and permission = p and revoked_at is null) then
    return; -- déjà attribuée
  end if;
  insert into public.user_permissions (user_id, permission, granted_by) values (cible, p, auth.uid());
  insert into public.permission_audit_log (actor, target, permission, action) values (auth.uid(), cible, p, 'attribution');
end;
$$;

-- Retirer une permission.
create or replace function public.appsac_retirer_permission(cible uuid, p text)
returns void
language plpgsql volatile security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  if cible = auth.uid() then
    raise exception 'Impossible de modifier ses propres autorisations' using errcode = '42501';
  end if;
  update public.user_permissions
     set revoked_at = now(), revoked_by = auth.uid()
   where user_id = cible and permission = p and revoked_at is null;
  if found then
    insert into public.permission_audit_log (actor, target, permission, action) values (auth.uid(), cible, p, 'retrait');
  end if;
end;
$$;

-- Journal (réservé à gestion_autorisations).
create or replace function public.appsac_journal_autorisations(limite int default 100)
returns table (at timestamptz, acteur text, cible text, permission text, action text)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not public.appsac_a_permission('gestion_autorisations') then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;
  return query
    select l.at,
           coalesce(nullif(trim(coalesce(a.prenom,'') || ' ' || coalesce(a.nom,'')), ''), case when l.actor is null then 'Script d''installation' else '?' end),
           coalesce(nullif(trim(coalesce(t.prenom,'') || ' ' || coalesce(t.nom,'')), ''), '?'),
           l.permission, l.action
    from public.permission_audit_log l
    left join public.profiles a on a.id = l.actor
    left join public.profiles t on t.id = l.target
    order by l.at desc
    limit greatest(1, least(coalesce(limite,100), 500));
end;
$$;

-- 6. Droits d'exécution : uniquement les utilisateurs connectés -----------
revoke all on function public.appsac_a_permission(text)                 from public, anon;
revoke all on function public.appsac_mes_permissions()                  from public, anon;
revoke all on function public.appsac_liste_autorisations()              from public, anon;
revoke all on function public.appsac_catalogue_permissions()            from public, anon;
revoke all on function public.appsac_attribuer_permission(uuid, text)   from public, anon;
revoke all on function public.appsac_retirer_permission(uuid, text)     from public, anon;
revoke all on function public.appsac_journal_autorisations(int)         from public, anon;
grant execute on function public.appsac_a_permission(text)               to authenticated;
grant execute on function public.appsac_mes_permissions()                to authenticated;
grant execute on function public.appsac_liste_autorisations()            to authenticated;
grant execute on function public.appsac_catalogue_permissions()          to authenticated;
grant execute on function public.appsac_attribuer_permission(uuid, text) to authenticated;
grant execute on function public.appsac_retirer_permission(uuid, text)   to authenticated;
grant execute on function public.appsac_journal_autorisations(int)       to authenticated;

commit;
