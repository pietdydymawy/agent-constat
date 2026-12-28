// AppSAC — Rédaction : ajustement du paragraphe « Renseignements » d'après le calendrier Ipalle.
// Utilise les données de ipalle-data.js (IPALLE : zones, rues, dates PMC / cartons 2026 et 2027).
// Tout reste sur l'appareil. Le résultat est une PROPOSITION que l'agent relit avant de l'accepter.
(function(g){
'use strict';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[’`'\-.,]/g,' ').replace(/\s+/g,' ').trim();
const sansPrecision=r=>String(r||'').replace(/\s*\(.*$/,'').trim();
const precision=r=>{const m=String(r||'').match(/\((.*)\)\s*$/);return m?m[1]:''};
const data=()=>g.IPALLE||(typeof IPALLE!=='undefined'?IPALLE:null);

// Zones possibles pour une rue (comparaison exacte après normalisation, sans la précision entre parenthèses).
// Renvoie [{zone, rue, commune, precision}] ; plusieurs résultats = choix de l'agent (rue partagée entre zones).
function zonesDeRue(rue,ville){
  const Z=data();if(!Z)return[];const n=norm(rue);if(!n)return[];
  const tous=[];
  for(const [id,z] of Object.entries(Z))for(const [c,r] of (z.ruesC||[]))if(norm(sansPrecision(r))===n)tous.push({zone:id,rue:sansPrecision(r),commune:c,precision:precision(r)});
  const v=norm(ville);const memeCommune=v?tous.filter(x=>norm(x.commune)===v):[];
  return memeCommune.length?memeCommune:tous;
}

// Collecte précédant la date de l'infraction et collecte suivante (le jour même compte comme « suivante »).
function collectesAutour(zone,type,iso){
  const Z=data();if(!Z||!Z[zone]||!iso)return null;
  const [y,m,j]=iso.split('-').map(Number);const jour=new Date(y,m-1,j);
  const toutes=[];
  for(const [an,c] of Object.entries(Z[zone].cal||{}))for(const s of ((c||{})[type]||[])){const [dd,mm]=s.split('/').map(Number);toutes.push(new Date(+an,mm-1,dd))}
  toutes.sort((a,b)=>a-b);
  let avant=null,apres=null;
  for(const t of toutes){if(t<jour)avant=t;else{apres=t;break}}
  return {avant,apres,annees:Object.keys(Z[zone].cal||{})};
}

const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const voyelle=s=>/^[aeiouyéèêâîôûh]/i.test(s);
function phraseMois(dates){
  const ms=[];dates.forEach(d=>{const n=MOIS[d.getMonth()];if(!ms.includes(n))ms.push(n)});
  return 'au mois '+(voyelle(ms[0])?'d’':'de ')+ms.join(' et ');
}
// Date au format du modèle : jj/mm/«Année» quand l'année est celle du constat, sinon l'année écrite en clair
// (même nombre de chiffres que le jeton «Année» du constat : 26 ou 2026).
function dateModele(d,anneeConstat,chiffres){
  const jm=String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/';
  if(d.getFullYear()===anneeConstat)return jm+'«Année»';
  const y=String(d.getFullYear());return jm+(chiffres===2?y.slice(2):y);
}

// Article devant le nom de rue, comme dans les modèles (« l’avenue Van Cutsem », « la rue du Château »).
const ARTICLES=[[/^(rue|place|chaussee|route|dreve|ruelle|venelle|cour|cite|residence|piste|voie|petite rue|grande rue)\b/,'la '],
  [/^(avenue|impasse|allee)\b/,'l’'],
  [/^(boulevard|chemin|quai|square|sentier|clos|faubourg|pont|rempart|vieux|parc|carrefour|passage|piétonnier|pietonnier|tienne|rond point|marche)\b/,'le ']];
function avecArticle(rue){
  const r=String(rue||'').trim();if(!r)return'';const n=norm(r);
  let art=null;for(const [re,a] of ARTICLES)if(re.test(n)){art=a;break}
  if(n.startsWith('avenue')||n.startsWith('impasse')||n.startsWith('allee')||n.startsWith('esplanade'))art='l’';
  if(n.startsWith('grand place'))return 'la '+r;
  if(!art)return r;// article inconnu : nom laissé tel quel, l'agent relit
  return art+r.charAt(0).toLowerCase()+r.slice(1);
}

const RE_ZONE=/(,\s*)([^,]+?)(\s+fait\s+partie\s+de\s+la\s+zone\s+)(\d+)/i;
const RE_DATES=/(Les\s+collectes\s+)(au\s+mois\s+[^]*?)(\s+(?:étaient\/sont|étaient|sont)\s+prévues?\s+en\s+dates?\s+du\s+)([^.]*?)(\.)/i;

// Réécrit le paragraphe : rue de l'infraction, zone, mois et dates des collectes avant/après les faits.
// Renvoie {texte, manques:[…]} ; ce qui n'est pas trouvé dans le texte reste inchangé et est signalé.
function ajusterTexte(texte,o){
  let t=String(texte||'');const manques=[];
  if(RE_ZONE.test(t))t=t.replace(RE_ZONE,(m,a,r,b,z)=>a+(o.rue?avecArticle(o.rue):r)+b+(o.zone||z));
  else manques.push('phrase « … fait partie de la zone … »');
  const ds=[o.avant,o.apres].filter(Boolean);
  const mD=RE_DATES.exec(t);let chiffres=o.chiffres;if(mD){if(/\d\/\d{1,2}\/\d{4}(?!\d)/.test(mD[4]))chiffres=4;else if(/\d\/\d{1,2}\/\d{2}(?!\d)/.test(mD[4]))chiffres=2}
  if(ds.length&&RE_DATES.test(t))t=t.replace(RE_DATES,(m,a,mois,b,dates,fin)=>a+phraseMois(ds)+b+ds.map(d=>dateModele(d,o.anneeConstat,chiffres)).join(' et ')+fin);
  else manques.push('phrase « Les collectes au mois de … prévues en dates du … »');
  return {texte:t,manques};
}
// Le paragraphe parle-t-il du calendrier Ipalle ?
const concerneIpalle=t=>/ipalle/i.test(String(t||''))&&RE_ZONE.test(String(t||''));

g.AppSacIpalle={norm,zonesDeRue,collectesAutour,ajusterTexte,avecArticle,phraseMois,concerneIpalle,MOIS};
})(typeof window!=='undefined'?window:globalThis);
