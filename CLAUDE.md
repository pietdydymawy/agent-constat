# CLAUDE.md — AppSAC (brouillon, à fusionner avec l'existant du dépôt)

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
