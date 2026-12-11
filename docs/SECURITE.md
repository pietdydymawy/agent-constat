# Sécurité et confidentialité

> Version 1 (11/12/2026). Constats tirés du code (dépôt `main` @ ff39cbf et admin.zip) et des documents. **Les politiques RLS, les buckets, les secrets et la configuration Vercel n'ont pas été vus.**

## 1. Constats

| ID | Gravité | Constat | Statut | Correction proposée |
|---|---|---|---|---|
| S1 | **Critique (potentielle)** | Les changements de rôle et l'activation sont des `update` directs sur `profiles` depuis le navigateur. Si la RLS permet à un utilisateur de modifier sa ligne (`id = auth.uid()`), il peut se donner le rôle `admin` ou s'activer. La même question se pose pour un trigger d'inscription qui recopierait `role_pref` dans `role`. | **à vérifier** (pg_policies, triggers) | politique UPDATE de `profiles` limitée aux admins, colonnes `role`/`actif`/`org_id` non modifiables par l'utilisateur ; idéalement des RPC dédiées |
| S2 | **Élevée** | **XSS stockée** : `addr`, `desc`, `adresse`, `description`, commentaires sont injectés via `innerHTML` sans échappement (agent.html, chef.html, pool.html, proprete.html). Agent.html possède une fonction `escH` mais ne l'utilise que 4 fois. La session Supabase est dans le localStorage, donc un script injecté peut la voler. | **correctif proposé** sur `fix/xss-echappement` (non fusionné, tests 10/10 OK — voir `CORRECTION_XSS.md`) | échapper systématiquement (`escH`) ou utiliser `textContent` ; ajouter une Content-Security-Policy |
| S3 | Moyenne | admin.html admet le rôle `chef` (le contrôle JS accepte admin et chef). | constaté | à confirmer avec le métier ; à aligner avec la RLS |
| S4 | Moyenne | Bucket `documents` public (`getPublicUrl`). Il ne contient aujourd'hui que des plannings et horaires, mais il **ne doit pas servir** aux documents de constat. | constaté | bucket privé et URL signées pour le module Rédaction |
| S5 | Moyenne | Photos recompressées et stockées en base64 dans la base : l'original n'est pas conservé (problème pour la valeur de preuve) et la base grossit. | constaté | pour le module : original en bucket privé + empreinte SHA-256 + vignette séparée |
| S6 | Moyenne | Coordonnées GPS envoyées à Nominatim et Photon (tiers) pour le géocodage ; tracé GPS et adresses des dépôts gardés dans le localStorage de l'appareil. | constaté | à soumettre au DPO ; purge du localStorage à la déconnexion |
| S7 | Faible à moyenne | `supabase-js@2` chargé par CDN sans version figée ni SRI ; Leaflet par unpkg sans SRI ; SheetJS 0.18.5 et jsPDF 2.5.1 anciens (des vulnérabilités publiées existent pour ces versions, surtout en lecture de fichiers : impact à évaluer). | constaté | figer les versions, ajouter SRI ou servir en local ; mettre à jour |
| S8 | Faible | Rejet d'un compte = `delete` du profil, mais pas du compte `auth.users` (comptes orphelins). | constaté | RPC côté serveur |
| S11 | Faible | `api/notify.js` renvoie le message d'erreur brut (`e.message`) au client, et n'importe quel compte actif `pool` ou `agent` peut déclencher des notifications vers tous les agents (pas de limite de fréquence). | constaté (dépôt) | message générique + limite de fréquence |
| S9 | Info | Pas de clé `service_role` dans le code ✅. La clé publiable exposée est normale **si** la RLS est complète. | constaté | — |
| S12 | Info | Le dépôt GitHub est **public** alors que `LISEZ-MOI-ARCHITECTURE.txt` le dit privé. Décision : rester public. | constaté, décision prise | aucune donnée, aucun secret, aucun original dans le dépôt ; sécurité uniquement par RLS et fonctions serveur ; corriger la fiche (D-02) |
| S13 | Faible | Le texte des notifications push contient l'adresse du signalement (transite chiffré par les services push des fabricants). | constaté | aucune donnée personnelle dans les notifications du module Rédaction |
| S10 | **Élevée** | Les documents de travail (modèles, classeurs) contiennent des données personnelles réelles (identités, RN, plaques) et des signatures. | constaté | ne jamais les versionner ; gabarits anonymisés ; signature distincte et validée |

Chiffrement des données du module : voir `CHIFFREMENT.md` (proposition).

## 2. Règles pour le module Rédaction

- RLS sur toutes les tables `constat_*` et sur le bucket privé des gabarits et annexes.
- Aucune donnée réelle tant que le DPO et le service informatique n'ont pas validé (Q-I1). Uniquement des jeux fictifs, sans RN réel.
- Aucune photo envoyée à un service externe (OCR) sans autorisation.
- Les journaux ne contiennent ni RN ni identités.
- Pas d'archivage dans le stockage du navigateur. Le mode hors connexion n'est pas activé sans validation.
