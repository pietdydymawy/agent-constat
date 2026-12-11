# CLAUDE.md — AppSAC

Application web des agents constatateurs SAC de la Ville de Tournai (Supabase, GitHub, Vercel). Un module « Rédaction » est en cours de développement sur la branche `feature/redaction-constats`.

## Avant toute tâche
Lire `docs/JOURNAL_PROJET.md`, puis `docs/AUDIT_EXISTANT.md`, `docs/AUDIT_ACTUALISE.md`, `docs/PLAN_DE_DEVELOPPEMENT.md` et `docs/DECISIONS_A_VALIDER.md`.

## Règles impératives
- Ne jamais versionner les modèles Word ou les classeurs Excel originaux, ni aucune donnée personnelle (RN, identités, plaques, photos). Tests uniquement avec des données fictives.
- Ne jamais exposer la clé `service_role` côté navigateur. La sécurité repose sur la RLS, pas sur le masquage dans l'interface.
- Ne pas modifier une référence légale, une citation ou une formulation des modèles sans validation de la hiérarchie : signaler la divergence dans `docs/REFERENTIEL_JURIDIQUE.md`.
- Ne jamais insérer un fait, une recherche ou une mesure sans confirmation explicite de l'agent. Absence à la clôture : règle du service confirmée par Martin le 11/12/2026 — le second agent ne signe jamais et est toujours mentionné « absent à la clôture » ; ne rien déduire d'autre.
- Aucune migration destructive, aucune migration de production et aucun déploiement en production sans validation explicite.
- Ne pas présenter une fonctionnalité comme opérationnelle si elle n'a pas été testée.
- Documenter chaque session dans `docs/JOURNAL_PROJET.md`.

## Coordination entre agents
- Deux assistants travaillent sur ce dépôt : Claude (développement, documentation) et ChatGPT (audit de sécurité, validation de l'architecture, contrôle qualité).
- Avant chaque session : `git fetch` puis repartir de la dernière version de la branche ; ne jamais réécrire l'historique (`push --force`) d'une branche partagée.
- Une branche par sujet (`feature/...`, `fix/...`) ; les changements passent par une pull request relue.
- **Aucune fusion vers `main` et aucun déploiement en production sans validation explicite de Martin.**
- Toute décision ou modification est consignée dans `docs/JOURNAL_PROJET.md`.

## Règles supplémentaires
- Le dépôt est **public** : ni secret, ni donnée personnelle, ni modèle original, ni adresse e-mail réelle, même dans un script SQL (utiliser des marqueurs à remplacer dans l'éditeur Supabase).
- Les contrôles d'accès de l'interface ne sont qu'un confort : tout droit est vérifié en base (RLS / fonctions `SECURITY DEFINER`).
- Toute valeur issue de la base ou d'un utilisateur insérée en HTML passe par `escH` ; les URL par `safeUrl` ; les identifiants dans un `onclick` par `jsId` (branche `fix/xss-echappement`).
- Aucun test offensif sur le site de production ; tests locaux avec faux client Supabase (`tests/xss/`).

## État actuel (11/12/2026)
- Audit Phase 1 validé. Audit actualisé : `docs/AUDIT_ACTUALISE.md`.
- `feature/redaction-constats` : permission `constatateur_developpeur`, bouton, page et onglet Autorisations prêts et testés en local ; SQL-35/36 **non exécutés** en production.
- `fix/xss-echappement` : correction S2 prête, non fusionnée.
- En attente : résultats AUDIT-001/002 (RLS, S1) et décisions `docs/DECISIONS_A_VALIDER.md`.
