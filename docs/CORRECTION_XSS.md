# Correction S2 — XSS stockée (branche `fix/xss-echappement`)

Statut : **proposée, non intégrée**. Aucune fusion vers `main` ni déploiement sans validation explicite de Martin.

## Problème
Plusieurs écrans inséraient dans le DOM (`innerHTML`) des données saisies par d'autres utilisateurs
(adresse, description, nom d'agent, titre/description de mission, commentaires, noms de partenaires,
URL de photo) sans échappement. Un texte contenant du HTML (`<img src=x onerror=…>`) saisi par un compte
quelconque s'exécutait dans le navigateur d'un collègue ou d'un chef (vol de session possible).

## Correction (ciblée, sans réécriture)
Trois petites fonctions ajoutées dans chaque page concernée :
- `escH(texte)` : échappe `& < > " '` ; utilisé pour tout texte affiché ou placé dans un attribut.
- `safeUrl(url)` : n'accepte que `https://`, `data:image/…`, `data:application/pdf`, `blob:` ; sinon vide.
  Utilisé pour `img src`, `iframe src`, `a href`.
- `jsId(id)` : ne garde que `[A-Za-z0-9_-]` pour les identifiants insérés dans un `onclick="f('…')"`
  (l'échappement HTML ne protège pas un contexte JavaScript). Les identifiants réels (uuid, nombres,
  `dev_…`) ne sont pas modifiés.
- Noms de partenaires (agent.html, ancienne liste) : passés par `data-nom` au lieu d'être concaténés dans le code JS.

Fichiers : `agent.html`, `chef.html`, `pool.html`, `proprete.html` (admin.html échappait déjà avec `esc()`).
Lignes déjà échappées (`escS`, `escH` existants) conservées telles quelles.

## Tests de non-régression (locaux, données fictives)
`tests/xss/run-xss.js` compare la version `main` et la branche, avec un faux client Supabase
(aucun appel réseau vers la production, cartes/polices/API bloquées) :
- jeu « piégé » : main exécute le code injecté (agent 6, chef 2, propreté 4 exécutions) ; la branche : 0, aucun attribut `onerror`, aucune URL `javascript:`.
- jeu « normal » (apostrophe, `&`, photo `data:image/png`) : même nombre de photos et de boutons affichés, aucune erreur JS.
- `node --check` des scripts de chaque page : OK.
Résultat au 2026-12-11 : 10/10 OK.

## Limites / points ouverts
- Une photo stockée avec une URL `http://` (non chiffrée) ne s'afficherait plus. Le code actuel stocke des `data:` ou des URL `https` Supabase ; à confirmer sur les données réelles avant intégration.
- `chef.html` affiche encore `config.html` (contenu HTML brut d'une ancienne configuration, aucun écran du dépôt ne l'écrit). Laissé tel quel ; à supprimer ou assainir après vérification en base.
- La défense de fond reste la RLS (S1) et une politique CSP ; non traitées ici.
- Tests non faits : téléphone réel, données réelles (interdit), production (interdit).

## Retour arrière
Branche non fusionnée : rien à défaire. Après fusion éventuelle : `git revert <commit>` puis redéploiement.
