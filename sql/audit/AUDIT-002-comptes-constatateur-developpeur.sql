-- ════════════════════════════════════════════════════════════════════
-- AUDIT-002 — Identifier les comptes qui recevront « constatateur_developpeur »
-- CONSULTATIF : une seule instruction SELECT, ne modifie rien. Remplacer les deux adresses avant de lancer.
-- Résultat attendu : exactement 2 lignes, actif = true.
-- Ne transmettre que les colonnes « prefixe_uuid », « role », « actif »,
-- « nb_comptes_meme_adresse » (pas besoin de l'UUID complet ni du nom).
-- ════════════════════════════════════════════════════════════════════
select left(u.id::text, 8) || '…'          as prefixe_uuid,
       split_part(u.email, '@', 1)         as identifiant_avant_arobase,
       p.role, p.actif,
       u.email_confirmed_at is not null     as email_confirme,
       (select count(*) from auth.users u2 where lower(u2.email) = lower(u.email)) as nb_comptes_meme_adresse
from auth.users u
left join public.profiles p on p.id = u.id
where lower(u.email) in (lower('ADRESSE_ADMIN_1'), lower('ADRESSE_ADMIN_2'))
order by 2;
