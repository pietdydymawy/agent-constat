-- Retour arrière de SQL-35 (et SQL-36). À n'utiliser qu'en cas de problème.
-- Supprime les permissions complémentaires et leur journal. Aucune table
-- existante de l'application n'est touchée.
begin;
drop function if exists public.appsac_journal_autorisations(int);
drop function if exists public.appsac_retirer_permission(uuid, text);
drop function if exists public.appsac_attribuer_permission(uuid, text);
drop function if exists public.appsac_catalogue_permissions();
drop function if exists public.appsac_liste_autorisations();
drop function if exists public.appsac_mes_permissions();
drop function if exists public.appsac_a_permission(text);
drop table if exists public.permission_audit_log;
drop table if exists public.user_permissions;
drop table if exists public.permissions_catalogue;
commit;
