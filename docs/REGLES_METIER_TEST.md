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

Confirmé par le « Tableau Statio » de Martin (colonne `Initial` = 7, colonne `Numéro` en texte « 001 »…) : le numéro stationnement s'écrit code + n° sur 3 chiffres (`7005`). À confirmer : remise à 1 au 1er janvier ; agents ayant un code à 2 chiffres ; au-delà de 999.
Version de test : compteur par téléphone et par compte (réglable, corrigeable). Version finale : compteur tenu par le serveur.

## Ce qui est repris des modèles
- Stationnement : 40 fichiers reçus (deux lots), soit 32 infractions distinctes ; les doublons au texte identique (Lignes Jaunes 2, PMR 2, Saillie 2, Passage piéton -3 m (2), seconde copie Trottoir / Zone de rencontre / Zone piétonne, PMR non conforme = PMR invalide) ne créent pas d'entrée supplémentaire. Pour chaque infraction, article, citation et phrases repris **mot pour mot** (statut `issu_modele`, non validés par la hiérarchie). Les phrases de constatation qui sont des faits (risque, chargement, signalisation, carte PMR, signal E9, gêne) ne s'ajoutent que si l'agent les coche.
- RGP / Environnement : titre et article de chaque modèle ; la citation et les phrases complètes seront intégrées à réception des modèles annoncés par Martin. En attendant, constatation en texte libre.
- Correction faite le 11/12 : la citation de l'art. 24, al. 1er, 4° de la première version de test ne correspondait pas au modèle (« 5 mètres ») ; elle reprend maintenant le texte exact du modèle (« 3 mètres »).

## Particularités des modèles reprises telles quelles (à valider, voir REFERENTIEL_JURIDIQUE J9 à J14)
- Coquilles « ous avons constaté », « voir impossible », « de le Pasture », « est apposé » : corrigées le 11/12 avec l'accord de Martin.
- E9a ou j (30 min) : le modèle contient « (enlever la formulation inutile) ». La version de test fait choisir E9a ou E9j à l'agent au lieu de laisser la consigne dans le texte.
- PMR non visible : en-tête Art. 25.1, 14° mais citation Art. 27 bis (Martin a retenu l'art. 25.1, 14° : citation alignée, D-20) ; introduction sans « en service sur notre territoire ».
- PMR 2e emplacement : la phrase « deuxième emplacement, 6 à 12 m » est une constatation à cocher.
- Contresens : base légale reprise du modèle (Art. 23.1, 1°).
- Les modèles .docm ont été lus comme données ; aucune macro exécutée ni reprise.

## Word du constat : le modèle officiel est rempli, pas reconstruit (11/12/2026)
Retour de Martin : la mise en page des modèles (espacements, mise en page) est un travail validé par la hiérarchie et doit être respectée à l'identique. Référence : PV clôturés et validés fournis par Martin (non versionnés, données réelles).
- L'agent charge ses modèles de publipostage (.docx/.docm) dans « Mes modèles Word ». Ils restent **sur l'appareil** (IndexedDB, par compte) : ni dépôt, ni Vercel, ni Supabase.
- Association automatique modèle → infraction d'après le nom du fichier (`MODELE_NOMS`), corrigeable.
- `modeles-word.js` remplit le modèle : champs de fusion (`Initial`, `Numéro`, `Nom`, `Nom_2e_constatateur`, `Pluriel_phrase_1`, `Abs`, date, heure, plaque, marque, lieu ; anciens champs `Paragraphe_1_` / `Cloture_PV`), paragraphe de constatation (texte coché par l'agent, mise en forme du modèle conservée), date de clôture (le champ TIME du modèle est figé à la date de clôture), photos après la signature (pleine largeur, comme les PV).
- Valeurs alignées sur les PV validés : « Nous, **X**, et Y, agents constatateurs communaux légalement désignés » ; « X, Agent constatateur communal et Y absent à la clôture. » ; à un seul agent, la virgule orpheline des anciens PV (« X, , agent ») est retirée. Lieu : « 7500 Tournai » / rue / « à proximité du n° 12 ». Plaque au format 1-ABC-123. Nom sur le PV : « Nom P. » (réglable).
- **Signature manuscrite** : toute image entre « Dont acte clos » et le saut de page suivant est retirée (et son fichier supprimé). Le courrier joint à certains modèles (PMR invalide / non conforme) est laissé tel quel, y compris la signature qu'il contient : point à valider.
- Un fichier sans champ de fusion (PV déjà rempli) est refusé. Les .docm sont convertis en .docx sans macros (jamais exécutées). La liaison au classeur Excel de publipostage est retirée du fichier produit.
- **Confirmé par Martin (11/12)** : on ne signe jamais à deux ; avec un second agent, il est toujours mentionné « absent à la clôture » (tournure qui fait le lien avec ses déclarations en audition), et il apparaît partout au format « Nom P. ». Sans second agent : version solo (« Aucun (constat en solo) »). Code postal de Barry : 7534. Courrier signé du modèle PMR invalide : conservé tel quel.
- Tests : 46 fichiers modèles remplis sans erreur (contrôle de validité OOXML), rendu comparé visuellement au PV validé 7209 ; parcours complet dans le navigateur (chargement de 3 fichiers dont un faux refusé, association, constat à deux agents avec absent, téléchargement du .docx, aucune donnée réelle dans le résultat).

## Signature, photos et lecture de plaque (11/12/2026, demandes de Martin)
- **Signature** : l'agent enregistre l'image de sa signature dans « Mes modèles Word et ma signature » (déplacée à la demande de Martin ; une photo de la signature sur papier est acceptée : fond clair rendu transparent, marges retirées) ; elle reste sur l'appareil (IndexedDB), jamais dans le dépôt. Elle n'est **jamais ajoutée d'office** : case « Apposer ma signature sur ce constat » à cocher à l'aperçu, constat par constat (règle « une signature existante ne doit jamais être appliquée automatiquement »). Placée sous la ligne de signature, à la taille des PV validés (≈ 1,8 cm).
- **Photos** : qualité d'origine (fichier tel quel ; ré-encodé en pleine résolution JPEG 95 % seulement si la photo est tournée par EXIF ou n'est ni JPEG ni PNG). Le PV tient sur **une feuille recto verso** : page 1 = PV, page 2 = photos (saut de page imposé, tailles calculées pour tenir sur la page). Photo principale (plaque arrière) en grand ; bouton « Plaque arrière : mettre en grand » pour changer de photo principale ; les autres photos (jusqu'à 4) deux par ligne. Plusieurs photos peuvent être choisies d'un coup.
- **Zoom de la plaque : retiré** (Martin, 11/12 : « ajoute les photos d'origine pas les photos traitées par l'outil plaque »). Le cadre ne sert qu'à la lecture ; le Word ne contient que les photos d'origine, octet pour octet.
- **Lecture de plaque (essai)** : Tesseract.js 7 (Apache-2.0), gratuit, exécuté dans le navigateur ; seul le moteur est téléchargé depuis jsDelivr à la première utilisation, la photo n'est envoyée nulle part. L'agent encadre la plaque ; plusieurs tailles d'image sont lues et la plaque la plus souvent trouvée est **proposée**, à valider par « Utiliser ». Lignes longues (texte du garage) ignorées ; lecture partielle signalée sans remplir le champ. Essais locaux sur 3 photos de PV réels (non conservées) : 2 lectures exactes (dont une de nuit), 1 partielle (séparateur « · »), aucune fausse.
- Modèles avec courrier joint (PMR invalide / non conforme) : le Word fait 4 pages (PV + photos + courrier du modèle).

## Journal d'utilisation (11/12/2026, demande de Martin)
- But : pouvoir montrer l'intérêt de l'application à la hiérarchie, sans perdre les données dès le début des essais.
- Version de test : journal **sur l'appareil** (localStorage, par compte, 5 000 événements max), exportable en Excel (« Exporter mon journal d'utilisation » : feuille Synthèse + feuille Journal). Événements : constat créé, numéro attribué, brouillon enregistré, Word produit (signé, zoom, points manquants, plaque lue gardée ou corrigée), lecture de plaque (proposée / partielle / non lue), plaque utilisée, export Excel. Durée depuis la création du constat.
- **Aucune donnée sur les contrevenants** (ni plaque, ni nom, ni adresse, ni lieu).
- **Copie anonyme sur le serveur** (choix de Martin, 11/12 : « juste les garder, pas les analyser, honnête et anonyme ») : `sql/SQL-37-journal-usage-anonyme.sql`. Table `appsac_journal_usage` sans identifiant d'agent ni de constat, date au jour, valeurs contrôlées ; ajout par fonction réservée à `constatateur_developpeur`, lecture en totaux seulement (`gestion_autorisations`). Les événements attendent sur le téléphone tant que SQL-37 n'est pas exécuté, puis partent. Testé sur un PostgreSQL 16 local (refus de lecture directe, d'événement inconnu, d'un agent sans permission ; retour arrière rejoué).
- Limite : avec très peu d'utilisateurs, un jour d'usage peut se rattacher à une personne.
- Les chiffres de la phase de test sont **exclus de toute étude** (Martin, 11/12) : les filtrer par date ou purger la table au passage en version finale.
- Toujours à décider avant tout suivi par agent (D-21) : mesurer l'efficacité individuelle des agents relève du suivi des travailleurs (RGPD ; en Belgique, information préalable des agents, avis du DPO de la Ville). Recommandation : indicateurs globaux par défaut ; le détail par agent seulement après validation de la hiérarchie et du DPO.
