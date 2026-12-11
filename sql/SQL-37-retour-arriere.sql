-- Retour arrière de SQL-37 : supprime le journal d'utilisation anonyme.
-- Aucune table existante de l'application n'est touchée. Les événements
-- déjà enregistrés sont perdus (ils restent aussi sur chaque téléphone).
begin;
drop function if exists public.appsac_journal_usage_totaux();
drop function if exists public.appsac_journal_usage_ajouter(text,text,text,numeric,int,boolean,boolean,text,boolean);
drop table if exists public.appsac_journal_usage;
commit;
