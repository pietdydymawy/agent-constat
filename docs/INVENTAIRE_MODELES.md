# Inventaire des modèles Word — module Rédaction

> Statut : **analyse documentaire, version 1 (11/12/2026)**. Aucune référence légale n'a été vérifiée juridiquement. Elles sont toutes reprises telles qu'elles figurent dans les modèles.
> Aucune donnée personnelle issue des modèles n'est reproduite ici. Quand un modèle en contient, on le signale sans en citer la valeur.
> Les originaux ne sont **pas** versionnés dans le dépôt. Ils sont conservés hors dépôt, dans l'espace de fichiers du projet. Les conversions DOC→DOCX ont été faites sur des copies temporaires.

## 1. Écarts entre le brief et les fichiers reçus

22 modèles ont été reçus (16 DOCX, 6 DOC).

| Matière | Annoncés dans le brief | Reçus | Manquants | En plus |
|---|---|---|---|---|
| Stationnement | 4 | 9 | **Hachuré.docx** (Art. 77.4) | Passage Piéton -3 m, PMR, Place Reine Astrid, Saillie, Zone de rencontre, Zone Piétonne |
| RGP – Cartons | 6 | 2 | **Cartons (personne identifiée réside dans la rue)**, **Cartons (personne identifiée réside dans une autre rue)**, **Cartons (suspect locataire)**, **Cartons (suspect réside dans une autre rue)** | — |
| RGP – autres | 0 | 5 | — | Dépôt sauvage propriétaire (RGP), Dépôt sauvage suspect réside dans la rue (RGP), Entretien terrain locataire, Entretien terrain propriétaire, Entretien trottoir propriétaire |
| Environnement | 6 | 6 | — | — |

## 2. Trois familles de gabarits

Les modèles d'une même famille partagent la même mise en page et les mêmes champs. On peut donc prévoir **un gabarit technique par famille, avec des blocs variables par infraction**, plutôt que 22 gabarits indépendants. Ce choix reste à valider.

| | Stationnement (A) | RGP (B) | Environnement (C) |
|---|---|---|---|
| Format | DOCX | DOCX | DOC (Word 97-2003) |
| Intitulé | RAPPORT ADMINISTRATIF D'INFRACTION – CODE DE LA ROUTE (A.R du 01/12/75) | RAPPORT ADMINISTRATIF n° … – REGLEMENT GENERAL DE POLICE – SANCTIONS ADMINISTRATIVES COMMUNALES | PROCES-VERBAL D'INFRACTION – ENV/… – REGLEMENT RELATIF A LA DELINQUANCE ENVIRONNEMENTALE |
| Référence | `Réf. «Initial» «Numéro»` (zone de texte) | `XX/«Numéro»/«Année»`, où le préfixe XX est **figé** (initiales d'un agent) | `ENV/«Initial»/«Numéro»/«Année»` (formats divergents, voir C) |
| Logo | Logo S.A.C « Département Constat » | Armoiries de Tournai + en-tête « Administration communale de Tournai » | Logo vert (balance/feuille) + en-tête « Service communal de répression environnementale » |
| Marges (twips) | 1417 / 1417 / 1417 / 1417 | haut 851, droite 1416, bas 1134, gauche 1134 | 1417 partout (modèle 18 : bas 776) |
| Polices | Avenir Next LT Pro Light (police sous licence, non standard), Calibri Light. Bahnschrift dans Place Reine Astrid | Calibri Light 9/11/12 pt | Calibri Light 11 pt |
| Base d'habilitation | Art. 21 §1er Loi SAC du 24/06/2013 | Art. 21 §1er 1° Loi SAC du 24/06/2013 | Art. D140 §3 Code de l'environnement |
| Destinataire | Fonctionnaire Sanctionnateur de Tournai | Fonctionnaire Sanctionnateur de Tournai (original) | Procureur du Roi – Division Tournai (original) ; Fonctionnaire Sanctionnateur communal (copie) |
| Clôture | « Dont acte clos le [date] et transmis au Fonctionnaire Sanctionnateur de Tournai. » | idem + « (original) » | « Dont acte, le [date] » + « Transmis le : [date] » en tête |
| Champs de fusion | 17 | 21–22 | 18–21 |
| Classeur source (lien de publipostage) | Tableau Statio [agent].xlsx | 0-Tableau Sac RGP - [agent].xlsx | aucun lien enregistré (0-Tableau Environnement.xlsx présumé) |

### Constats communs aux trois familles (critiques)

1. **La date de clôture est un champ dynamique** (`TIME \@ "dd/MM/yyyy"` ou `DATE`). Word affiche donc la date du jour **à chaque ouverture ou impression**, et non la date réelle de clôture. Exemple vérifié : une valeur mémorisée au 09/10/2026 s'affiche au 11/12/2026 au rendu. Dans l'environnement, la même mécanique s'applique à la date du PV et à « Transmis le ». → Dans l'application, ces dates devront être **des valeurs saisies et figées**.
2. **La transmission est affirmée dès la génération** (« et transmis au Fonctionnaire Sanctionnateur », « Transmis le : »). Or le brief (§7.9) exige qu'une transmission corresponde à une action réelle. → Cette mention devra dépendre d'un état « transmis » saisi explicitement. **La formulation exacte doit être tranchée par la hiérarchie.**
3. **Des signatures manuscrites sont incorporées sous forme d'images** (voir §4). Elles devront être retirées des gabarits techniques.
4. **Des métadonnées Word contiennent des noms d'agents** (auteur, dernier modificateur), ainsi que des chemins réseau internes vers les classeurs. Elles devront être nettoyées.
5. Aucun commentaire, aucune révision suivie et aucun texte masqué n'ont été détectés dans les 22 fichiers.

## 3. Fiches par modèle

Légende des colonnes « Faits à confirmer » : ce sont les phrases préétablies qui affirment une observation ou une recherche. Selon le §7.5, elles ne peuvent être intégrées qu'après confirmation explicite de l'agent.

### A. Stationnement (base : RGP Tournai art. 250 + Code de la route)

Champs communs (17) : `Initial`, `Numéro`, `Nom`, `Nom_2e_constatateur`, `Pluriel_phrase_1`, `Abs`, `Jour`, `Mois`, `Année`, `Heures`, `Minutes`, `Plaque`, `Voiture__Marque`, `Ville_Village`, `Rue_`, `à_prox__opposé_au_`, `N_Maison_`.
Structure commune : en-tête avec zone de texte (référence), phrase d'habilitation, tableau « Moment des faits / Immatriculation / Lieu / Marque-modèle », bloc INFRACTION (art. 250 RGP + article du Code de la route), citation de l'article, INFORMATIONS–CONSTATATIONS, ANNEXE(S) (« Photographie(s) du véhicule en infraction »), clôture, signature.

| # | Fichier | Article cité (tel quel) | Constatation préétablie | Faits à confirmer | Anomalies relevées |
|---|---|---|---|---|---|
| A1 | Trottoir.docx | Art. 24, al. 1er, 1° | véhicule stationné sur le trottoir | absence de chargement/déchargement | « nous avons constaté » : seul modèle avec « nous » (les autres écrivent « avons constaté ») ; pas de mention de la signalisation |
| A2 | Passage Piéton Dessus.docx | Art. 24, al. 1er, 4° (2) | stationné sur un passage piéton + risque pour les piétons | chargement ; signalisation conforme | — |
| A3 | Passage Piéton -3 m.docx | Art. 24, al. 1er, 4° (2) | à moins de 3 m d'un passage piéton + risque | chargement ; signalisation conforme | même article que A2, seule la constatation change |
| A4 | Lignes Jaunes.docx | Art. 25.1, 10° | le long d'une ligne jaune discontinue | signalisation conforme ; chargement | « stationné sur la rue » (formulation à valider) |
| A5 | PMR.docx | Art. 25.1, 14° | emplacement réservé PMR | absence de carte PMR au pare-brise ; chargement ; signalisation | — |
| A6 | Place Reine Astrid.docx | Art. 24, al. 1er, 5e (sic) | stationné sur la chaussée place Reine Astrid, gêne de la circulation | chargement | modèle propre à un lieu ; notation « 5e » au lieu de « 5° » ; police Bahnschrift isolée |
| A7 | Saillie.docx | Art. 24, al. 1er, 1° | stationné en saillie sur l'accotement, sans signal E9e/E9f | absence de signal E9e/E9f ; chargement ; « signalisation conforme » | « Signalisation conforme » alors que l'infraction porte sur l'absence de signal : à clarifier |
| A8 | Zone de rencontre.docx | Art. 22bis 4° a) | stationné hors emplacement tracé | chargement ; signalisation | **le modèle s'intitule « zone de rencontre » mais la citation parle de « zones résidentielles »** : à vérifier ; guillemets doublés « ». » » en fin de citation |
| A9 | Zone de Piétonne.docx | Art. 22sexies2 | stationné dans une zone piétonne | chargement ; signalisation | intitulé du fichier « Zone de Piétonne » |
| — | **Hachuré.docx** | Art. 77.4 (selon le brief) | — | — | **non fourni** |

Autres points propres au stationnement :
- La phrase d'ouverture « Nous, «Nom», «Nom_2e_constatateur», «Pluriel_phrase_1» par la Ville de Tournai… » n'est grammaticalement correcte que si les champs sont bien remplis par le classeur. Cette logique est décrite dans REGLES_DE_REDACTION.md.
- La signature « «Nom», Agent constatateur communal «Nom_2e_constatateur» «Abs». » gère l'absence du second agent à la clôture via le champ `Abs`.
- Une image de signature manuscrite (la même dans les 9 modèles) se trouve sous la ligne de signature.
- Les champs `Nom_2e_constatateur` et `Pluriel_phrase_1` **n'existent pas sous ce nom** dans les en-têtes actuels de « Tableau Statio Martin.xlsx » (voir DICTIONNAIRE_DONNEES.md §2.1).

### B. Règlement général de police

Champs communs (22) : `Numéro`, `Année` (2 chiffres, année du rapport), `Initial`, `Nom`, `Jour_texte_`, `Jour`, `Mois`, `Année1` (année des faits), `Heures`, `Minutes`, `Ville_Village`, `Rue_`, `Numéro_de_maison_`, `Civilité_`, `Nom_Contrevenant_`, `Prénom_Contrevenant_`, `Jour/Mois/Année__Date_de_naissance_Contrevenant`, `Adresse_Contrevenant_et_du_TIT_De_lAu`, `Ville_Village_Contrevenant_et_du_TIT_`, `Registre_National_Contrevenant_`.
Structure commune : tableau d'en-tête (armoiries + administration), référence, objet, tableau « Moment / Lieu », phrase d'habilitation, article(s) visé(s), bloc identité (SUSPECT ou PERSONNE IDENTIFIEE), citation des articles, CONSTATATIONS/INFORMATIONS, RENSEIGNEMENTS, Annexe(s), clôture, signature.

| # | Fichier | Articles RGP (tels quels) | Qualification de la personne | Constatation / logique | Faits à confirmer | Anomalies |
|---|---|---|---|---|---|---|
| B1 | Cartons suspect propriétaire.docx | 176 A et 176 D | SUSPECT | carton non réglementaire ; document au nom d'un **ancien locataire** ; plus personne ne réside à l'adresse selon le RN → le propriétaire est suspecté | document personnel retrouvé ; recherche RN ; recherche calendrier IPALLE | **date du rapport figée** ; **préfixe d'initiales figé** ; **rue, zone IPALLE et dates de collecte figées** (ancien dossier) ; 2e date de collecte = `«Initial»«Année»` (**erreur de champ**) ; phrase sur la recherche RN en double |
| B2 | Cartons suspect réside dans la rue.docx | 176 A et 176 D | SUSPECT | document personnel retrouvé ; la personne réside dans la rue selon le RN | idem B1 | mêmes données figées que B1 (sauf l'erreur de champ) |
| B3 | Dépôt sauvage propriétaire.docx | 176 D | SUSPECT | dépôt sauvage ; document d'un ancien locataire → le propriétaire actuel est suspecté ; recherches cadastre + RN | document ; cadastre ; RN ; contenu du dépôt | **contient les données résolues d'un dossier réel** (identité, date de naissance, adresse, lieu, date, référence, noms d'agents) ; l'agent rédacteur et le signataire diffèrent |
| B4 | Dépôt sauvage suspect réside dans la rue.docx | 176 D | SUSPECT | document retrouvé ; le suspect réside dans la rue | document ; RN | **données résolues d'un dossier réel** (même dossier que B3) |
| B5 | Entretien terrain locataire.docx | 166 (§1 à §4 cités) | PERSONNE IDENTIFIEE | déchets sur le terrain occupé ; cadastre + RN → locataire actuel « depuis le X » | cadastre ; RN ; date d'occupation | **données résolues d'un dossier réel** ; espaces réservés manuels « monsieur X », « depuis le X » |
| B6 | Entretien terrain propriétaire.docx | 166 | PERSONNE IDENTIFIEE | déchets sur le terrain ; cadastre + RN → propriétaire | cadastre ; RN | **données résolues d'un dossier réel** ; « monsieur X » |
| B7 | Entretien trottoir propriétaire.docx | 50 et 148 | PERSONNE IDENTIFIEE | trottoir non entretenu ; cadastre + RN → propriétaire ; végétation gênant le passage | cadastre ; RN ; état du trottoir | **données résolues d'un dossier réel** ; pas d'image de signature |

Remarques RGP :
- « né(e) » et « domicilié(e) » ne sont pas accordés : le moteur pourra accorder, mais uniquement à partir d'une civilité confirmée.
- Le même type de faits (dépôt sauvage) existe **sous deux bases légales** : l'art. 176 D du RGP (B3, B4) et l'art. 1er 2° du règlement « délinquance environnementale » (C2 à C5). Le critère de choix doit être donné par la hiérarchie.
- Le classeur RGP contient des colonnes « TIT. de l'autorité parentale » (père/mère), qui servent aux mineurs. Aucun des modèles reçus ne les utilise. Il manque peut-être un modèle « mineur ».

### C. Environnement (base : Règlement relatif à la délinquance environnementale + Décret du 9 mars 2023 + Code de l'environnement)

Champs communs : `Initial`, `Numéro`, `Année`, `Nom`, `Jour`, `Mois`, `Heures`, `Minutes`, `Ville_Village`, `Rue_`, `Civilité_Contrevenant_`, `Nom_Contrevenant_`, `Prénom_Contrevenant_`, date de naissance (3 champs), `Adresse_…`, `Ville_Village_Contrevenant…`, `Registre_National_Contrevenant_` (absent du n°16). Mégot ajoute `genre_1` et `genre_2`.
Structure commune : en-tête « Service communal de répression environnementale », référence + date, Destinataires, Transmis le, FAIT(S) avec citation, date et lieu de constatation, CONCERNÉ(S) (libellé « Suspect : »), habilitation D140 §3, Base légale (art. 33 et 204 du Décret du 9/3/2023 ; art. 194 et s. du Code de l'environnement), Constatations, Mesures prises, Renseignements, Annexes, clôture.

| # | Fichier | Article visé (tel quel) | Constatation / logique | Mesures prises (préremplies) | Anomalies |
|---|---|---|---|---|---|
| C1 | 00- Mégot.doc | Règl. art. 1er, 2° (abandon de déchets, 2e catégorie) | jet d'un mégot constaté directement ; remise de la pièce d'identité | remise d'un cendrier portable | libellé « Suspect » alors que les faits sont constatés directement ; `genre_1`/`genre_2` absents du classeur Environnement |
| C2 | 16. Dépôt sauvage (absence de RN).doc | art. 1er, 2° | document retrouvé ; « il n'apparaît pas l'identité de la personne susnommée » | appel aux services techniques | **contradiction** : pas d'identification, mais un bloc « Suspect » et « susnommée » ; référence et nom d'agent figés |
| C3 | 17. Dépôt sauvage (locataire).doc | art. 1er, 2° | document d'un ancien locataire → le locataire actuel est suspecté ; RN | services techniques | référence et nom d'agent figés |
| C4 | 18. Dépôt sauvage (personne identifiée).doc | art. 1er, 2° | présence d'un dépôt ; personne identifiée | services techniques | **image de signature incorporée** ; Annexes vide (sans « Néant ») ; marge basse différente |
| C5 | 19. Dépôt sauvage (propriétaire).doc | art. 1er, 2° | document d'un ancien locataire, bâtiment inoccupé → le propriétaire est suspecté ; cadastre + RN | services techniques | référence et nom d'agent figés |
| C6 | 20 ) Introduction d'autres matières que des eaux usées dans les égouts publics.doc | Règl. **art. 2.1°** | **le texte décrit un mégot jeté dans un avaloir** et une recherche BCE (entreprise) | Néant | **référence au format différent** (« TN 64.xx/001/2026 ») **datée de 2024** ; **numéro d'entreprise réel figé** ; nom d'agent figé ; pointillés à compléter à la main |

Particularités de l'environnement :
- Numérotation `ENV/«Initial»/«Numéro»/«Année»` dans C1 et C4 ; résolue (valeurs figées) dans C2, C3, C5 ; format divergent dans C6.
- Les destinataires et la double transmission (Procureur en original, Fonctionnaire Sanctionnateur en copie) sont propres à cette matière.

## 4. Images incorporées

| Image | Présente dans | Nature |
|---|---|---|
| Logo S.A.C « Département Constat » | A1 à A9 | logo institutionnel, à conserver |
| Armoiries de Tournai | B1 à B7 | logo institutionnel, à conserver |
| Logo vert balance/feuille | C1 à C6 | logo institutionnel, à conserver |
| **Signature manuscrite** | A1 à A9, B1 à B6, C4 ; aussi dans le classeur RGP | **à retirer des gabarits techniques** (§4.5 du brief) |

## 5. Champs « non résolus » et valeurs historiques à neutraliser

À retirer ou à transformer en champs dans les gabarits techniques :
- les dates codées en dur (rapport, clôture) et les champs `TIME`/`DATE` ;
- les préfixes d'initiales et les références complètes d'anciens dossiers ;
- les noms d'agents figés ;
- les rues, zones IPALLE et dates de collecte figées (Cartons) ;
- les identités, adresses, dates de naissance et numéros d'entreprise résolus (B3 à B7, C6) ;
- les espaces réservés manuels (« X », « ……… »).

## 6. Questions ouvertes sur les modèles

Voir AUDIT_EXISTANT.md §12 (questions Q-M1 à Q-M8).
