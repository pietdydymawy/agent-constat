-- ═════════════════════════════════════════════════════════════════
-- SQL-39 — Attribution de « Rédaction RGP et Environnement » (MODÈLE : les adresses
-- ne sont pas versionnées dans le dépôt ; remplacer les 4 marqueurs dans l'éditeur Supabase).
-- Prérequis : SQL-35 et SQL-38 lancés.
-- Pourquoi un script : personne ne peut s'attribuer une permission à soi-même dans l'onglet
-- Autorisations (règle de sécurité de SQL-35).
--
-- Étape 1 : VÉRIFIER (lancer seule, lire le résultat).
--           Chaque adresse doit renvoyer exactement UNE ligne, actif = true,
--           avec « constatateur_developpeur » dans la colonne permissions.
-- ═════════════════════════════════════════════════════════════════
select u.email, p.prenom, p.nom, p.actif,
       (select string_agg(up.permission, ', ') from public.user_permissions up
         where up.user_id = u.id and up.revoked_at is null) as permissions
from auth.users u
join public.profiles p on p.id = u.id
where lower(u.email) in (lower('ADRESSE_1'), lower('ADRESSE_2'), lower('ADRESSE_3'), lower('ADRESSE_4'));

-- ═════════════════════════════════════════════════════════════════
-- Étape 2 : ATTRIBUER (seulement si l'étape 1 est correcte).
-- Le bloc s'arrête sans rien écrire si une adresse ne correspond pas à
-- exactement un profil actif.
-- ═════════════════════════════════════════════════════════════════
do $$
declare
  adresses text[] := array['ADRESSE_1', 'ADRESSE_2', 'ADRESSE_3', 'ADRESSE_4'];
  p constant text := 'redaction_rgp_env';
  a text; uid uuid; n int;
begin
  foreach a in array adresses loop
    select count(*), min(u.id::text)::uuid into n, uid
      from auth.users u join public.profiles pr on pr.id = u.id
     where lower(u.email) = lower(a) and pr.actif is true;
    if n <> 1 then
      raise exception 'Adresse % : % profil(s) actif(s) trouvé(s), attribution annulée', a, n;
    end if;
    if not exists (select 1 from public.user_permissions where user_id = uid and permission = p and revoked_at is null) then
      insert into public.user_permissions (user_id, permission, granted_by) values (uid, p, null);
      insert into public.permission_audit_log (actor, target, permission, action) values (null, uid, p, 'attribution');
    end if;
  end loop;
end $$;

-- Étape 3 : contrôle
select p.prenom, p.nom, up.permission, up.granted_at
from public.user_permissions up join public.profiles p on p.id = up.user_id
where up.revoked_at is null and up.permission = 'redaction_rgp_env' order by p.nom;
