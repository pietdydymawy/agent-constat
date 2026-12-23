# Dictionnaire des données — analyse des classeurs Excel et correspondance avec les modèles Word

> Statut : **version 1 (11/12/2026)**, établie à partir des trois classeurs transmis. Aucune donnée personnelle n'est reproduite ici. La structure de la base Supabase existante **n'a pas encore été auditée** (pas d'accès au dépôt) : la §4 reste donc une proposition.

## 1. Vue d'ensemble

| Classeur | Feuilles | Lignes de données | Contenu personnel détecté |
|---|---|---|---|
| Tableau Statio Martin.xlsx | Feuil1, noms collègues, Ville - Village, Ville-Village, Rue, Marque véhicule | 3 430 lignes prénumérotées, dont **239 dossiers réellement remplis** | **plaques d'immatriculation réelles**, noms d'agents |
| 0-Tableau Sac RGP - Martin.xlsx | Feuil1, plage de noms 2e agents, Civilité, Ville - Village, Ville-Village, Rue | 1 dossier | **identité complète et n° de registre national réel** (somme de contrôle valide), **image de signature** |
| 0-Tableau Environnement.xlsx | Feuil1, Civilité, Ville - Village, Ville-Village, Rue | 1 dossier | **identité complète et n° de registre national réel** (somme de contrôle valide) |

⚠ Les trois classeurs contiennent des données personnelles réelles. Ils ne doivent servir ni de jeu de test ni de données d'import, et ne doivent jamais être versionnés.

Feuilles de référentiels **dupliquées dans les trois classeurs** : Rue (30 colonnes, une par section postale ; environ 450 rues pour 7500 Tournai), Ville - Village et Ville-Village (deux copies identiques de 30 entrées), Civilité, liste des seconds constatateurs. Les listes de rues diffèrent légèrement d'un classeur à l'autre (454 à 456 lignes pour Tournai) : **la copie de référence est à désigner**.

## 2. Analyse par classeur

### 2.1 Tableau Statio (stationnement)

| Col. | En-tête | Type / règle | Champ Word correspondant |
|---|---|---|---|
| A | Initial | **nombre** (une seule valeur sur toutes les lignes) | `Initial` |
| B | Numéro | texte « 001 », « 002 »… prérempli jusqu'à 3429 | `Numéro` |
| C | Nom | nom de l'agent rédacteur (constant) | `Nom` |
| D–H | Jour, Mois, Année, Heures, Minutes | saisie libre (F préremplie) | `Jour`, `Mois`, `Année`, `Heures`, `Minutes` |
| I | Plaque info | saisie | — |
| J | Plaque | `=UPPER(I)` | `Plaque` |
| K | Voiture - Marque | liste → feuille Marque véhicule (62 entrées) | `Voiture__Marque` |
| L | Ville -Village | liste → Ville - Village | `Ville_Village` |
| M | Ville-Village (info) | liste → Ville-Village (sert à l'INDIRECT) | — |
| N | Rue | liste `INDIRECT($M$3)` | `Rue_` |
| O | à prox / opposé au | liste → noms collègues!D2:D4 (lignes 2 à 847), puis INDIRECT (lignes 848+) | `à_prox__opposé_au_` |
| P | N° Maison | saisie | `N_Maison_` |
| Q | Paragraphe 1 | liste → noms collègues!A2:A9 (phrase complète avec le ou les noms) | **`Nom_2e_constatateur` ?** |
| R | Cloture PV | formule (singulier/pluriel, puis variantes) | **`Pluriel_phrase_1` ?** |
| S | Abs | `=IF(Q<>"","absent à la clôture","")`, avec des variantes codées en dur | `Abs` |
| T, U | 2ème partie phrase, (sans titre) | essais isolés (1 à 2 cellules) | — |

Anomalies :
- **Correspondance Word ↔ Excel rompue** : les modèles appellent `Nom_2e_constatateur` et `Pluriel_phrase_1`, mais ces en-têtes n'existent pas (Q = « Paragraphe 1 », R = « Cloture PV »). Soit Word utilise une correspondance manuelle, soit le classeur a évolué. **À vérifier avec un agent.**
- **Validation de la rue défectueuse** : `INDIRECT($M$3)` est une référence absolue. La liste des rues de chaque ligne dépend donc de la ligne 3, et non de la commune saisie sur la même ligne.
- **Formules hétérogènes ligne à ligne** : la colonne R contient au moins trois versions, dont une qui découpe le texte de Q (`SEARCH(" et ")`). La colonne S contient des noms d'agents codés en dur à partir de la ligne 240.
- **28 plages nommées orphelines** (`_6`…`_29`, `_7500_Tournai`…) pointent vers des colonnes vides de Feuil1. Il s'agit de restes d'une ancienne structure.
- Numérotation **préremplie** jusqu'à 3429 : le numéro est attribué par la ligne et non au moment de la création. Aucune protection contre les doublons si deux fichiers sont utilisés.
- La signification de `Initial` (un nombre ici, des lettres dans les deux autres classeurs) est **à clarifier**.

### 2.2 Tableau Sac RGP

| Col. | En-tête | Règle | Champ Word |
|---|---|---|---|
| A | Année | `=RIGHT(YEAR(TODAY()),2)` → **dépend du jour d'ouverture** | `Année` (référence) |
| B | Initial | lettres | `Initial` (n'est pas utilisé dans la référence des Cartons, où le préfixe est figé) |
| C | Numéro | saisie (entier) | `Numéro` |
| D | Nom 2e constatateur | liste → plage de noms 2e agents | (non utilisé par les modèles RGP reçus) |
| E | Pluriel phrase 1 | singulier/pluriel selon D | (non utilisé) |
| F | Abs | « absent à la clôture » si D est rempli | (non utilisé) |
| G | Nom | agent | `Nom` |
| H | Jour Faby | date-heure saisie | — |
| I–L | Jour texte, Jour, Mois, Année | `TEXT(H,"jjjj")`, `DAY`, `TEXT(H,"mmmm")`, `YEAR` | `Jour_texte_`, `Jour`, `Mois`, `Année1` |
| M, N | Heures, Minutes | saisie | idem |
| O–S | Ville, Ville (info), Rue (INDIRECT($P$2)), à prox, Numéro de maison | listes | `Ville_Village`, `Rue_`, `Numéro_de_maison_` |
| T | Civilité | **déduite du n° RN** (parité des chiffres 7 à 9 : pair = Madame) | `Civilité_` |
| U | Registre National (Contrevenant) | saisie | `Registre_National_Contrevenant_` |
| V | Plaque DIV | saisie | — |
| W–Y | Date de naissance J/M/A | **déduite du RN** (Y : siècle via la somme de contrôle modulo 97) | champs date de naissance |
| Z–AC | Nom, Prénom, Adresse, Ville (Contrevenant et du TIT) | saisie | champs identité |
| AD–AQ | RN, date de naissance, nom, prénom, civilité du **titulaire de l'autorité parentale** (père, mère) | dérivées du RN, siècle **figé à « 19 »** | aucun modèle reçu |

Anomalies :
- **La civilité déduite du RN est une inférence.** Elle devra être proposée puis confirmée par l'agent, jamais imposée. Une évolution légale récente sur l'enregistrement du sexe (changement d'enregistrement, mentions neutres) rend cette déduction **à vérifier juridiquement**. Elle n'a pas été vérifiée ici.
- L'année de la référence dépend de `TODAY()` : un rapport rouvert l'année suivante change de référence.
- Pour le TIT, le siècle est figé à « 19 » : faux pour les parents nés à partir de 2000.
- Une image de signature manuscrite est incorporée dans la feuille.

### 2.3 Tableau Environnement

Même logique que le RGP (colonnes A–AI) : référence `Initial`/`Numéro`/`Année`, faits, identité du contrevenant, TIT père/mère. Particularités :
- la colonne **N n'a pas d'en-tête** et contient le RN brut ; M = `=N2` ;
- O utilise N, mais P utilise M (incohérence sans effet) ;
- deux plages nommées sont en `#REF!` ;
- **pas de colonnes `genre_1` / `genre_2`**, pourtant appelées par le modèle Mégot ;
- pas de colonnes pour les mesures prises, les renseignements, les annexes ni la date de transmission. Ces blocs sont figés dans les modèles.

## 3. Logiques Excel à reprendre dans le moteur de rédaction

| Logique Excel | Reprise proposée |
|---|---|
| Singulier/pluriel selon la présence d'un second agent | règle explicite fondée sur la liste des agents présents |
| « absent à la clôture » déduit du simple fait qu'un second agent existe | **champ explicite « présent à la clôture » par agent** (le brief interdit la déduction) |
| Civilité déduite du RN | suggestion seulement, à confirmer |
| Date de naissance déduite du RN | suggestion avec contrôle de la somme modulo 97, à confirmer |
| Jour en toutes lettres et mois en lettres | formatage côté moteur (fr-BE) |
| Plaque en majuscules | normalisation + format belge à valider |
| Rue dépendant de la commune (INDIRECT) | référentiel rues ↔ sections postales en base, avec recherche rapide |
| Numérotation par ligne prénumérotée | séquence par agent et par matière, attribuée côté serveur (voir ARCHITECTURE) |

## 4. Référentiels à centraliser (proposition, à confronter à la base existante)

| Référentiel | Source actuelle | Remarque |
|---|---|---|
| Agents constatateurs (nom affiché, initiales, n° de référence, matières habilitées) | colonnes Nom/Initial, feuilles « noms collègues » | à rapprocher des profils utilisateurs Supabase existants |
| Sections postales / villages | Ville - Village (×2 par classeur) | 30 entrées |
| Rues par section | feuille Rue | ~1 100 entrées au total ; vérifier si l'app contient déjà un référentiel de rues (module terrain / IPALLE) |
| Civilités | feuille Civilité | — |
| Marques de véhicules | Marque véhicule | 62 entrées, contient des types (« Camion ») |
| Qualifications de lieu (« à proximité du n° », « du côté opposé au numéro »…) | noms collègues col. D | — |
| Infractions / articles / modèles | codés dans les modèles Word | voir REFERENTIEL_JURIDIQUE.md |
| Zones et calendriers IPALLE | figés dans les modèles Cartons | **à vérifier dans l'app existante** (données IPALLE mentionnées dans le brief) |

## 5. Export Excel « mode historique »

Pour rester compatible avec le publipostage actuel, l'export devra produire **exactement** les en-têtes que les modèles Word attendent (noms de champs du §2 et d'INVENTAIRE_MODELES.md), et non ceux des classeurs actuels, puisque les deux ne concordent pas toujours. La liste définitive sera fixée après la question Q-X1.
