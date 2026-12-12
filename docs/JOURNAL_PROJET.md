# Journal du projet — module Rédaction

## 11/12/2026 — Phase 1, audit documentaire

- Brief reçu (section 10.5 : audit et documentation d'abord).
- **Blocage** : le dépôt `pietdydymawy/agent-constat` n'est pas accessible à l'application GitHub Claude. Le propriétaire du dépôt doit installer l'application. Le code n'a donc pas été audité et la branche `feature/redaction-constats` n'est pas encore créée.
- 22 modèles Word et 3 classeurs Excel reçus et analysés. Les conversions DOC→DOCX ont été faites sur des copies temporaires, et les originaux n'ont pas été modifiés.
- Constats majeurs : dates de clôture dynamiques, mention de transmission automatique, signatures incorporées, données réelles dans 6 modèles et dans les 3 classeurs, correspondance Word/Excel partiellement rompue, modèles manquants (Hachuré, 4 Cartons).
- Documents rédigés (à verser dans `docs/` quand l'accès au dépôt sera rétabli) : AUDIT_EXISTANT, INVENTAIRE_MODELES, DICTIONNAIRE_DONNEES, REFERENTIEL_JURIDIQUE, REGLES_DE_REDACTION, PLAN_DE_DEVELOPPEMENT, JOURNAL_PROJET, CLAUDE.md (brouillon).
- Décisions : aucune décision structurelle prise. Le choix des bibliothèques DOCX et Excel est reporté après un test sur Trottoir.docx.

## 11/12/2026 — Audit du code front-end (admin.zip)

- Archive admin.zip reçue : 22 fichiers, soit l'application statique complète (auth, agent, chef, pool, propreté, admin, appsac-db.js, export-tools.js, ipalle-data.js, PWA). Elle ne contient ni scripts SQL, ni historique Git, ni configuration Vercel.
- Rôles : `profiles.role` unique (admin, chef, agent, pool, proprete) + `actif`. Contrôles JS page par page ; les écritures de rôle se font en direct sur `profiles`, donc tout dépend de la RLS (non vue).
- Risques relevés : XSS stockée (innerHTML non échappé), admin.html accessible au chef, bucket `documents` public, photos en base64 non originales, CDN sans SRI.
- Emplacement du bouton Rédaction identifié (agent.html, #modeScreen, entre Agent Terrain et Signalement).
- Documents ajoutés : ROLES_ET_PERMISSIONS, SECURITE, ARCHITECTURE. AUDIT_EXISTANT mis à jour.
- Aucune modification du code existant.

## 11/12/2026 — Accès au dépôt

- Dépôt lisible (clone de `main` @ ff39cbf). Le push est encore refusé (installation de l'app GitHub Claude non reliée au compte de Martin).
- Le dépôt est plus récent que admin.zip : fonctions `api/` (notifications push, cron des rappels), `vercel.json`, `package.json`. Clé service_role uniquement côté serveur.
- Pas de scripts SQL, pas de docs, pas de .gitignore dans le dépôt.
- Branche locale `feature/redaction-constats` créée avec la documentation ; à pousser dès que l'écriture sera autorisée.

## 11/12/2026 — Validation de l'audit, état d'attente

- **Audit Phase 1 validé par Martin** (11/12/2026, 11 h 45). Une relecture complémentaire est confiée à ChatGPT.
- Comptes à autoriser identifiés par leur adresse de connexion (ce sont les deux administrateurs). Les UUID restent à vérifier dans `profiles` avant toute attribution. Les adresses ne sont pas reproduites ici.
- **Collaboration** : ChatGPT dispose aussi d'un accès en lecture et en écriture au dépôt. Il est chargé de l'audit de sécurité, de la validation de l'architecture et du contrôle qualité. Voir les règles de coordination dans CLAUDE.md.
- **Phase 2 en attente** : elle ne commencera qu'après l'examen des règles RLS Supabase et le traitement des risques **S1** (écriture des rôles dans `profiles`) et **S2** (XSS stockée). Aucune nouvelle permission ni aucune donnée sensible ne sera introduite avant.
- Rappel : aucune fusion vers `main` et aucun déploiement en production sans validation explicite.

## 11/12/2026 — Préparation de la phase 2 (sans effet en production)

- Push autorisé (app GitHub Claude installée par le propriétaire). Fusion de `main` (`bc858d9`, fiche d'architecture) dans la branche, sans conflit.
- **Permission complémentaire** `constatateur_developpeur` (commit `00f443d`) : `sql/SQL-35` (tables `permissions_catalogue`, `user_permissions`, `permission_audit_log`, fonctions `SECURITY DEFINER`, RLS sans politique), retour arrière, modèle SQL-36 d'attribution par adresse (marqueurs, aucune adresse dans le dépôt). Interface : `appsac-perms.js`, bouton Rédaction dans agent.html (entre Agent Terrain et Signalement), carte dans auth.html, onglet Autorisations dans admin.html, `redaction.html` protégée. Rôle intermédiaire `constatateur_testeur` prévu mais non attribuable.
  - Tests : PostgreSQL 16 local (auto-attribution refusée, agent refusé, anonyme refusé, révocation immédiate, compte inactif, journal, retour arrière) et navigateur avec faux Supabase (aucun indice sans permission). **Rien exécuté en production.**
- **Scripts d'audit consultatifs** `sql/audit/AUDIT-001` (schéma, RLS, droits, fonctions, triggers, buckets) et `AUDIT-002` (identification des 2 comptes) : une seule instruction SELECT chacun. Procédure : `PROCEDURE_AUDIT_SUPABASE.md`.
- **S2 (XSS)** : correction ciblée sur la branche `fix/xss-echappement` (agent, chef, pool, propreté ; fonctions `escH`, `safeUrl`, `jsId`). Tests de non-régression `tests/xss/` : failles reproduites sur `main` (agent, chef, propreté), bloquées sur la branche ; affichage identique avec des données normales. Non fusionnée.
- Décision de Martin : **le dépôt reste public** ; incohérence avec la fiche d'architecture documentée (S12, D-02), visibilité non modifiée.
- Documents ajoutés : `AUDIT_ACTUALISE.md`, `PROCEDURE_AUDIT_SUPABASE.md`, `PLAN_PHASE2.md`, `CHIFFREMENT.md` (proposition non implémentée), `DECISIONS_A_VALIDER.md` (D-01 à D-19), `CORRECTION_XSS.md` (sur la branche fix).
- Déploiement par Martin sans pietdydy : le dépôt étant public, Vercel Hobby devrait accepter les déploiements issus de commits d'autres auteurs (à confirmer au premier essai). Toute fusion vers `main` reste soumise à la validation explicite de Martin.

## 11/12/2026 — Version de test de la Rédaction (préversion Vercel de la branche)

- À la demande de Martin (« je ne pourrai comprendre qu'à l'utilisation »), `redaction.html` devient un parcours utilisable (`redaction-app.js`), issu de la maquette validée : Passage piéton (dessus, -3 m) et Contresens (base légale « à fournir »).
- Données : **uniquement sur l'appareil** (localStorage, par compte). Aucune écriture dans Supabase ; lectures : profil (nom) et `appsac_partenaires()`.
- Fonctions testables : binôme du jour ou dernier collègue proposé ; date/heure lues dans la photo (EXIF, sur l'appareil) + empreinte SHA-256 ; contrôle du format de plaque belge ; liste de marques ; adresse proposée d'après la position **sur demande** (même service Nominatim qu'Agent Terrain) puis confirmée ; cases de constatation à cocher ; complétude ; numéro d'essai réglable et corrigible ; export Excel avec les en-têtes des champs de fusion ; Word d'essai simplifié (pas le modèle officiel).
- Pas encore : OCR de plaque, gabarits Word officiels, numérotation serveur, chiffrement, RGP/Environnement.
- Tests navigateur (faux Supabase, données fictives) : redirection sans permission, parcours complet, export Word/Excel, rechargement, mémorisation du binôme, nom piégé affiché échappé, aucune erreur JS.
- Martin a choisi de lancer SQL-35/36 en production (11/12, 13 h 06) : fichiers prêts à coller fournis hors dépôt (adresses remplies). Les références légales restent « issu_modele », non validées.

## 11/12/2026 — SQL-35/36 exécutés, version de test v2

- **SQL-35 et SQL-36 exécutés en production par Martin** (11/12, ~14 h) : 4 lignes de contrôle correctes (2 comptes × `constatateur_developpeur` + `gestion_autorisations`). Le bouton est visible sur la préversion de la branche (pas sur appsac.be, `main` inchangé).
- Règles métier de Martin intégrées : voir `REGLES_METIER_TEST.md` (parcours matière → photos 1-5 → infraction → contrôle/correction ; numérotations 7239, MN/27/26, ENV/MN/027/2026 ; bouton Rédiger depuis Signalement).
- **Erreur corrigée** : la citation de l'art. 24, al. 1er, 4° de la v1 indiquait « 5 mètres » au lieu du texte du modèle (« 3 mètres ») ; toutes les citations stationnement sont désormais copiées depuis les modèles.
- 9 infractions stationnement + contresens ; 7 RGP et 6 Environnement (articles seulement, textes à intégrer).
- Tests navigateur (faux Supabase) : parcours des 3 matières, photo obligatoire, date EXIF reprise, phrases non cochées absentes, liens Corriger, numérotations, correction du numéro, export Excel (une feuille par matière), bouton Signalement invisible sans permission, préremplissage de l'adresse, aucune erreur JS. Tests d'accès précédents rejoués : OK.

## 11/12/2026 — Modèles de stationnement intégrés (version de test)

- Martin a envoyé 40 fichiers de modèles de stationnement (deux lots) et un nouveau « Tableau Statio ». Les originaux ne sont pas versionnés ; les .docm ont été lus comme données (aucune macro exécutée). Les modèles contenant des données réelles (ex. Contresens) n'ont servi qu'à extraire le texte type.
- 32 infractions de stationnement disponibles, article, citation et phrases repris mot pour mot (statut `issu_modele`), faits à cocher par l'agent. Ajouts : 3 m de passage, bus, carrefour, chaussée (5 variantes), dispositif surélevé, E1, E1 rivière, E1 pompe à essence, E3, E9a/j 30 min (choix du panneau), E9f Barge, hachuré, parallèle, piste cyclable, PMR 2e emplacement / invalide / non visible, trottoir (obstacle) ; Contresens repris du modèle (Art. 23.1, 1°). Liste triée par ordre alphabétique.
- Numéro stationnement : format `7005` confirmé par le tableau (Numéro sur 3 chiffres). L'export Excel sépare `Initial` (code agent) et `Numéro`.
- Particularités et divergences signalées sans correction : REFERENTIEL_JURIDIQUE J9 à J14.
- Tests navigateur (faux Supabase, données fictives) : rendu des 32 infractions toutes cases cochées (aucun « undefined/null », citations et phrases conformes), choix E9a/E9j, phrase PMR 2e emplacement, tests v2 rejoués, aucune erreur JS.
- 11/12, après accord de Martin (« oui tu peux corriger ») : coquilles corrigées (« nous avons constaté », « de la Pasture », « voire impossible », « apposée ») ; choix E9a/E9j validé ; PMR invalide / non conforme fusionnés ; base légale de PMR non visible soumise en D-20 (proposition art. 27 bis), non modifiée.
- 11/12, 3e envoi de Martin (« les derniers modèles que j'utilise ») : comparaison du texte de chaque modèle avec la version intégrée. Le corps (article, citation, constatation) est **identique** pour tous les fichiers (E1 2, E3 2, Hachuré 2, Lignes Jaunes 3, Passage piéton -3 m 2 / dessus 2, Place Reine Astrid 2, PMR 3, Saillie 3, Trottoir 2, Zone piétonne, Zone de rencontre 2, -3 m de passage, Bus, Carrefour, Chaussée, Contresens, E1 Rivière). Seule différence : l'en-tête et la signature en champs de fusion (`Nom_2e_constatateur`, `Pluriel_phrase_1`, `Abs`), déjà gérés par la version de test. Le « Tableau Statio Martin 2 » est identique au premier. Aucune modification du code. Les 28 fichiers de 162 octets (noms commençant par « ~ » et les 16 pièces jointes du message) sont des fichiers verrou Word vides, ignorés.
- 11/12, D-20 tranché par Martin : PMR non visible relève de l'art. 25.1, 14° ; la citation de l'art. 27 bis est remplacée par celle de l'art. 25.1, 14°, reprise du modèle PMR.

## 11/12/2026 — Word produit à partir du modèle officiel
- Retour de Martin : la mise en forme du Word d'essai ne convient pas ; la mise en page des modèles doit être respectée très précisément. Il a fourni des PV clôturés et validés comme référence (données réelles : consultés pour le rendu uniquement, non versionnés, aucune valeur réutilisée).
- Nouveau : `modeles-word.js` (remplissage du modèle sur l'appareil) et `lib-jszip.js` (JSZip 3.10.1, MIT). L'agent charge ses modèles dans « Mes modèles Word » ; ils restent sur l'appareil. Le Word HTML simplifié n'est plus utilisé pour le stationnement (conservé, provisoire, pour RGP / Environnement en attendant leurs modèles).
- Aperçu à l'écran aligné sur les PV (Réf. sans « D », intitulés du modèle, mention « et transmis au Fonctionnaire Sanctionnateur » reprise comme dans le modèle et les PV validés).
- Photos : copie 1600 px conservée dans IndexedDB pour l'annexe du Word (la vignette reste dans le brouillon).
- Détails, règles et points à valider : `REGLES_METIER_TEST.md`.
- Version finale envisagée : modèles dans un stockage Supabase privé (RLS sur la permission), à valider avant toute modification de production.
- 11/12 (17 h) : signature de l'agent (sur demande explicite par constat, stockée sur l'appareil), photos en qualité d'origine sur la page 2 (une feuille recto verso), photo principale = plaque arrière + zoom de la plaque, lecture de plaque sur l'appareil (Tesseract.js, essai). Nouveau fichier `plaque-ocr.js`. Tests navigateur : parcours complet modèle + 3 photos + cadre + signature → Word valide de 2 pages ; Word sans case cochée = sans signature ; tests précédents rejoués sans erreur. Détails : `REGLES_METIER_TEST.md`.
- 11/12 (17 h 30) : journal d'utilisation sur l'appareil, exportable en Excel (demande de Martin, sans données de contrevenants). Enregistrement en base soumis à la décision D-21 (RGPD, DPO).
- 11/12 (17 h 45) : Martin veut une copie anonyme des logs sur le serveur (« juste les garder ») → SQL-37 + retour arrière, testés sur PostgreSQL 16 local ; envoi différé depuis l'appareil (file d'attente) tant que SQL-37 n'est pas exécuté. Non exécuté en production.
- 11/12 : Martin précise que les chiffres du journal pendant la phase de test sont peu fiables et **exclus de toute étude** (à filtrer par date ou purger au passage en version finale).
- 11/12 (17 h 50) : retour de Martin « il manque encore de qualité dans l'image ». Contrôles : les photos sont bien intégrées au Word octet pour octet (taille identique au fichier d'origine). Ajouts : résolution affichée pour chaque photo (ou alerte « qualité réduite » pour une photo ajoutée avant la mise à jour), alerte au moment du Word si une photo n'existe qu'en vignette, zoom de plaque jamais agrandi sous 150 ppp.
- 11/12 (17 h 50) : zoom de plaque retiré du Word à la demande de Martin ; seules les photos d'origine sont intégrées (vérifié : tailles identiques aux fichiers source).
- 11/12 (18 h) : signature déplacée dans « Mes modèles Word et ma signature » ; photo de signature sur papier acceptée (fond rendu transparent).
- 11/12 (19 h) : Martin ne voyait pas sa signature (case de l'aperçu probablement non cochée). Désormais, au moment du Word, si la signature est enregistrée et que la case n'est pas cochée, l'application demande « Apposer votre signature sur ce constat ? » (choix toujours explicite) ; le message final indique « signé » ou « sans signature » ; alerte si la ligne de signature est introuvable dans un modèle.
- 11/12 (19 h) : réponses de Martin : jamais de signature à deux, le second agent est toujours « absent à la clôture » et cité « Nom P. » partout (aperçu, Word, Excel) ; case « absent » retirée ; option solo libellée « Aucun (constat en solo) » ; Barry 7534 confirmé ; courrier signé du modèle PMR invalide conservé. CLAUDE.md mis à jour (règle d'absence).
- 11/12 (19 h 40) : champ « Rechercher » sur l'écran du choix de l'infraction (demande de Martin) : filtre en direct par mots-clés (titre, précision, article, nom du modèle, constatations), sans accents ni majuscules, tous les mots doivent correspondre ; quelques synonymes (PMR ↔ handicapé / invalide, passage piéton ↔ zébra). Message si aucun résultat.
- 11/12 (19 h 40) : Martin demande qu'un collègue apparaisse sous la forme « Nom P. » même quand son profil est incomplet (prénom vide). Aucun nom n'est écrit dans le code (dépôt public) : champ « Nom de ce collègue sur les PV » sous le choix du second agent, mémorisé sur l'appareil, utilisé dans l'aperçu et le Word (y compris RGP / Env.). La correction durable reste de compléter prénom et nom dans le profil du collègue (donnée de production, à faire par Martin).
- 11/12 (20 h 45) : champ plaque mis en forme automatiquement pendant la frappe (belge 1-ABC-123, ancienne belge ABC-123, française AB-123-CD ; au-delà de 7 caractères, laissé tel quel), bouton « Formaté / Brut » à droite du champ pour une plaque étrangère (texte repris tel quel, sans alerte). Même mise en forme dans l'aperçu, le Word et l'Excel. Lecture automatique de plaque mise de côté à la demande de Martin (peu fiable) : bouton masqué (`LECTURE_PLAQUE=false`), code conservé ; à rediscuter la semaine prochaine.
- 11/12 (20 h 45) : « Mes modèles Word » rangés par matière (Stationnement, RGP, Environnement, « À classer » pour un nom non reconnu) ; matière choisie par modèle, puis infraction de cette matière. Les modèles RGP / Environnement sont rangés mais pas encore utilisés pour le Word (version provisoire), en attendant de les recevoir et de les tester.
- 12/12 (6 h 50) : bouton « Photos renommées au n° du PV » à l'aperçu (demande de Martin, pour le classement sur le PC). Photos d'origine (octets identiques, vérifié) nommées `<n°>_1.jpg`, `<n°>_2.jpg`… ; « / » remplacé par « - » (MN-27-26_1.jpg, ENV-MN-027-2026_1.jpg). Une photo : fichier direct ; plusieurs : un `<n°>_photos.zip`. Refusé tant que le numéro n'est pas attribué. Toutes matières.
- 12/12 (7 h 45) : Martin : « une seule signature pour le document complet » et « une feuille (2 pages) une fois terminé ». Contrôle des 46 modèles (5 photos + signature, données fictives) : 8 PV faisaient 3 à 5 pages (saut de page et paragraphes vides du modèle après les photos, courrier joint) et 3 modèles (Chaussée, E1, Saillie 2) gardaient une ancienne signature placée après un saut de page. Correctif dans `modeles-word.js` : le PV s'arrête à la zone de signature (tout ce qui suit est retiré, images orphelines supprimées du fichier) ; un courrier joint au modèle (PMR invalide, PMR non conforme) est rendu tel quel dans un second fichier `<n°>-courrier.docx`. Résultat : 46/46 PV en 2 pages avec 1, 3 ou 5 photos, une seule signature (celle de l'agent) ; courriers en 2 pages. Le courrier garde la signature imprimée du service des amendes, comme dans le modèle (choix de Martin du 11/12 de conserver le courrier signé).
