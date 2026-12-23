# Audit actualisé — 11/12/2026 (après réception du dépôt)

> Complète `AUDIT_EXISTANT.md` (audit Phase 1 validé). Ce document décrit l'état **réel du dépôt** à la date indiquée.
> Rien n'a été modifié en production : ni base Supabase, ni déploiement Vercel, ni branche `main`.

## 1. État du dépôt et des branches

Dépôt `pietdydymawy/agent-constat` — **public** (vérifié via l'API GitHub : `private: false`, `visibility: public`).

| Branche | Dernier commit | Contenu | État |
|---|---|---|---|
| `main` | `bc858d9` « Create LISEZ-MOI-ARCHITECTURE.txt » (appsac, 11/12) | production (version « 59 » = `ff39cbf`) + fiche d'architecture | déployée par Vercel |
| `feature/redaction-constats` | `00f443d` puis commits de documentation | docs d'audit, permission complémentaire (SQL-35/36), bouton et page Rédaction, onglet Autorisations, scripts d'audit SQL | **non fusionnée** ; SQL **non exécuté** en production |
| `fix/xss-echappement` | partie de `main` @ `bc858d9` | correction S2 (XSS) + tests `tests/xss/` | **non fusionnée**, en attente de validation |

Aucune autre branche ni pull request ouverte au moment de l'audit. ChatGPT a aussi un accès en écriture : toujours `git fetch` avant de travailler.

## 2. Différences pertinentes avec `main`

`feature/redaction-constats` (22 fichiers, ~1 400 lignes ajoutées, 1 ligne modifiée dans le code existant) :
- **Nouveaux fichiers** : `appsac-perms.js`, `admin-autorisations.js`, `redaction.html`, `sql/SQL-35-*.sql`, `sql/SQL-36-*.modele.sql`, `sql/audit/*.sql`, `docs/*`, `CLAUDE.md`.
- **Fichiers existants modifiés (ajouts uniquement)** : `agent.html` (inclusion du script + bouton créé dynamiquement), `auth.html` (carte Rédaction dans le menu admin si autorisé), `admin.html` (3 lignes : inclusion + appel `initAutorisations`).
- Sans exécution de SQL-35 en base, la RPC `appsac_mes_permissions` n'existe pas → `AppSacPerms` renvoie `[]` → **aucun bouton ni onglet n'apparaît**. Fusionner la branche sans SQL ne change donc rien de visible (testé : « RPC absente »).

`fix/xss-echappement` : 4 pages modifiées (`agent`, `chef`, `pool`, `proprete`), uniquement l'échappement des valeurs affichées. Voir `CORRECTION_XSS.md`.

## 3. Audit actualisé

### 3.1 Versions et dépendances
- Version applicative : « 59 » (messages de commit `ff39cbf`, fiche d'architecture « appsac-59 »). Pas de numéro dans le code.
- `supabase-js@2` par jsDelivr **sans version figée ni SRI** (toutes les pages) ; Leaflet 1.9.4 par unpkg sans SRI ; SheetJS 0.18.5 et jsPDF 2.5.1 copiés localement (`lib-*.js`). → S7.
- Serveur : `package.json` = `web-push`, `@supabase/supabase-js`. Node selon le réglage Vercel (à vérifier : Node 20 n'est plus accepté pour les nouveaux déploiements Vercel depuis le 01/10/2026).
- Service worker `sw.js` : **aucun cache** (pas de mode hors ligne) ; sert à l'installation et aux notifications.

### 3.2 Authentification
- Supabase Auth e-mail + mot de passe ; session dans le `localStorage` (par défaut de supabase-js).
- Après connexion, `auth.html` lit `profiles` (rôle, actif) et redirige. Un compte non `actif` est bloqué côté interface.
- Les contrôles d'accès sont faits **page par page en JavaScript** : ils ne protègent pas les données ; seule la RLS le fait (non vue → AUDIT-001).

### 3.3 Contrôles d'accès
- Rôle unique `profiles.role` ∈ {admin, chef, agent, pool, proprete} + `actif` + `org_id`.
- `admin.html` modifie `role`/`actif` et supprime des profils par `update`/`delete` directs depuis le navigateur → **S1** dépend entièrement des politiques RLS de `profiles`.
- `admin.html` accepte aussi le rôle `chef` (S3).
- Nouveau (branche) : permission **complémentaire** `constatateur_developpeur` stockée dans `user_permissions`, accessible uniquement via des fonctions `SECURITY DEFINER` ; aucune politique RLS ouverte ; l'auto-attribution est refusée en base ; révocation immédiate.

### 3.4 RPC existantes (déclarées dans la fiche d'architecture, code SQL non versionné)
| RPC | Usage | Point à vérifier (AUDIT-001 §07/§08) |
|---|---|---|
| `appsac_partenaires()` | liste des collègues actifs (choix du binôme) | filtre `actif` et `org_id` ; colonnes renvoyées (pas d'e-mail) |
| `appsac_sessions_liees()` | qui a choisi l'agent comme binôme aujourd'hui | contrôle `auth.uid()` |
| `appsac_depots_binome(jour)` | dépôts partagés entre binômes | ne renvoie que les dépôts du binôme du jour |
Ces fonctions sont `SECURITY DEFINER` : elles contournent la RLS, leur code doit être relu (section 08 de AUDIT-001).

### 3.5 Fonctions Vercel (`api/`)
- `_push.js` : client Supabase avec `SUPABASE_SERVICE_ROLE_KEY` (variable d'environnement, **côté serveur uniquement** ✅), envoi `web-push`, nettoyage des abonnements expirés.
- `notify.js` : POST uniquement ; vérifie le jeton de l'utilisateur, puis `actif` et rôle ∈ {agent, chef, admin, pool} ; notifie agents/chefs/admins actifs. Renvoie l'erreur brute en cas d'échec et n'a pas de limite de fréquence (S11). Le texte de la notification contient l'adresse du signalement : il transite chiffré par les services push (Google/Apple/Mozilla).
- `rappels.js` : cron quotidien 06:00 UTC (`vercel.json`), protégé par `CRON_SECRET`.

### 3.6 Binômes
- Table `agent_sessions` (avec qui l'agent travaille chaque jour) + `appsac_partenaires` + `appsac_sessions_liees` ; agent.html mémorise le choix (`localStorage` `agent_partenaire`) et l'affiche (« Journée avec … »).
- **Réutilisable pour la Rédaction** : proposer le binôme du jour comme 2e constatateur, avec mémorisation du dernier collègue choisi (exigence métier) et modification possible.

### 3.7 Notifications
- Abonnements dans `push_subscriptions` ; iPhone : uniquement si l'appli est installée (iOS ≥ 16.4).
- Pour la Rédaction : **aucune donnée personnelle** (nom, plaque, RN) dans le texte d'une notification.

### 3.8 Réutilisation pour le module Rédaction
| Existant | Réutilisation | Réserve |
|---|---|---|
| `appsac-db.js` (accès Supabase) | modèle d'organisation du code | pas pour les données de constat (tables et RLS dédiées) |
| géocodage Nominatim/Photon (agent.html) | adresse proposée puis **validée manuellement** | envoie la position à un tiers (S6) : avis DPO |
| photos (compression base64) | **non** : la valeur probante exige l'original | voir `CHIFFREMENT.md` |
| binômes, partenaires | 2e constatateur | idem 3.6 |
| `export-tools.js` / SheetJS 0.18.5 | export Excel de publipostage | version à mettre à jour (S7) |
| PWA `sw.js` | installation | pas de cache aujourd'hui ; mode hors ligne à décider |

### 3.9 Incohérence documentaire : dépôt public ≠ « privé »
`LISEZ-MOI-ARCHITECTURE.txt` (sections 1 et 2) indique « dépôt GitHub privé ». **Le dépôt est public.** Décision de Martin (11/12/2026) : **rester public** ; Claude ne modifie pas la visibilité.
Conséquences :
- tout le code, les noms de tables, les RPC et cette documentation sont lisibles par tous → la sécurité ne doit reposer **que** sur la RLS et les fonctions serveur (c'est le cas du design de la phase 2) ;
- aucune donnée personnelle, aucun modèle original, aucun secret ne doit jamais être poussé (règle déjà en vigueur, à surveiller aussi dans l'historique) ;
- le texte « Rédaction » est visible dans le code source public (inévitable) ; il n'apparaît **pas dans l'interface** des personnes non autorisées ;
- Vercel Hobby : pour un dépôt **public**, les commits d'autres auteurs que le propriétaire peuvent être déployés (doc Vercel « project collaboration ») → Martin pourra fusionner sans que pietdydy intervienne. **À confirmer au premier essai**. Toute fusion vers `main` = déploiement en production → validation explicite de Martin à chaque fois.
- La fiche `LISEZ-MOI-ARCHITECTURE.txt` est laissée intacte (fichier de l'équipe) ; correction proposée : remplacer « privé » par « public » et ajouter le paragraphe ci-dessus (décision D-02).
