# Règles métier — version de test (communiquées par Martin le 11/12/2026)

> Sources : messages de Martin dans le fil du projet. Les formats de numérotation sont repris tels qu'il les a décrits ; les points marqués « à confirmer » sont des hypothèses de Claude.

## Parcours
1. **Choisir la matière** : Stationnement, RGP ou Environnement. Un document appartient à une seule matière (jamais mélangé avec les compteurs de sacs poubelle).
2. **Photo(s) de la preuve** : toujours demandée, **1 à 5 photos**.
3. **Choisir l'infraction**.
4. **Vérifier chaque point demandé par le modèle**, faire compléter le maximum, et **permettre de corriger** (liens « Corriger » depuis la liste de complétude, numéro modifiable).

## Depuis l'écran Signalement (Agent Terrain)
Pour les constats Environnement et certains RGP, le cas part d'un signalement : bouton « Rédiger un constat » (visible seulement avec la permission), qui demande la **photo du cas** puis la **photo de l'identifiant retrouvé dans le même sac**. L'adresse saisie dans le signalement est reprise.

## Numérotation
| Matière | Format | Exemple | Détail |
|---|---|---|---|
| Stationnement | code agent + n° d'ordre de l'année | `7239` | 7 = code de l'agent (Martin), 239 = 239e constat stationnement de l'année |
| RGP | initiales/n°/année (2 chiffres) | `MN/26/26` → suivant `MN/27/26` | numérotation propre au RGP |
| Environnement | ENV/initiales/n° (3 chiffres)/année | `ENV/MN/027/2026` | les modèles portent le nom « mégot » mais couvrent plusieurs déchets |

À confirmer : numéros stationnement inférieurs à 100 (`7005` ou `75` ?) — la version de test complète à 3 chiffres ; remise à 1 au 1er janvier ; agents ayant un code à 2 chiffres.
Version de test : compteur par téléphone et par compte (réglable, corrigeable). Version finale : compteur tenu par le serveur.

## Ce qui est repris des modèles
- Stationnement : 9 modèles reçus, article, citation et phrases repris **mot pour mot** (statut `issu_modele`, non validés par la hiérarchie). Les phrases de constatation qui sont des faits (risque, chargement, signalisation, carte PMR, signal E9, gêne) ne s'ajoutent que si l'agent les coche.
- RGP / Environnement : titre et article de chaque modèle ; la citation et les phrases complètes seront intégrées à réception des modèles annoncés par Martin. En attendant, constatation en texte libre.
- Correction faite le 11/12 : la citation de l'art. 24, al. 1er, 4° de la première version de test ne correspondait pas au modèle (« 5 mètres ») ; elle reprend maintenant le texte exact du modèle (« 3 mètres »).
