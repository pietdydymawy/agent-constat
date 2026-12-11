# Journal du projet — module Rédaction

## 11/12/2026 — Phase 1, audit documentaire

- Brief reçu (section 10.5 : audit et documentation d'abord).
- **Blocage** : le dépôt `pietdydymawy/agent-constat` n'est pas accessible à l'application GitHub Claude. Le propriétaire du dépôt doit installer l'application. Le code n'a donc pas été audité et la branche `feature/redaction-constats` n'est pas encore créée.
- 22 modèles Word et 3 classeurs Excel reçus et analysés. Les conversions DOC→DOCX ont été faites sur des copies temporaires, et les originaux n'ont pas été modifiés.
- Constats majeurs : dates de clôture dynamiques, mention de transmission automatique, signatures incorporées, données réelles dans 6 modèles et dans les 3 classeurs, correspondance Word/Excel partiellement rompue, modèles manquants (Hachuré, 4 Cartons).
- Documents rédigés (à verser dans `docs/` quand l'accès au dépôt sera rétabli) : AUDIT_EXISTANT, INVENTAIRE_MODELES, DICTIONNAIRE_DONNEES, REFERENTIEL_JURIDIQUE, REGLES_DE_REDACTION, PLAN_DE_DEVELOPPEMENT, JOURNAL_PROJET, CLAUDE.md (brouillon).
- Décisions : aucune décision structurelle prise. Le choix des bibliothèques DOCX et Excel est reporté après un test sur Trottoir.docx.

## 11/12/2026 — Audit du code front-end (admin.zip)

- Archive admin.zip reçue : 22 fichiers, soit l'application statique complète (auth, agent, chef, pool, propreté, admin, appsac-db.js, export-tools.js, ipalle-data.js, PWA). Elle ne contient ni scripts SQL, ni historique Git, ni configuration Vercel.
- Rôles : `profiles.role` unique (admin, chef, agent, pool, proprete) + `actif`. Contrôles JS page par page ; les écritures de rôle se font en direct sur `profiles`, donc tout dépend de la RLS (non vue).
- Risques relevés : XSS stockée (innerHTML non échappé), admin.html accessible au chef, bucket `documents` public, photos en base64 non originales, CDN sans SRI.
- Emplacement du bouton Rédaction identifié (agent.html, #modeScreen, entre Agent Terrain et Signalement).
- Documents ajoutés : ROLES_ET_PERMISSIONS, SECURITE, ARCHITECTURE. AUDIT_EXISTANT mis à jour.
- Aucune modification du code existant.

## 11/12/2026 — Accès au dépôt

- Dépôt lisible (clone de `main` @ ff39cbf). Le push est encore refusé (installation de l'app GitHub Claude non reliée au compte de Martin).
- Le dépôt est plus récent que admin.zip : fonctions `api/` (notifications push, cron des rappels), `vercel.json`, `package.json`. Clé service_role uniquement côté serveur.
- Pas de scripts SQL, pas de docs, pas de .gitignore dans le dépôt.
- Branche locale `feature/redaction-constats` créée avec la documentation ; à pousser dès que l'écriture sera autorisée.
