// redaction-config.js — réglages de mise à disposition du module Rédaction (Piet, 23/12/2026).
// Ce fichier est le SEUL qui diffère entre la branche de développement (feature/redaction-constats : tout activé,
// tous appareils) et la branche destinée à `main` (redaction-statio-main : stationnement seul, ordinateur seul).
// Ce n'est qu'un confort d'interface : la vraie protection reste la permission en base (appsac-perms.js, SQL-35).
window.REDAC_CFG = {
  rgpEnv: true,            // true = matières RGP et Environnement disponibles (seulement pour les agents ayant la permission redaction_rgp_env, SQL-38) ; false = stationnement seul
  ordinateurSeul: true     // true = module fermé sur téléphone / tablette (pas de rédaction sur le terrain pour le moment)
};
