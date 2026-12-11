# CLAUDE.md — AppSAC

Application web des agents constatateurs SAC de la Ville de Tournai (Supabase, GitHub, Vercel). Un module « Rédaction » est en cours de développement sur la branche `feature/redaction-constats`.

## Avant toute tâche
Lire `docs/JOURNAL_PROJET.md`, puis `docs/AUDIT_EXISTANT.md` et `docs/PLAN_DE_DEVELOPPEMENT.md`.

## Règles impératives
- Ne jamais versionner les modèles Word ou les classeurs Excel originaux, ni aucune donnée personnelle (RN, identités, plaques, photos). Tests uniquement avec des données fictives.
- Ne jamais exposer la clé `service_role` côté navigateur. La sécurité repose sur la RLS, pas sur le masquage dans l'interface.
- Ne pas modifier une référence légale, une citation ou une formulation des modèles sans validation de la hiérarchie : signaler la divergence dans `docs/REFERENTIEL_JURIDIQUE.md`.
- Ne jamais insérer un fait, une recherche ou une mesure sans confirmation explicite de l'agent. Ne jamais déduire l'absence d'un agent à la clôture.
- Aucune migration destructive, aucune migration de production et aucun déploiement en production sans validation explicite.
- Ne pas présenter une fonctionnalité comme opérationnelle si elle n'a pas été testée.
- Documenter chaque session dans `docs/JOURNAL_PROJET.md`.

## Coordination entre agents
- Deux assistants travaillent sur ce dépôt : Claude (développement, documentation) et ChatGPT (audit de sécurité, validation de l'architecture, contrôle qualité).
- Avant chaque session : `git fetch` puis repartir de la dernière version de la branche ; ne jamais réécrire l'historique (`push --force`) d'une branche partagée.
- Une branche par sujet (`feature/...`, `fix/...`) ; les changements passent par une pull request relue.
- **Aucune fusion vers `main` et aucun déploiement en production sans validation explicite de Martin.**
- Toute décision ou modification est consignée dans `docs/JOURNAL_PROJET.md`.

## État actuel
- Audit Phase 1 validé (11/12/2026). Phase 2 bloquée tant que les politiques RLS n'ont pas été examinées et que les risques S1 et S2 (`docs/SECURITE.md`) ne sont pas traités.
