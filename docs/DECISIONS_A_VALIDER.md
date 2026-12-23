# Décisions nécessitant la validation de Martin

> 11/12/2026. Chaque ligne indique la recommandation de Claude. Rien n'est fait tant que la décision n'est pas prise.

| ID | Décision | Recommandation | Bloque |
|---|---|---|---|
| D-01 | Exécuter AUDIT-001 et AUDIT-002 dans Supabase (lecture seule) et transmettre les résultats | oui, selon `PROCEDURE_AUDIT_SUPABASE.md` | toute la phase 2 |
| D-02 | Corriger `LISEZ-MOI-ARCHITECTURE.txt` (« privé » → « public » + conséquences) | oui, petite modification sur une branche | — |
| D-03 | Créer un projet Supabase de test séparé (gratuit, données fictives) | oui ; sinon tests locaux uniquement | sécurité des étapes 5-6 |
| D-04 | Fusionner `fix/xss-echappement` dans `main` (= déploiement) | oui après relecture (ChatGPT) et essai rapide sur téléphone | S2 |
| D-05 | Périmètre du rôle intermédiaire « constatateur testeur » (qui, quels écrans, données fictives seulement ?) | à définir ; reste non attribuable d'ici là | ouverture aux collègues |
| D-06 | Exécuter SQL-35 puis SQL-36 en production | après D-01 et l'éventuel correctif S1 | bouton visible en production |
| D-07 | Fusionner `feature/redaction-constats` dans `main` | après D-06 ; sans SQL, rien n'apparaît | — |
| D-08 | Autoriser des données réelles dans le module | non avant avis DPO et service informatique, et chiffrement en place | phases 4+ en réel |
| D-09 | Validation du référentiel juridique (textes, bases légales) par la hiérarchie | nécessaire avant toute génération réelle | génération Word |
| D-10 | Géocodage par un service tiers (Nominatim/Photon) ou référentiel local des rues | référentiel local + avis DPO | adresse |
| D-11 | OCR de plaque local (dans le navigateur) — essai de fiabilité | oui, essai sur photos fictives ; jamais d'OCR externe | lecture de plaque |
| D-12 | Format des numéros de constat, séries, numéro de départ, droit de correction | à fournir par le service | numérotation |
| D-13 | Dates de clôture figées à la génération et mention « transmis » après confirmation | oui | fidélité |
| D-14 | Signature : manuscrite sur papier, image apposée manuellement à chaque document, ou signature électronique | apposition manuelle explicite à chaque document | signature |
| D-15 | Gestion des clés de chiffrement (option C recommandée) + clé de service hors ligne | option C | chiffrement |
| D-16 | Photo transférée : original complet ou copie réduite | original chiffré (valeur probante) si le volume le permet | stockage |
| D-17 | Mode hors ligne (brouillons sur le téléphone) | plus tard, tampon chiffré uniquement | — |
| D-18 | Figer `supabase-js` et ajouter SRI / CSP (S7) | oui, petite branche dédiée | sécurité |
| D-19 | admin.html accessible au chef (S3) : voulu ? | à confirmer | — |
| D-20 | PMR non visible : base légale. L'en-tête du modèle cite l'art. 25.1, 14° (stationner sur un emplacement PMR) et la citation l'art. 27 bis (ne pas avoir apposé la carte). Carte présente mais cachée : laquelle retenir ? | **Tranché par Martin le 11/12 : art. 25.1, 14°** ; la citation de l'art. 27 bis est remplacée par celle de l'art. 25.1, 14° (texte du modèle PMR) | juridique |
| D-21 | Journal d'utilisation en base (efficacité des agents) : indicateurs globaux ou détail par agent ? | **Martin (11/12) : garder des logs anonymes sur le serveur, sans analyse** → SQL-37 (anonyme, à exécuter par Martin). Détail par agent : non, sauf décision ultérieure avec la hiérarchie et le DPO | RGPD |
| D-22 | Détecter la récidive (même personne déjà constatée) | **En suspens à la demande de Martin (14/12, « rien d'urgent »).** Il faudrait conserver et rechercher des identités d'un constat à l'autre : base de données des contrevenants (Supabase + RLS), durée de conservation, information du DPO et finalité à valider. Aujourd'hui, tout reste sur l'appareil : aucune comparaison possible. Pistes à étudier plus tard : recherche dans les dossiers du service, ou identifiant pseudonymisé (empreinte du RN). | RGPD |
| D-23 | Second passage (stationnement) : phrase à ajouter au PV. Aucun modèle ne la contient. Phrase proposée, ajoutée seulement si l'agent coche : « Lors d’un second passage à 14h42, le véhicule se trouvait toujours au même endroit. » Placée après la constatation, avant « Aucun chargement ou déchargement n’a été constaté. » | **À valider par la hiérarchie** (texte et format de l'heure) | juridique |
| D-24 | Constat RGP / Env. sans photo (Martin, 18/12 : « force probante », rare). Le Word est produit sans annexe photo ; la ligne « Annexe(s) » du modèle reste telle quelle. Faut-il une mention particulière (ex. « Néant ») ? | à confirmer par Martin | juridique |
