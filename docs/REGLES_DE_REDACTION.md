# Règles de rédaction — extraites des modèles et des classeurs

> Version 1 (11/12/2026). Ces règles décrivent **le fonctionnement actuel**, puis la règle cible proposée. Aucune n'est encore implémentée.

## 1. Principes non négociables (brief §7.3–7.5)

- Aucune phrase affirmant un fait, une recherche ou une mesure n'est insérée sans **confirmation explicite** de l'agent (case à cocher ou choix par constatation).
- Chaque information porte une **nature** : observée, déclarée, recherchée (RN, cadastre, BCE, IPALLE) ou déduite.
- Une personne identifiée n'est jamais présentée automatiquement comme auteur. La qualification (personne identifiée, suspect, propriétaire, locataire, ancien locataire, auteur constaté, identité non confirmée) est choisie par l'agent.
- La présence d'un second agent **à la clôture** est un champ explicite. Elle n'est jamais déduite.

## 2. Règles relevées

| ID | Règle actuelle (Excel/Word) | Règle cible |
|---|---|---|
| R-AG-1 | Stationnement : « Nous, [Nom], [Nom 2e], [phrase plurielle] » ; la phrase vaut « agent constatateur communal légalement désigné » si aucun 2e agent, sinon « agents constatateurs communaux légalement désignés » | accords générés depuis la liste des agents présents (1 ou 2), noms au format « Nom I. » |
| R-AG-2 | « absent à la clôture » ajouté dès qu'un second agent est saisi (sauf variantes codées en dur) | ajouté **uniquement** si l'agent a indiqué l'absence de ce collègue à la clôture |
| R-AG-3 | Signature : « [Nom], Agent constatateur communal [Nom 2e] [Abs]. » | idem, construit par le moteur |
| R-CIV-1 | Civilité déduite du RN | proposée, puis confirmée ; accords « né/née », « domicilié/domiciliée », pronoms (« il/elle », « lui ») en découlent |
| R-CIV-2 | Mégot : `genre_1`/`genre_2` (formulations genrées sans source dans le classeur) | dérivées de la civilité confirmée ; le texte exact est à obtenir (Q-M6) |
| R-DATE-1 | Date de clôture = date du jour (champ dynamique Word) | date de clôture saisie, figée à la finalisation |
| R-DATE-2 | Jour en lettres et mois en lettres (RGP) | formatage fr-BE |
| R-LIEU-1 | « [Ville], [Rue], [à proximité du / opposé au] [n°] » | idem, avec une liste de qualificatifs |
| R-CONST-1 | « Aucun chargement ou déchargement n'a été constaté. » (stationnement, toujours présent) | inséré seulement si l'agent le confirme |
| R-CONST-2 | « Signalisation conforme en lieux et forme. » | idem |
| R-CONST-3 | Recherches RN / cadastre / BCE affirmées dans le texte | insérées selon les recherches réellement cochées |
| R-CONST-4 | « Nous avons appelé les services techniques… » / « donné un cendrier portable » | « Mesures prises » construit à partir des mesures cochées ; « Néant » sinon |
| R-CONST-5 | Cartons : zone IPALLE et dates de collecte figées | calculées depuis le référentiel IPALLE vérifié, ou saisies ; nature = « recherchée » |
| R-ANN-1 | « Photographie(s) du véhicule en infraction » toujours présent | selon les annexes réellement jointes ; « Néant » sinon |
| R-NUM-1 | Stationnement « Réf. [Initial] [Numéro] » ; RGP « [initiales]/[Numéro]/[AA] » ; Env « ENV/[Initial]/[Numéro]/[AAAA] » | formats conservés, numéro attribué côté serveur (voir ARCHITECTURE) |
| R-TRANS-1 | « et transmis au Fonctionnaire Sanctionnateur » / « Transmis le » | conditionnel à l'état « transmis » (Q-M2) |

## 3. Formulations à valider par la hiérarchie

Voir REFERENTIEL_JURIDIQUE.md §3 (J1 à J8), INVENTAIRE_MODELES.md §3 et AUDIT_EXISTANT.md §12.
