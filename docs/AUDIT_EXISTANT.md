# Audit de l'existant — module Rédaction (Phase 1)

> **Statut au 11/12/2026 : audit en grande partie fait, avec des limites.**
> - ✅ Modèles Word (22) et classeurs Excel (3) : analysés.
> - ✅ Code front-end : analysé à partir de l'archive `admin.zip` transmise par Martin (22 fichiers, environ 4 Mo). L'archive semble contenir **l'application complète** (toutes les pages), mais elle **ne contient ni historique Git, ni scripts SQL, ni configuration**. Voir §1.2.
> - ✅ Dépôt GitHub `pietdydymawy/agent-constat` : **lisible depuis le 11/12/2026 à 10 h** (clone superficiel de `main`, dernier commit `ff39cbf` du 11/12/2026). Une seule branche (`main`), pas de travaux en cours visibles. **L'écriture (push) est encore refusée** à cette session. Le dépôt est **plus récent que admin.zip** : il contient en plus `api/` (fonctions serverless Vercel), `package.json` et `vercel.json`, ainsi que des notifications push dans agent.html, auth.html, appsac-db.js et sw.js. Voir §1.3.
> - ⛔ Supabase (schéma réel, **politiques RLS**, triggers, buckets, quotas) et Vercel : **non vérifiés**. Tout ce qui suit sur la base de données est **déduit des appels faits par le front-end**.

## 1. État réel de l'application

### 1.1 Nature

Application web **statique** (HTML, CSS et JavaScript « vanilla » dans chaque page, sans framework ni étape de build). Elle est installable en PWA. Supabase est appelé directement depuis le navigateur avec la clé publique (*publishable*).

| Fichier | Lignes | Rôle |
|---|---|---|
| index.html | 19 | redirection vers auth.html |
| auth.html | 567 | connexion, inscription (demande d'accès), aiguillage selon le rôle, menu d'accueil admin/chef |
| agent.html | 2 825 | **App Agent** : écran de choix (Agent Terrain, Signalement, Planning, Horaires, Collectes Ipalle), puis modes et onglets (Sacs, Fouiller, Dépôts, Missions, Suivi vélos/encombrants, Historique) |
| chef.html | 1 115 | tableau de bord du chef : suivi, missions, signalements, planning et horaires (PDF), exports |
| pool.html | 825 | pool administratif : signaler un dépôt depuis le bureau |
| proprete.html | 318 | service propreté : dépôts du jour en temps réel |
| admin.html | 1 147 | administration : validation des comptes, rôles, désactivation, statistiques |
| appsac-db.js | 151 | couche d'accès : signalements, missions, validations, config, dépôts |
| export-tools.js | 62 | export d'un tableau en XLSX ou PDF (bibliothèques chargées au premier export) |
| ipalle-data.js | 6 558 | calendriers Ipalle 2026–2027 : zones 1 à 10, rues, dates PMC et cartons |
| lib-xlsx.js | — | SheetJS **0.18.5** (copie locale) |
| lib-jspdf.js, lib-autotable.js | — | jsPDF 2.5.1, AutoTable 3.8.2 |
| sw.js | 4 | service worker **sans cache** (sert uniquement à rendre l'application installable) |
| manifest.webmanifest + icônes/badges | — | PWA |

Dépendances externes chargées par CDN : `@supabase/supabase-js@2` (jsDelivr, **version non figée, sans contrôle d'intégrité SRI**), Leaflet 1.9.4 (unpkg), Google Fonts (DM Sans). Les services externes appelés : tuiles OpenStreetMap, géocodage inverse Nominatim et Photon (komoot), liens Google Maps.

### 1.2 Ce qui manque (archive et dépôt)

- **Les scripts SQL** : le code fait référence à « SQL-26 », « SQL-28 », « SQL-29 » et « SQL-31 », ce qui suppose une série de scripts numérotés, conservés ailleurs.
- `.gitignore`, README, workflows GitHub, CLAUDE.md, dossier `docs/` (absents du dépôt aussi).
- Les scripts SQL ne sont **pas dans le dépôt** non plus.
- La définition des fonctions RPC `appsac_partenaires` et `appsac_sessions_liees`, des triggers (création du profil à l'inscription) et des politiques RLS.

### 1.3 Éléments présents seulement dans le dépôt

| Fichier | Rôle |
|---|---|
| `vercel.json` | une tâche cron quotidienne, `/api/rappels`, à 6 h UTC |
| `package.json` | dépendances des fonctions : `web-push`, `@supabase/supabase-js` |
| `api/_push.js` | utilitaires : client Supabase **service_role côté serveur** (variable d'environnement `SUPABASE_SERVICE_ROLE_KEY`), Web Push (clé VAPID publique en dur, clé privée en variable d'environnement) |
| `api/notify.js` | POST : vérifie le jeton de l'utilisateur, `actif` et le rôle (agent, chef, admin, pool), puis notifie les agents (nouveau signalement, nouvelle mission, test) |
| `api/rappels.js` | cron protégé par `CRON_SECRET` : rappels des encombrants (J+1) et des vélos (J+30) à vérifier |
| table `push_subscriptions` | abonnements push (déduite du code) |

Variables d'environnement Vercel attendues : `SUPABASE_URL` (facultative), `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_CONTACT`, `CRON_SECRET`. Leurs valeurs n'ont pas été vues, ce qui est normal. La clé `service_role` n'est utilisée que côté serveur ✅.
Pour le module Rédaction, `api/` fournit le bon modèle pour les opérations sensibles côté serveur (par exemple attribuer une permission, ou contrôler la numérotation), si elles ne passent pas par des RPC SQL.

## 2. Architecture actuelle (déduite du code)

- **Pages indépendantes.** Chaque page recrée son client Supabase (URL et clé dupliquées dans 6 fichiers) et refait son contrôle d'accès au chargement.
- **Tables utilisées** : `profiles`, `signalements`, `agent_sessions`, `missions`, `mission_validations`, `depots`, `config`, `velos_abandonnes`, `encombrants`, `suivi_verifications`, `documents`.
- **Multi-organisation** : un `org_id` est porté par `profiles` et repris dans les insertions.
- **Temps réel** : canaux Supabase Realtime sur les signalements (agent, pool) et sur les profils (admin).
- **Stockage** : un seul bucket, `documents`, pour les PDF de planning et d'horaires, lu par `getPublicUrl` (il est donc **public**). Si le bucket est absent, le PDF est stocké en base64 dans `config` (3 Mo au maximum).
- **Photos** (signalements, missions, vélos, encombrants) : redimensionnées dans le navigateur (≤ 800 px, JPEG qualité 0,6–0,65) et **stockées en base64 dans des colonnes de la base**. L'original n'est pas conservé.
- **Géolocalisation** : `watchPosition` pendant le mode Terrain. Le tracé GPS et la liste des dépôts du jour sont gardés dans le **localStorage** de l'appareil. Seuls les compteurs (sacs conformes et non conformes, documents trouvés, distance, partenaire) sont synchronisés dans `agent_sessions`.
- **Hors connexion** : rien de prévu. Le service worker ne met rien en cache, et en l'absence de réseau les écritures échouent avec un message d'erreur.
- **Données Ipalle** : fichier statique `ipalle-data.js`, chargé au démarrage d'agent.html et de pool.html (106 Ko). Les rues de 2027 ne sont vérifiées que pour les zones 1 à 4, selon l'en-tête du fichier.
- **Exports existants** : tableaux XLSX et PDF (chef). **Aucune génération Word n'existe.**

## 3. Fonctionnement actuel des rôles

- Table `profiles` : `id`, `prenom`, `nom`, `email`, `role`, `role_pref`, `actif`, `org_id`, `created_at`.
- Rôles : `admin`, `chef`, `agent` (valeur par défaut), `pool`, `proprete`. **Un seul rôle par utilisateur.**
- Inscription libre (`signUp`) avec `role_pref` (agent ou pool) dans les métadonnées. Le compte reste « en attente » tant que `actif` est faux. Un admin l'active et choisit le rôle.
- Contrôle d'accès **dans le navigateur, au chargement de chaque page** :

| Page | Rôles admis par le contrôle JS |
|---|---|
| agent.html | agent, admin, chef |
| chef.html | admin, chef |
| pool.html | pool, admin, chef |
| proprete.html | proprete, admin, chef |
| admin.html | **admin, chef** (le menu n'affiche la carte Administration qu'aux admins, mais un chef peut ouvrir la page directement) |

- Les opérations d'administration (activer, changer le rôle, désactiver, supprimer un profil) sont des **`update`/`delete` directs sur `profiles` depuis le navigateur**. Leur sécurité repose **entièrement sur les politiques RLS**, que je n'ai pas pu lire.
- Il n'existe aucune notion de permission complémentaire, et aucun journal des modifications de rôle.
- Révocation : la désactivation n'est prise en compte dans l'interface qu'au prochain chargement de page. Dans les données, l'effet dépend de la façon dont la RLS lit `actif` (non vérifié).

## 4. Modifications nécessaires pour le rôle « Constatateur développeur »

Détail dans **ROLES_ET_PERMISSIONS.md**. En résumé :
1. Nouvelle table `user_permissions`, plus un journal `permission_audit_log`. Le rôle principal reste inchangé, ce qui reste compatible avec le modèle « un rôle par profil ».
2. Fonction `has_permission()` en `SECURITY DEFINER`, appelée par la RLS à chaque requête, donc avec une révocation immédiate.
3. RPC `grant_permission` / `revoke_permission` réservées à une permission `gestion_autorisations`, distincte de toute lecture de constats.
4. Ajout dans admin.html d'un onglet « Autorisations » (liste, attribution, retrait, journal), qui passe par les RPC et non par des `update` directs.
5. Attribution initiale par une migration qui cible les **UUID** des deux comptes, à identifier dans `profiles` (non encore vérifiés : il n'y a pas d'accès à la base).
6. **Prérequis de sécurité** : vérifier, et corriger si besoin, les politiques RLS de `profiles` (voir SECURITE.md, S1).

## 5. Emplacement prévu du bouton Rédaction

Dans **agent.html**, sur l'écran de choix `#modeScreen`, entre le bouton « Agent Terrain » (`startMode('terrain')`, vers la ligne 662) et le bouton « Signalement » (`startMode('signalement')`, vers la ligne 670). Il reprendra la classe `mode-btn` et une couleur dédiée, et ne sera inséré dans le DOM que si `has_permission('constatateur_developpeur')` répond vrai. La page du module sera **un nouveau fichier `redaction.html`**, avec son propre contrôle d'accès et protégé par la RLS. Cela évite d'alourdir agent.html (2 825 lignes) et permet de charger les bibliothèques DOCX à la demande.

## 6. Inventaire des modèles Word — FAIT

Voir **INVENTAIRE_MODELES.md**. Points saillants : 22 modèles reçus (il manque Hachuré et 4 Cartons) ; 3 familles de gabarits ; **dates de clôture dynamiques** et **transmission affirmée dès la génération** ; **signatures manuscrites incorporées** ; **6 modèles contiennent les données d'anciens dossiers réels**.

## 7. Analyse des trois classeurs Excel — FAIT

Voir **DICTIONNAIRE_DONNEES.md**. Points saillants : référentiels dupliqués dans les trois classeurs ; correspondance Word ↔ Excel partiellement rompue ; validation des rues défectueuse ; civilité et date de naissance déduites du RN ; **données personnelles réelles** dans les trois classeurs.
Réutilisation possible dans l'application : `ipalle-data.js` couvre déjà les zones et dates de collecte, ce qui remplace les données figées des modèles Cartons. En revanche, le code ne contient **aucun référentiel de rues ni de marques**.

## 8. Risques de sécurité identifiés

Voir **SECURITE.md**. Les plus importants :
- **S1 (critique, non vérifiable sans Supabase)** : toutes les écritures de rôle se font depuis le navigateur. Si une politique RLS permet à un utilisateur de modifier sa propre ligne `profiles`, n'importe quel agent peut se donner le rôle `admin` ou s'activer lui-même.
- **S2 (élevé, constaté)** : **XSS stockée**. Les adresses, descriptions et commentaires saisis par les utilisateurs sont injectés via `innerHTML` sans échappement dans agent, chef, pool et propreté. Un compte actif peut exécuter du script dans le navigateur d'un chef ou d'un admin et récupérer sa session, stockée dans le localStorage.
- **S3** : le contrôle d'admin.html admet le rôle `chef`.
- **S4** : le bucket `documents` est public ; les photos ne sont pas des originaux et sont stockées en base.
- **S5** : coordonnées GPS envoyées à des services tiers (Nominatim, Photon) ; tracé GPS dans le localStorage.
- **S6** : dépendances via CDN non figées et sans SRI ; SheetJS 0.18.5 et jsPDF 2.5.1 sont anciens.
- **Points positifs** : aucune clé `service_role` dans le code ; seule la clé publique est exposée, ce qui est normal ; admin.html échappe les noms (`esc()`).

## 9. Contraintes de stockage réelles

**Non mesurées** côté Supabase et Vercel (pas d'accès). Mesuré dans l'archive :
- code et ressources : environ **4 Mo**, dont **`appsac-logo.png` à lui seul 1,55 Mo** (affiché à 84 px : il est à optimiser) et des bibliothèques d'export de 1,3 Mo, chargées à la demande ;
- les photos en base64 alourdissent directement **la base de données** (chaque photo fait environ 50 à 150 Ko, plus un tiers à cause du base64), et non le stockage de fichiers. **C'est le poste le plus susceptible d'atteindre un quota.**

Hypothèse à vérifier : la limite de 50 Mo correspondrait à la **taille maximale d'un fichier téléversé** sur l'offre gratuite de Supabase. Les quotas de base de données, de stockage et de Vercel sont distincts.

## 10. Architecture proposée

Voir **ARCHITECTURE.md**. En résumé : une page `redaction.html` dans la même application et le même style, qui réutilise l'authentification, `profiles`, `org_id` et `ipalle-data.js` ; des tables `constat_*` protégées par la RLS ; des gabarits DOCX anonymisés dans un bucket **privé** ; une génération DOCX dans le navigateur (bibliothèque à valider sur Trottoir) ; un export Excel avec le SheetJS déjà présent (mis à jour) ; une numérotation attribuée par une fonction SQL transactionnelle.

## 11. Plan de développement

Voir **PLAN_DE_DEVELOPPEMENT.md**.

## 12. Questions nécessitant une réponse

**Accès et code**
- Q-A1. La lecture du dépôt fonctionne, mais **le push est refusé** : il faut relier l'installation de l'app GitHub Claude à ton compte Claude (voir le message dans le fil).
- Q-A2. Pouvez-vous transmettre les **scripts SQL** (SQL-1 à SQL-31 ou plus) et, idéalement, un export des politiques RLS (`select * from pg_policies`) et des triggers ? Sans eux, le risque S1 ne peut pas être évalué.
- Q-A3. ~~admin.zip = version déployée ?~~ Résolu : le dépôt fait référence (admin.zip est une version antérieure).
- Q-A4. Les comptes « pietdydy » et « thunder0410 » : quelles adresses e-mail ou quels UUID dans `profiles` ? Je ne peux pas interroger la base.
- Q-A5. Existe-t-il un projet Supabase distinct pour le développement ou la préproduction ? Sinon, faut-il en créer un avant la phase 2 ?

**Modèles**
- Q-M1. Pouvez-vous transmettre Hachuré.docx et les 4 Cartons manquants ? Les 11 modèles supplémentaires font-ils partie du périmètre ?
- Q-M2. Quelle formulation de clôture retenir avant la transmission effective ? (Décision de la hiérarchie.)
- Q-M3. Dépôt sauvage : selon quel critère choisir entre l'art. 176 D du RGP et l'art. 1er 2° du règlement environnemental ?
- Q-M4. Quel texte de constatation est validé pour le modèle « 20 ) égouts » ?
- Q-M5. Faut-il un modèle pour les mineurs (colonnes TIT) ?
- Q-M6. Quelles sont les valeurs de `genre_1` et `genre_2` (Mégot) ?
- Q-M7. Que représente `Initial` dans la référence du stationnement ?
- Q-M8. Le préfixe RGP figé doit-il devenir les initiales de l'agent rédacteur ?

**Classeurs**
- Q-X1. Comment Word relie-t-il `Nom_2e_constatateur` et `Pluriel_phrase_1` aux colonnes du classeur stationnement ?
- Q-X2. Quelle liste de rues fait référence ?

**Institutionnel**
- Q-I1. Le service informatique et le DPO ont-ils validé Supabase, Vercel et GitHub pour des données de constat ?
- Q-I2. Faut-il remplacer par des versions anonymisées les fichiers réels déposés dans le projet ?
- Q-I3. Faut-il corriger la XSS (S2) dès maintenant, dans une branche séparée, avant le module Rédaction ? C'est une correction limitée et testable, mais elle touche des fonctionnalités existantes.
