// appsac-perms.js — permissions complémentaires (table user_permissions, SQL-35).
// Ne contient AUCUNE règle de sécurité : la base décide (fonctions SECURITY DEFINER).
// Ce fichier sert seulement à afficher ou non des éléments d'interface.
// En cas d'erreur (script SQL pas encore lancé, réseau…), rien n'est affiché.
window.AppSacPerms = (function(){
  let _cache = null;
  async function mes(sb, forcer){
    if(_cache && !forcer) return _cache;
    try{
      const { data, error } = await sb.rpc('appsac_mes_permissions');
      _cache = (!error && Array.isArray(data)) ? data : [];
    }catch(e){ _cache = []; }
    return _cache;
  }
  async function a(sb, code, forcer){ return (await mes(sb, forcer)).includes(code); }
  // Accès au module Rédaction : développeurs (et plus tard testeurs).
  const CODES_REDACTION = ['constatateur_developpeur'];
  // RGP et Environnement : permission distincte (SQL-38). Sans elle, Rédaction reste limitée au stationnement. Confort d'interface : l'attribution se fait en base.
  const CODE_RGP_ENV = 'redaction_rgp_env';
  async function rgpEnvAutorise(sb, forcer){ return (await mes(sb, forcer)).includes(CODE_RGP_ENV); }
  // Téléphone ou tablette ? (Android, iPhone, iPad, iPadOS déguisé en Mac). Confort d'interface, pas une sécurité.
  function telephone(){
    const ua = navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  }
  // Rédaction réservée à l'ordinateur tant que REDAC_CFG.ordinateurSeul est vrai (redaction-config.js).
  function appareilOk(){ const c = window.REDAC_CFG || {}; return !(c.ordinateurSeul && telephone()); }
  async function accesRedaction(sb, forcer){
    if(!appareilOk()) return false;
    const p = await mes(sb, forcer);
    return CODES_REDACTION.some(c => p.includes(c));
  }
  return { mes, a, accesRedaction, rgpEnvAutorise, appareilOk, telephone };
})();
