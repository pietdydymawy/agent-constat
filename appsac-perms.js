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
  async function accesRedaction(sb, forcer){
    const p = await mes(sb, forcer);
    return CODES_REDACTION.some(c => p.includes(c));
  }
  return { mes, a, accesRedaction };
})();
