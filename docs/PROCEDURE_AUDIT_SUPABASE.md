# Procédure — exécuter les scripts d'audit dans Supabase et transmettre les résultats

> Les deux scripts sont **consultatifs** : une seule instruction `SELECT` chacun, aucune écriture, aucun `GRANT`, aucune modification de configuration. Vérifié localement (PostgreSQL 16) et par recherche de mots-clés DML/DDL.

## Qui
Une personne qui a déjà accès au tableau de bord Supabase du projet (propriétaire ou administrateur). Aucun nouvel accès n'est à créer.

## AUDIT-001 — schéma et sécurité
1. Ouvrir Supabase → projet AppSAC → **SQL Editor** → **New query**.
2. Copier tout le contenu de `sql/audit/AUDIT-001-schema-securite.sql` (bouton « Raw » sur GitHub, puis tout sélectionner) et le coller.
3. Cliquer **Run**. Résultat : une colonne `audit`, une ligne par élément (`01_TABLE …` à `14_BUCKET …`).
4. Cliquer **Export → CSV** (ou « Download CSV ») au-dessus des résultats.
5. Avant d'envoyer, ouvrir le fichier et chercher (Ctrl+F) `key`, `secret`, `password`, `token`, `sk_`, `eyJ` : les sections 08 et 10 contiennent le **code** des fonctions ; si une valeur secrète y apparaît, la remplacer par `***` et le signaler (ce serait un constat de sécurité en soi).
6. Transmettre le CSV dans ce fil du projet (pas par e-mail, pas sur GitHub : le dépôt est public).

Contenu : uniquement des catalogues système (tables, colonnes, RLS, politiques, droits, fonctions, triggers, vues, publication realtime, buckets) et le **nombre** de profils par rôle. Aucune identité, adresse ou donnée métier.

## AUDIT-002 — identifier les deux comptes « constatateur développeur »
1. Nouvelle requête, coller `sql/audit/AUDIT-002-comptes-constatateur-developpeur.sql`.
2. Remplacer `ADRESSE_ADMIN_1` et `ADRESSE_ADMIN_2` par les deux adresses de connexion **dans l'éditeur uniquement** (ne jamais les enregistrer dans le dépôt).
3. **Run**. Attendu : **2 lignes**, `actif = true`, `nb_comptes_meme_adresse = 1`.
4. Transmettre seulement : `prefixe_uuid`, `role`, `actif`, `email_confirme`, `nb_comptes_meme_adresse` (une capture recadrée suffit). L'UUID complet n'est pas nécessaire : le script d'attribution (SQL-36) retrouve les comptes par adresse et s'arrête si le résultat n'est pas exactement un compte actif par adresse.

Les UUID ne sont **pas** déduits des identifiants GitHub.

## Ce qu'il ne faut jamais transmettre
Clés `service_role`/`secret`, mots de passe, `CRON_SECRET`, clé VAPID privée, chaîne de connexion à la base, export de tables métier (`signalements`, `profiles` complet…), captures montrant des noms ou adresses de citoyens.

## Ensuite
Claude analyse le résultat (RLS de `profiles` pour S1, droits des fonctions, buckets) et rédige `docs/AUDIT_RLS.md`. **Aucune** migration (SQL-35, SQL-36 ou correctif RLS) n'est exécutée en production sans l'accord explicite de Martin.
