# Proposition d'architecture de chiffrement — module Rédaction

> Statut : **proposition, non implémentée**. À valider par Martin, puis par le DPO et le service informatique (Q-I1) avant toute donnée réelle.
> Le chiffrement natif de Supabase (disque) et HTTPS (transport) sont **nécessaires mais pas suffisants** : ils n'empêchent ni un administrateur de la base, ni une fuite de clé, ni une erreur de RLS d'exposer les données en clair. L'objectif est que **le serveur ne voie jamais les données personnelles en clair**.

## 1. Données concernées
- **Sensibles** (chiffrées de bout en bout) : identité du contrevenant, RN, adresse, plaque, photos, texte du constat, documents générés.
- **Techniques** (en clair, nécessaires au fonctionnement) : identifiant du dossier, numéro de constat, type, statut, dates techniques, auteur (UUID), empreinte SHA-256 des pièces.

## 2. Principe
1. Sur le téléphone, chaque dossier reçoit une **clé de données** aléatoire (AES-GCM 256 bits, WebCrypto `crypto.subtle`, clé non exportable en mémoire autant que possible).
2. Les champs sensibles et chaque photo sont chiffrés **avant envoi** (IV aléatoire de 96 bits par objet, données associées = id du dossier + type de pièce pour empêcher les permutations).
3. La clé de données est elle-même « enveloppée » (chiffrée) pour chaque personne autorisée : l'agent auteur, le 2e constatateur, et une **clé de service** (secours / hiérarchie). Seules les enveloppes sont stockées.
4. Supabase stocke : métadonnées techniques en clair + blocs chiffrés (table `constat_*` et bucket **privé**). RLS en plus, par défense en profondeur.
5. Déchiffrement uniquement sur l'appareil d'une personne autorisée.

## 3. Gestion des clés — options (décision D-15)
| Option | Fonctionnement | Avantages | Inconvénients |
|---|---|---|---|
| **A. Clé personnelle dérivée d'une phrase secrète** | paire de clés par agent (ECDH P-256) ; la clé privée est chiffrée par une clé dérivée (PBKDF2 ≥ 600 000 itérations ou Argon2 en WASM) d'une phrase secrète distincte du mot de passe | rien en clair côté serveur ; fonctionne sur tous les appareils | phrase oubliée = accès perdu sans la clé de service ; une saisie de plus |
| **B. Clé liée à l'appareil** | clé privée non exportable dans IndexedDB du téléphone professionnel | transparent pour l'agent | perte/réinitialisation du téléphone = perte de la clé ; stockage navigateur effaçable (§5) |
| **C. A + B** (recommandé) | B pour l'usage quotidien, A pour récupérer sur un nouvel appareil | confort + récupération | plus de code |
| Clé de service | paire de clés dont la partie privée est **hors ligne** (coffre du service, 2 personnes) ; utilisée pour récupérer un dossier si l'agent part ou perd sa clé | continuité du service | procédure organisationnelle à définir |

Rotation : nouvelle clé personnelle → ré-enveloppement des clés de dossier (pas de rechiffrement des photos). Révocation d'un agent : suppression de ses enveloppes + permission retirée.

## 4. Photos : garder l'original sur le téléphone professionnel
- La photo est prise avec l'**appareil photo natif** : l'original (avec EXIF) reste dans la galerie du téléphone professionnel, qui est la source de preuve.
- L'application la sélectionne (`<input type="file" accept="image/*">`), calcule son **empreinte SHA-256** sur l'original, lit date/heure EXIF localement, puis chiffre une **copie** pour le transfert (originale ou réduite selon D-16).
- Une PWA **ne peut pas écrire directement dans la galerie** et ne peut pas relire un fichier de la galerie sans nouvelle sélection par l'agent. Le partage (`navigator.share` avec fichiers) peut proposer « Enregistrer l'image », mais c'est une action manuelle et le comportement varie selon la version d'iOS.
- À vérifier sur les téléphones réels : certaines versions d'iOS retirent la localisation (voire d'autres métadonnées) d'une photo choisie depuis la galerie ; l'empreinte doit donc être calculée sur le fichier tel que reçu et le procédé documenté.

## 5. Copies distantes temporaires
- Une photo chiffrée envoyée (pour passer du téléphone au poste de rédaction, par exemple) est stockée dans un bucket privé avec une **date d'expiration**.
- Le poste destinataire télécharge, déchiffre, vérifie l'empreinte, puis envoie un **accusé de réception** ; la copie distante est alors supprimée (fonction serveur ou RPC), et une purge planifiée supprime tout objet expiré non confirmé.
- La suppression est journalisée (id, date, empreinte), **sans** contenu.

## 6. Limites des PWA (stockage sur smartphone)
- Stockage navigateur (IndexedDB, Cache, OPFS) : quota variable et **effaçable** par le système (manque de place, nettoyage Safari, désinstallation de l'appli). Sur iOS, Safari applique une politique d'effacement des données des sites non visités pendant 7 jours ; les applis installées sur l'écran d'accueil en sont en principe exemptées, mais ce n'est pas une garantie d'archivage. `navigator.storage.persist()` est demandé sans certitude d'être accordé.
- Conclusion : le stockage local ne sert que de **tampon chiffré** (brouillon, file d'envoi), jamais d'archive. L'archive est l'original sur le téléphone + le dossier chiffré côté serveur.
- `showSaveFilePicker` (File System Access) n'existe pas sur Safari iOS : les DOCX/XLSX générés sont proposés en téléchargement ou via le partage.
- Aujourd'hui `sw.js` ne met rien en cache : un mode hors ligne serait un chantier à part (D-17).

## 7. Génération locale des documents
- DOCX et XLSX générés **dans le navigateur** à partir des données déchiffrées en mémoire ; rien n'est envoyé à un serveur pour la génération.
- Les gabarits sont anonymisés (aucune donnée réelle, aucune signature) et stockés dans un bucket privé ; ils ne sont **pas** dans le dépôt GitHub ni dans les ressources publiques de Vercel.
- Le document produit n'est pas conservé côté serveur en clair ; s'il doit l'être, il est chiffré comme une pièce.

## 8. Journaux et données de test
- Aucune donnée personnelle dans les journaux (navigateur, fonctions Vercel, Supabase) : uniquement identifiants techniques et codes d'erreur. Les messages d'erreur renvoyés au client sont génériques (cf. S11).
- Aucune donnée réelle dans GitHub, les tests ou les déploiements de prévisualisation : jeux fictifs générés, RN fictifs non valides (clé de contrôle volontairement fausse), plaques fictives.
- Aucune donnée personnelle transmise à une IA ou à un service externe (OCR local uniquement).

## 9. Ce que ce chiffrement ne couvre pas
- Un téléphone déverrouillé et compromis (le code malveillant voit les données en clair) → la correction XSS (S2), une CSP et des dépendances figées avec SRI (S7) sont des prérequis.
- Les métadonnées en clair (qui a fait combien de constats, quand).
- La recherche plein texte côté serveur (impossible sur des données chiffrées ; recherche locale après déchiffrement, ou index aveugle à étudier).

## 10. Étapes proposées (après validation)
1. Prototype isolé avec données fictives : chiffrement/déchiffrement d'un dossier et d'une photo, enveloppes pour 2 agents + clé de service, mesures de performance sur un téléphone d'entrée de gamme.
2. Revue par ChatGPT (sécurité) et par le service informatique.
3. Intégration dans le module, derrière la permission `constatateur_developpeur`.
