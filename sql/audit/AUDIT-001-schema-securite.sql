-- ════════════════════════════════════════════════════════════════════
-- AUDIT-001 — Schéma et sécurité (CONSULTATIF, LECTURE SEULE)
-- Ne modifie AUCUNE donnée, permission ni configuration : le script est
-- composé d'UNE SEULE instruction SELECT (aucun INSERT/UPDATE/DELETE/
-- CREATE/ALTER/GRANT). Une seule instruction, car l'éditeur SQL de Supabase
-- n'affiche que le résultat de la dernière.
-- Ne lit AUCUNE ligne de données métier : uniquement les catalogues
-- système (structure, règles, droits). Le résultat ne contient ni
-- identité, ni adresse, ni clé secrète.
--
-- Utilisation : Supabase > SQL Editor > New query > coller > Run.
-- Le résultat est une seule colonne « audit » (une ligne par élément).
-- Export : bouton « Export » / « Download CSV » au-dessus des résultats.
-- ════════════════════════════════════════════════════════════════════
with
tables_ as (
  select '01_TABLE' as section, c.relname as objet,
         format('rls=%s force=%s lignes_estimees=%s', c.relrowsecurity, c.relforcerowsecurity, c.reltuples::bigint) as detail
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p')
),
colonnes as (
  select '02_COLONNE', table_name || '.' || column_name,
         format('%s null=%s defaut=%s', data_type, is_nullable, coalesce(column_default,'-'))
  from information_schema.columns where table_schema = 'public'
),
contraintes as (
  select '03_CONTRAINTE', conrelid::regclass::text || ' / ' || conname, pg_get_constraintdef(oid)
  from pg_constraint where connamespace = 'public'::regnamespace
),
politiques as (
  select '04_POLITIQUE_RLS', schemaname || '.' || tablename || ' / ' || policyname,
         format('cmd=%s roles=%s permissive=%s using=%s check=%s', cmd, roles, permissive, coalesce(qual,'-'), coalesce(with_check,'-'))
  from pg_policies where schemaname in ('public','storage')
),
droits_tables as (
  select '05_DROIT_TABLE', table_schema || '.' || table_name || ' → ' || grantee,
         string_agg(privilege_type, ', ' order by privilege_type)
  from information_schema.role_table_grants
  where table_schema in ('public','storage') and grantee in ('anon','authenticated','public')
  group by table_schema, table_name, grantee
),
droits_colonnes as (
  select '06_DROIT_COLONNE', table_name || '.' || column_name || ' → ' || grantee,
         string_agg(privilege_type, ', ' order by privilege_type)
  from information_schema.column_privileges
  where table_schema = 'public' and grantee in ('anon','authenticated')
    and (table_name, grantee, privilege_type) not in (
      select table_name, grantee, privilege_type from information_schema.role_table_grants where table_schema = 'public')
  group by table_name, column_name, grantee
),
fonctions as (
  select '07_FONCTION', p.oid::regprocedure::text,
         format('security_definer=%s volatilite=%s search_path=%s execute=%s',
                p.prosecdef, p.provolatile, coalesce(array_to_string(p.proconfig, ';'),'-'),
                coalesce((select string_agg(distinct g.grantee, ',') from information_schema.routine_privileges g
                          where g.specific_schema = 'public' and g.routine_name = p.proname and g.grantee in ('anon','authenticated','PUBLIC')),'-'))
  from pg_proc p where p.pronamespace = 'public'::regnamespace
),
code_fonctions as (
  select '08_CODE_SECURITY_DEFINER', p.oid::regprocedure::text, pg_get_functiondef(p.oid)
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
),
declencheurs as (
  select '09_TRIGGER', event_object_schema || '.' || event_object_table || ' / ' || trigger_name,
         action_timing || ' ' || event_manipulation || ' : ' || action_statement
  from information_schema.triggers where event_object_schema in ('public','auth','storage')
),
code_triggers as (
  select '10_CODE_FONCTION_TRIGGER', p.oid::regprocedure::text, pg_get_functiondef(p.oid)
  from pg_trigger t join pg_proc p on p.oid = t.tgfoid
  join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
  where not t.tgisinternal and n.nspname in ('public','auth')
),
roles_appli as (
  select '11_VALEURS_ROLE', 'profiles.role = ' || coalesce(role::text,'(null)'), count(*)::text || ' compte(s)'
  from public.profiles group by role
),
vues as (
  select '12_VUE', table_schema || '.' || table_name, left(view_definition, 2000)
  from information_schema.views where table_schema = 'public'
),
publications as (
  select '13_REALTIME', pubname || ' / ' || schemaname || '.' || tablename, ''
  from pg_publication_tables where pubname like 'supabase_realtime%'
),
buckets as (
  select '14_BUCKET', id::text, format('public=%s taille_max=%s types=%s', public, coalesce(file_size_limit::text,'-'), coalesce(array_to_string(allowed_mime_types, ','),'-'))
  from storage.buckets
)
select section || ' | ' || objet || ' | ' || detail as audit from (
  select * from tables_ union all select * from colonnes union all select * from contraintes
  union all select * from politiques union all select * from droits_tables union all select * from droits_colonnes
  union all select * from fonctions union all select * from code_fonctions union all select * from declencheurs
  union all select * from code_triggers union all select * from roles_appli union all select * from vues
  union all select * from publications union all select * from buckets
) x order by 1;

