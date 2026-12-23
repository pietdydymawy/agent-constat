# Architecture proposée — module Rédaction

> Version 1 (11/12/2026), **proposition à valider**. Elle s'appuie sur le code front-end analysé (admin.zip) ; le schéma Supabase réel reste à confirmer.

## 1. Principes

- **Même application**, même style (DM Sans, palette marine #192438, boutons `mode-btn`), même authentification. Pas de framework ajouté : l'existant est en HTML/JS vanilla.
- Nouvelle page **`redaction.html`** + `redaction-*.js`. Le bouton d'accès se trouve dans agent.html (`#modeScreen`, entre Agent Terrain et Signalement) et n'apparaît que si la permission est accordée.
- Bibliothèques chargées **à la demande** (même principe que `export-tools.js`).
- Sécurité dans la base (RLS + RPC). Le front-end ne fait que masquer ou afficher.

## 2. Données (noms provisoires)

| Table | Rôle | Remarque |
|---|---|---|
| user_permissions, permission_audit_log | permissions complémentaires et journal | voir ROLES_ET_PERMISSIONS.md |
| agents_redaction | nom affiché, initiales, identifiant de référence, matières | 1–1 avec `profiles` ; à fusionner si `profiles` suffit |
| ref_localites, ref_rues, ref_marques, ref_civilites, ref_qualif_lieu | référentiels uniques | issus des classeurs, dédoublonnés |
| infractions, infraction_versions | référentiel juridique versionné (texte, validité, statut de validation) | REFERENTIEL_JURIDIQUE.md |
| document_templates, template_versions | gabarits DOCX anonymisés (chemin dans le bucket privé, empreinte, champs requis) | — |
| constats | UUID technique, matière, infraction, version juridique figée, état, `org_id`, auteur | la **référence administrative est distincte** de l'UUID |
| constat_agents | agents présents, rédacteur, **présent à la clôture** (explicite) | — |
| constat_personnes | personne et **qualification** (identifiée, suspect, propriétaire, locataire…) | — |
| constat_vehicules | plaque, marque | — |
| constat_observations | phrases préétablies ou libres + **nature** (observé, déclaré, recherché, déduit) + **confirmé par l'agent** | — |
| constat_annexes | fichier original (bucket privé), SHA-256, origine, horodatage | pas de suppression automatique |
| constat_events | cycle de vie, avec auteur et horodatage | « transmis » uniquement par une action explicite |
| constat_documents | versions DOCX générées (empreinte, version de gabarit) | pas de stockage systématique : selon le quota |
| numerotation_sequences | dernier numéro par agent, matière et année | attribué par une fonction transactionnelle (`select … for update`) au moment de la **finalisation** |

## 3. Génération documentaire

1. Gabarits techniques construits à partir de copies des originaux : champs `«…»` remplacés par des balises, sans signature, sans champs `TIME`/`DATE`, sans données historiques, métadonnées nettoyées.
2. Génération dans le navigateur (candidats : docxtemplater + PizZip, ou docx-templates). Le choix sera fait **après un test sur Trottoir.docx** (zone de texte de la référence, tableaux, police Avenir Next LT Pro, logo).
3. Contrôle avant téléchargement : aucune balise non résolue, références au statut `valide_hierarchie`, toutes les observations confirmées.
4. Comparaison visuelle : rendu PDF de l'original et du document généré, puis comparaison page par page.
5. Export Excel « historique » avec les noms de champs attendus par le publipostage Word (SheetJS déjà présent, à mettre à jour).

## 4. Réutilisation de l'existant

| Existant | Réutilisation |
|---|---|
| auth.html, `profiles`, `org_id` | authentification et rattachement à l'organisation |
| ipalle-data.js | zone et dates de collecte pour les Cartons (nature : « recherchée », à confirmer) |
| `signalements` / `depots` (adresse, photo, heure) | préremplissage d'un constat depuis le terrain (phase 8) |
| géocodage inverse (agent.html) | aide à la saisie de l'adresse (à valider par le DPO) |
| export-tools.js | chargement à la demande et export XLSX |
