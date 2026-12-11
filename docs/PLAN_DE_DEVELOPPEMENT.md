# Plan de développement — module Rédaction

> Version 1 (11/12/2026). Chaque phase se termine par une validation de Martin avant de passer à la suivante. Aucune migration de production ni aucun déploiement en production sans accord explicite.

| Phase | Contenu | Prérequis | Livrables | État |
|---|---|---|---|---|
| 1 — Audit | modèles, classeurs, code, Supabase, Vercel, proposition d'architecture | accès au dépôt | docs/AUDIT_EXISTANT.md et documents associés | **validé le 11/12/2026** (manquent encore les scripts SQL et la RLS) |
| 1 bis — Prérequis de sécurité | examen des politiques RLS (pg_policies, triggers) ; traitement de S1 (écriture des rôles) et de S2 (XSS stockée) | export RLS / scripts SQL | rapport + correctifs sur une branche dédiée, validés avant fusion | **bloquant pour la phase 2** |
| 2 — Autorisations | table `user_permissions`, fonction `has_permission`, RLS, RPC d'attribution avec journal, écran d'administration, attribution aux 2 UUID vérifiés, bouton et route Rédaction protégés | validation de l'audit ; schéma réel connu | migrations versionnées et réversibles (appliquées d'abord sur un environnement de dev/preview) ; tests d'accès | à faire |
| 3 — Référentiels | localités, rues, marques, civilités, agents, infractions versionnées, gabarits techniques anonymisés | réponses Q-X2, Q-M7, Q-M8 | migrations et seeds fictifs ; gabarits en bucket privé | à faire |
| 4 — Preuve de faisabilité Trottoir | constat fictif complet, agents, complétude, DOCX, export Excel, comparaison visuelle avec l'original | phases 2–3 ; choix de la bibliothèque validé par un test | parcours de bout en bout ; captures comparatives | à faire |
| 5 — Stationnement | 8 autres modèles reçus + Hachuré | Q-M1 | — | à faire |
| 6 — RGP | Cartons (2 reçus, 4 attendus), Dépôt sauvage RGP, Entretien ; IPALLE | Q-M1, Q-M3, données IPALLE vérifiées | — | à faire |
| 7 — Environnement | 6 modèles ; destinataires, numérotation ENV, mesures prises | Q-M3, Q-M4, Q-M6 | — | à faire |
| 8 — Terrain → Rédaction | reprise des données du module terrain, photos et empreintes, OCR local (étude) | audit du module terrain | — | à faire |
| 9 — Tests et sécurité | matrice §10.3 du brief, non-régression | — | docs/TESTS_ET_VALIDATION.md | à faire |
| 10 — Préparation au déploiement | preview Vercel isolée de la production, procédure de retour arrière | validation explicite | procédure | à faire |

## Prochaine action

Obtenir l'export des politiques RLS et des triggers Supabase (ou les scripts SQL), puis traiter S1 et S2 (phase 1 bis). La phase 2 ne démarre qu'ensuite.
