/* AppSAC — Lecture de plaque d'immatriculation, entièrement sur l'appareil (essai).
 *
 * Moteur : Tesseract.js 7 (licence Apache-2.0), téléchargé à la première utilisation depuis le CDN
 * jsDelivr (comme supabase-js). La photo n'est envoyée à aucun service : la reconnaissance tourne
 * dans le navigateur. Le résultat est une PROPOSITION : l'agent doit la confirmer (« Utiliser »).
 *
 * L'agent encadre la plaque sur la photo ; le cadre sert aussi au zoom de la plaque dans le Word.
 */
(function(root){
'use strict';
const CDN='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
const LETTRE={'0':'O','1':'I','2':'Z','5':'S','6':'G','8':'B'}, CHIFFRE={'O':'0','D':'0','Q':'0','I':'1','L':'1','Z':'2','S':'5','G':'6','B':'8','T':'7'};

/* Plaque belge : 1-ABC-123 (actuelle) ou ABC-123 (ancienne, essayée en dernier).
 * Corrige les confusions lettre/chiffre selon la position. */
const nettoie=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function extraire(texte){
 const brut=nettoie(texte);
 for(let i=0;i+7<=brut.length;i++){
  const w=brut.slice(i,i+7);
  const c0=CHIFFRE[w[0]]||w[0],l=[...w.slice(1,4)].map(c=>LETTRE[c]||c).join(''),n=[...w.slice(4)].map(c=>CHIFFRE[c]||c).join('');
  if(/^[1-9]$/.test(c0)&&/^[A-Z]{3}$/.test(l)&&/^\d{3}$/.test(n))return `${c0}-${l}-${n}`;
 }
 return '';
}
function extraireAncienne(texte){
 const brut=nettoie(texte);
 for(let i=0;i+6<=brut.length;i++){
  const w=brut.slice(i,i+6),l=[...w.slice(0,3)].map(c=>LETTRE[c]||c).join(''),n=[...w.slice(3)].map(c=>CHIFFRE[c]||c).join('');
  if(/^[A-Z]{3}$/.test(l)&&/^\d{3}$/.test(n))return `${l}-${n}`;
 }
 return '';
}

function charger(){
 if(root.Tesseract)return Promise.resolve();
 return new Promise((res,rej)=>{const s=document.createElement('script');s.src=CDN;s.onload=()=>res();s.onerror=()=>rej(new Error('Module de lecture non téléchargé (connexion ?)'));document.head.appendChild(s)});
}

/* Variantes de l'image recadrée : plusieurs hauteurs (Tesseract lit mieux certaines tailles de caractères),
 * en niveaux de gris étirés (canal vert : les lettres rouges des plaques belges ressortent en foncé). */
function variantes(img,r,hauteurs){
 const sw=Math.max(1,Math.round(r.w*img.naturalWidth)),sh=Math.max(1,Math.round(r.h*img.naturalHeight));
 return (hauteurs||[40,80,120,200]).map(H=>{
  const W=Math.max(1,Math.round(sw*H/sh));
  const c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');cx.imageSmoothingQuality='high';
  cx.drawImage(img,r.x*img.naturalWidth,r.y*img.naturalHeight,sw,sh,0,0,W,H);
  const d=cx.getImageData(0,0,W,H);let mn=255,mx=0;
  for(let i=0;i<W*H;i++){const g=d.data[i*4+1];if(g<mn)mn=g;if(g>mx)mx=g}
  const e=Math.max(1,mx-mn);for(let i=0;i<W*H;i++){const y=Math.round((d.data[i*4+1]-mn)*255/e);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=y}
  cx.putImageData(d,0,0);return c;
 });
}

/* Zoom de la plaque pour le Word : recadrage à la résolution d'origine. */
function zoom(img,r){
 return new Promise(res=>{const sw=Math.max(1,Math.round(r.w*img.naturalWidth)),sh=Math.max(1,Math.round(r.h*img.naturalHeight));
  const c=document.createElement('canvas');c.width=sw;c.height=sh;c.getContext('2d').drawImage(img,r.x*img.naturalWidth,r.y*img.naturalHeight,sw,sh,0,0,sw,sh);
  c.toBlob(b=>res({blob:b,w:sw,h:sh}),'image/jpeg',0.95)});
}

/* Toutes les variantes sont lues ; la plaque la plus souvent trouvée est proposée (à confirmer par l'agent). */
async function lire(img,r){
 await charger();
 const w=await root.Tesseract.createWorker('eng',1);
 try{
  const lus=[],votes={};const vs=variantes(img,r);
  for(const psm of ['7','11']){
   // liste blanche et mode toujours fixés ensemble (fixés séparément, la lecture se dégrade)
   await w.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-',tessedit_pageseg_mode:psm});
   for(const c of vs){const t=((await w.recognize(c.toDataURL('image/png'))).data.text||'').trim();lus.push(t);
    // ligne par ligne, lignes courtes seulement : ne jamais recoller deux lignes ni lire le texte du garage sous la plaque
    t.split(/\n+/).forEach(l=>{if(l.replace(/[^A-Za-z0-9]/g,'').length>10)return;const p=extraire(l);if(p)votes[p]=(votes[p]||0)+(psm==='7'?2:1)});}
  }
  const best=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
  if(best)return {plaque:best[0],votes:best[1],lus};
  // ancienne plaque (ABC-123) : seulement si une ligne ne contient que cela
  for(const t of lus)for(const l of t.split(/\n+/)){const n=l.toUpperCase().replace(/[^A-Z0-9]/g,'');if(n.length===6){const p=extraireAncienne(n);if(p)return {plaque:p,votes:1,lus}}}
  // lecture partielle (premier chiffre manquant, ex. séparateur « · » mal lu) : indication seulement
  for(const t of lus)for(const l of t.split(/\n+/)){const n=l.toUpperCase().replace(/[^A-Z0-9]/g,'');if(n.length>=6&&n.length<=9){const p=extraireAncienne(n.slice(-6));if(p)return {plaque:'',partiel:p,votes:0,lus}}}
  return {plaque:'',votes:0,lus};
 }finally{try{await w.terminate()}catch(e){}}
}

const api={extraire,extraireAncienne,lire,zoom,charger,_variantes:variantes};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacPlaque=api;
})(typeof window!=='undefined'?window:globalThis);
