# Plan technique actualisé — phase 2 et suivantes

> 11/12/2026. Rien de ce plan n'est appliqué en production. Chaque étape marquée 🔒 attend l'accord explicite de Martin.

## A. Permission « Constatateur développeur » (phase 2)

### Exigences et réponse
| Exigence | Réponse (branche `feature/redaction-constats`) |
|---|---|
| indépendante du rôle principal | table `user_permissions` séparée ; `profiles.role` inchangé |
| administrable, attribuer/retirer | onglet « Autorisations » d'admin.html → RPC `appsac_attribuer_permission` / `appsac_retirer_permission` |
| au départ, seulement les 2 comptes | SQL-36 (modèle) : attribution par adresse, arrêt si ≠ 1 compte actif par adresse |
| aucun privilège technique en plus | la permission n'ouvre que l'écran Rédaction ; aucun droit sur Supabase, GitHub, Vercel, ni sur `profiles` |
| personne ne s'attribue soi-même la permission | refus en base (`cible = auth.uid()`), testé |
| contrôle serveur/base | RLS activée sans politique + privilèges retirés ; accès uniquement via fonctions `SECURITY DEFINER` qui vérifient `gestion_autorisations` |
| bouton entre Agent Terrain et Signalement | créé seulement si autorisé ; testé (ordre et absence) |
| aucun indice pour les autres | pas de bouton, pas de lien, pas de carte ; `redaction.html` redirige vers la connexion sans rien afficher |
| rôle intermédiaire futur | `constatateur_testeur` présent au catalogue mais **non attribuable** tant que son périmètre n'est pas défini (D-05) |
| journal | `permission_audit_log` (qui, à qui, quoi, quand) |

### Déroulement proposé
1. **Audit RLS** : exécuter AUDIT-001 (procédure `PROCEDURE_AUDIT_SUPABASE.md`) → `docs/AUDIT_RLS.md`.
2. **S1** : si la RLS de `profiles` permet à un utilisateur de modifier son rôle ou son statut, préparer `SQL-37-rls-profiles.sql` (+ retour arrière) ; tests sur base locale.
3. **S2** : relecture et validation de `fix/xss-echappement` 🔒 fusion.
4. **Base de test** (D-03) : idéalement un projet Supabase séparé (gratuit) avec données fictives pour rejouer SQL-35/36 avant la production ; à défaut, tests locaux (déjà faits).
5. 🔒 Exécution de **SQL-35** en production (additif : 3 tables et 7 fonctions nouvelles, aucune table existante modifiée), puis **SQL-36** avec les deux adresses saisies dans l'éditeur.
6. 🔒 Fusion de `feature/redaction-constats` → déploiement Vercel.
7. **Vérifications en production** (comptes réels, sans donnée de constat) : les deux admins voient le bouton ; un compte agent de test ne voit rien ; retrait → bouton absent au rechargement.

### Tests (déjà passés en local, à rejouer après chaque étape)
Base : migration idempotente ; agent sans droit (lecture directe refusée, attribution refusée) ; anonyme refusé ; auto-attribution refusée ; attribution/retrait ; compte inactif sans permission ; journal ; retour arrière puis ré-application.
Interface (navigateur, faux Supabase) : bouton absent sans permission ou si la RPC n'existe pas ; ordre des boutons ; redirection de `redaction.html` ; onglet Autorisations ; noms piégés affichés échappés.

### Retour arrière
- Interface : `git revert` du commit de fusion → redéploiement (ou Vercel → Deployments → ancien déploiement → « Promote to Production »).
- Base : `sql/SQL-35-retour-arriere.sql` (supprime uniquement les objets ajoutés ; aucune donnée existante touchée).
- Sans SQL-35, le front n'affiche rien : les deux retours arrière sont indépendants.

## B. Fonctions métier du module Rédaction (phases 3 à 8)

Principe commun : l'application **propose**, l'agent **valide**. Aucun fait n'est inséré sans confirmation explicite. Données fictives uniquement tant que D-08 n'est pas levée.

| Fonction | Conception proposée | Dépendances / décisions |
|---|---|---|
| Binôme, mémorisation du dernier collègue | pré-remplir le 2e constatateur avec le binôme du jour (`agent_sessions`) sinon le dernier choisi (mémorisé par compte) ; modifiable | réutilise `appsac_partenaires()` |
| Choix de l'infraction | liste issue d'un **référentiel versionné** (code, libellé, base légale, texte de constatation) validé par la hiérarchie ; jamais modifié par l'application | `REFERENTIEL_JURIDIQUE.md`, D-09 |
| Adresse géolocalisée | position GPS → proposition d'adresse (rue + n°) → **validation manuelle obligatoire** ; saisie libre possible | service de géocodage tiers : avis DPO (S6, D-10) ; alternative : référentiel local des rues de Tournai |
| Date et heure de la photo | lecture locale des métadonnées EXIF (`DateTimeOriginal`) ; à défaut date du fichier ; affichée pour confirmation ; écart signalé | aucune donnée envoyée |
| Lecture de plaque (OCR) | OCR **local** dans le navigateur (WebAssembly, ex. Tesseract) sur la zone recadrée par l'agent ; résultat toujours à confirmer ; format belge contrôlé | essai de fiabilité sur photos fictives avant décision ; aucun service OCR externe (D-11) |
| Marque du véhicule | liste fermée (référentiel) + « autre » ; pas d'API externe | — |
| Numéro de départ et correction | compteur par série (stationnement / RGP / environnement) et par année, géré en base par une RPC (unicité garantie) ; numéro de départ réglable par un admin ; correction tracée (ancien → nouveau, auteur, motif) | D-12 (format exact des numéros) |
| Indicateur de complétude | liste des champs obligatoires par type de constat ; pastille et liste de ce qui manque ; génération bloquée si incomplet | règles par modèle (`REGLES_DE_REDACTION.md`) |
| Export Excel (publipostage) | fichier généré **sur l'appareil** avec les en-têtes exacts des champs de fusion Word ; corrige les écarts relevés (`Nom_2e_constatateur`, `Pluriel_phrase_1`, `genre_1/2`) | mise à jour SheetJS (S7) |
| Génération Word directe | gabarits **anonymisés** (bucket privé), remplissage local du DOCX (pas de serveur, pas de donnée envoyée) ; comparaison visuelle avec l'original sur Trottoir | choix de la bibliothèque après test (phase 4) |
| Fidélité juridique | textes, citations et références repris **à l'identique** du référentiel ; toute divergence signalée, jamais corrigée d'office ; dates de clôture fixées à la génération (plus de champ DATE dynamique) ; mention « transmis » seulement après confirmation | D-09, D-13 |
| Signature | jamais appliquée automatiquement ; apposée à chaque document par action explicite de l'agent | D-14 |
