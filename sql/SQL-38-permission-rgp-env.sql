-- ═════════════════════════════════════════════════════════════════
-- SQL-38 — Permission « Rédaction RGP et Environnement »
-- À lancer UNE fois dans Supabase > SQL Editor, APRÈS validation de Martin.
-- Non destructif : ajoute une ligne au catalogue des permissions (SQL-35).
-- Aucune table ni fonction existante n'est modifiée.
-- Retour arrière : SQL-38-retour-arriere.sql
--
-- Principe : tous les agents qui ont déjà « Constatateur développeur » gardent
-- Rédaction pour le stationnement. Seuls ceux qui reçoivent CETTE permission
-- voient aussi les matières RGP et Environnement.
-- L'attribution se fait ensuite dans l'application (onglet Autorisations),
-- agent par agent : aucun nom ni e-mail dans ce script.
-- ═════════════════════════════════════════════════════════════════
begin;
insert into public.permissions_catalogue (code, libelle, description, attribuable) values
  ('redaction_rgp_env', 'Rédaction RGP et Environnement',
   'Accès aux matières RGP et Environnement du module Rédaction (en plus du stationnement). Suppose « Constatateur développeur ».', true)
on conflict (code) do nothing;
commit;
