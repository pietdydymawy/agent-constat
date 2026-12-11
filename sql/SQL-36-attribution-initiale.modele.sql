-- ════════════════════════════════════════════════════════════════════
-- SQL-36 — Attribution initiale (MODÈLE : les adresses ne sont pas
-- versionnées dans le dépôt). La version remplie est transmise à part.
-- Prérequis : SQL-35 lancé.
--
-- Étape 1 : VÉRIFIER l'identité des comptes (lancer seule, lire le résultat).
--           Chaque adresse doit renvoyer exactement UNE ligne, actif = true.
-- ════════════════════════════════════════════════════════════════════
select u.id, u.email, p.prenom, p.nom, p.role, p.actif
from auth.users u
join public.profiles p on p.id = u.id
where lower(u.email) in (lower('ADRESSE_ADMIN_1'), lower('ADRESSE_ADMIN_2'));

-- ════════════════════════════════════════════════════════════════════
-- Étape 2 : ATTRIBUER (lancer seulement si l'étape 1 est correcte).
-- Le bloc s'arrête sans rien écrire si une adresse ne correspond pas à
-- exactement un profil actif.
-- ════════════════════════════════════════════════════════════════════
do $$
declare
  adresses text[] := array['ADRESSE_ADMIN_1', 'ADRESSE_ADMIN_2'];
  perms    text[] := array['constatateur_developpeur', 'gestion_autorisations'];
  a text; p text; uid uuid; n int;
begin
  foreach a in array adresses loop
    select count(*), min(u.id::text)::uuid into n, uid
      from auth.users u join public.profiles pr on pr.id = u.id
     where lower(u.email) = lower(a) and pr.actif is true;
    if n <> 1 then
      raise exception 'Adresse % : % profil(s) actif(s) trouvé(s), attribution annulée', a, n;
    end if;
    foreach p in array perms loop
      if not exists (select 1 from public.user_permissions where user_id = uid and permission = p and revoked_at is null) then
        insert into public.user_permissions (user_id, permission, granted_by) values (uid, p, null);
        insert into public.permission_audit_log (actor, target, permission, action) values (null, uid, p, 'attribution');
      end if;
    end loop;
  end loop;
end $$;

-- Étape 3 : contrôle
select p.prenom, p.nom, up.permission, up.granted_at
from public.user_permissions up join public.profiles p on p.id = up.user_id
where up.revoked_at is null order by p.nom, up.permission;
