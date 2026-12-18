/* AppSAC — Import des données d'une capture d'écran (Registre national, DIV, Banque-Carrefour des Entreprises).
 *
 * Demande de Martin (18/12) : l'agent fait une capture d'écran de la consultation RN, DIV ou BCE, et l'appli
 * propose les champs (nom, prénom, date de naissance, RN, adresse, plaque, n° d'entreprise…).
 *
 * Tout se passe SUR L'APPAREIL : la lecture du texte (Tesseract.js, déjà utilisé pour la plaque) tourne dans le
 * navigateur ; la capture n'est ni envoyée, ni gardée. Seuls le moteur et le dictionnaire français sont téléchargés
 * depuis le CDN jsDelivr à la première utilisation (aucune donnée ne part).
 * Le résultat est une PROPOSITION : chaque champ est relu, corrigé si besoin, et appliqué par l'agent.
 *
 * Contrôles : le n° de registre national et le n° d'entreprise sont validés par leur clé (modulo 97) ;
 * une erreur de lecture d'un seul chiffre est donc détectée.
 */
(function(root){
'use strict';

/* ── Registre national : AA.MM.JJ-NNN.CC, clé = 97 - (9 premiers chiffres mod 97), avec « 2 » devant pour 2000+ ── */
function rnInfos(txt){
 const n=String(txt||'').replace(/\D/g,'');if(n.length!==11)return null;
 const base=+n.slice(0,9),cle=+n.slice(9);let siecle=null;
 if(97-(base%97)===cle)siecle=1900;else if(97-((2000000000+base)%97)===cle)siecle=2000;
 if(!siecle)return null;
 const aa=+n.slice(0,2),mm=+n.slice(2,4),jj=+n.slice(4,6),ordre=+n.slice(6,9);
 // n° bis : mois +20 ou +40 ; date inconnue : mois ou jour à 00
 const naiss=mm>=1&&mm<=12&&jj>=1&&jj<=31?`${siecle+aa}-${String(mm).padStart(2,'0')}-${String(jj).padStart(2,'0')}`:'';
 return {rn:`${n.slice(0,2)}.${n.slice(2,4)}.${n.slice(4,6)}-${n.slice(6,9)}.${n.slice(9)}`,naiss,civ:ordre%2?'Monsieur':'Madame'};
}
/* N° d'entreprise : 10 chiffres (0 ou 1 devant), clé = 97 - (8 premiers mod 97) */
function bceValide(txt){
 const n=String(txt||'').replace(/\D/g,'');if(n.length!==10||!/^[01]/.test(n))return '';
 return 97-(+n.slice(0,8)%97)===+n.slice(8)?`${n.slice(0,4)}.${n.slice(4,7)}.${n.slice(7)}`:'';
}

const MOIS={janvier:1,fevrier:2,mars:3,avril:4,mai:5,juin:6,juillet:7,aout:8,septembre:9,octobre:10,novembre:11,decembre:12};
const sansAccent=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function dateIso(t){
 let m=String(t||'').match(/\b(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*((?:19|20)\d{2})\b/);
 if(m)return ok(+m[3],+m[2],+m[1]);
 m=sansAccent(t).toLowerCase().match(/\b(\d{1,2})(?:er)?\s+(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)\s+((?:19|20)\d{2})\b/);
 if(m)return ok(+m[3],MOIS[m[2]],+m[1]);
 m=String(t||'').match(/\b((?:19|20)\d{2})-(\d{2})-(\d{2})\b/);
 if(m)return ok(+m[1],+m[2],+m[3]);
 return '';
 function ok(y,mo,d){return mo>=1&&mo<=12&&d>=1&&d<=31?`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`:''}
}

const MARQUES=['Alfa Romeo','Audi','BMW','Citroën','Citroen','Cupra','Dacia','DS','Fiat','Ford','Honda','Hyundai','Jaguar','Jeep','Kia','Land Rover','Lexus','Mazda','Mercedes-Benz','Mercedes','MG','Mini','Mitsubishi','Nissan','Opel','Peugeot','Porsche','Renault','Seat','Skoda','Smart','Subaru','Suzuki','Tesla','Toyota','Volkswagen','VW','Volvo'];

/* Découpe « libellé : valeur » ; un libellé seul sur sa ligne prend la ligne suivante. */
function lignes(texte){return String(texte||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/[|¦]+/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean)}
function valeurApres(ls,re){
 for(let i=0;i<ls.length;i++){const m=ls[i].match(re);if(!m)continue;
  const v=ls[i].slice(m.index+m[0].length).replace(/^[\s:.\-–]+/,'').trim();
  if(v)return v;if(ls[i+1])return ls[i+1];}
 return '';
}
const RE_NOM=/^(?:nom(?:\s+de\s+famille)?|name|naam)\b(?!\s+de\s+(?:rue|la\s+rue|voie))(?!\s*(?:et|&)\s*pr)/i;
const RE_PRENOM=/^pr[ée]noms?\b/i;
const RE_NOM_PRENOM=/^(?:nom\s*(?:et|&)\s*pr[ée]noms?|identit[ée])(?=[\s:.\-]|$)/i;
const RE_ADR=/^(?:adresse(?:\s+(?:du\s+(?:si[èe]ge|domicile)|principale|l[ée]gale))?|domicile|r[ée]sidence(?:\s+principale)?|domicili[ée](?:\s+[àa])?)(?=[\s:.\-]|$)/i;
const RE_NAISS=/(?:date\s+de\s+naissance|n[ée]e?\s+le|naissance)\b/i;

/* Adresse belge : « Rue de l'Exemple 12 bte 3, 7500 Tournai » (sur une ou deux lignes). */
function adresse(txt){
 const t=String(txt||'').replace(/\s+/g,' ').replace(/\bB-(?=\d{4}\b)/,'').trim();
 let m=t.match(/^(.*?\D)[,\s]+(\d{1,5}\s?[A-Za-z]?(?:\s*(?:\/|bte\.?|bo[îi]te|bus|b\.)\s*[\w.]+)?)\s*[,\s]\s*(\d{4})\s+([A-Za-zÀ-ÿ][\wÀ-ÿ'’\- ()]*)$/i);
 if(m)return {rue:m[1].replace(/[,\s]+$/,'').trim(),num:m[2].replace(/\s+/g,' ').trim(),ville:`${m[3]} ${titre(m[4].trim())}`};
 m=t.match(/^(.*?\D)[,\s]+(\d{1,5}\s?[A-Za-z]?(?:\s*(?:\/|bte\.?|bo[îi]te|bus|b\.)\s*[\w.]+)?)$/i);
 if(m)return {rue:m[1].replace(/[,\s]+$/,'').trim(),num:m[2].trim(),ville:''};
 return null;
}
const titre=v=>/[a-zà-ÿ]/.test(v)?v:v.toLowerCase().replace(/(^|[\s\-'’(])([a-zà-ÿ])/g,(x,a,b)=>a+b.toUpperCase());

/* Analyse le texte lu. Renvoie {type, champs:{…}, notes:[…]} ; seuls les champs trouvés sont présents. */
function analyser(texte){
 const ls=lignes(texte),tout=ls.join('\n'),c={},notes=[];
 // n° de registre national (validé par sa clé)
 const rns=[...tout.matchAll(/(?<!\d)(\d{2})\s?[.\s]?\s?(\d{2})\s?[.\s]?\s?(\d{2})\s?[-–\s]?\s?(\d{3})\s?[.\s]?\s?(\d{2})(?!\d)/g)].map(m=>rnInfos(m.slice(1).join(''))).filter(Boolean);
 if(rns.length){c.pRN=rns[0].rn;if(rns[0].naiss)c.pNaiss=rns[0].naiss;c.pCiv=rns[0].civ;}
 else if(/registre\s+national|n[°o]\s*national|num[ée]ro\s+national|\bNISS\b|\bRRN\b/i.test(tout))notes.push('Numéro de registre national non lu ou clé de contrôle fausse : vérifiez-le à la main.');
 // date de naissance écrite (prioritaire sur celle tirée du RN si elles diffèrent : signalé)
 const dn=dateIso(valeurApres(ls,RE_NAISS));
 if(dn){if(c.pNaiss&&c.pNaiss!==dn)notes.push('La date de naissance lue diffère de celle du numéro de registre national : vérifiez.');c.pNaiss=dn;}
 // sexe écrit
 const sx=valeurApres(ls,/^(?:sexe|genre)\b/i);
 if(/^(?:m\b|masc|homme)/i.test(sx))c.pCiv='Monsieur';else if(/^(?:f\b|f[ée]m|femme)/i.test(sx))c.pCiv='Madame';
 // nom et prénom
 const np=valeurApres(ls,RE_NOM_PRENOM);
 let nom=valeurApres(ls,RE_NOM),pre=valeurApres(ls,RE_PRENOM);
 if(np&&!nom){const m=np.match(/^([A-ZÀ-Ý'’\- ]{2,}?)[,\s]+([A-ZÀ-Ý][a-zà-ÿ'’\-].*)$/);if(m){nom=m[1].trim();pre=pre||m[2].trim()}else{const p=np.split(/\s*,\s*/);nom=p[0];pre=pre||p[1]||''}}
 if(!nom){const m=ls.map(l=>l.match(/^([A-ZÀ-Ý][A-ZÀ-Ý'’\- ]{1,40}),\s*([A-ZÀ-Ý][a-zà-ÿ'’\-]+(?:\s+[A-ZÀ-Ý][a-zà-ÿ'’\-]+)*)$/)).find(Boolean);if(m){nom=m[1].trim();pre=pre||m[2].trim()}}
 if(nom)c.pNom=nom.replace(/[;:,.]+$/,'').trim();if(pre)c.pPrenom=pre.replace(/[;:,.]+$/,'').trim();
 // adresse (libellé, sinon une ligne qui ressemble à une adresse suivie de « 7500 Tournai »)
 let ad=null;
 for(let i=0;i<ls.length&&!ad;i++){const m=ls[i].match(RE_ADR);if(!m)continue;let v=ls[i].slice(m.index+m[0].length).replace(/^[\s:.\-–]+/,'').trim();
  if(!v){v=ls[i+1]||'';if(ls[i+2]&&/^(?:B-)?\d{4}\s+\S/.test(ls[i+2]))v+=' '+ls[i+2]}else if(ls[i+1]&&/^(?:B-)?\d{4}\s+\S/.test(ls[i+1])&&!/\b\d{4}\s+\S/.test(v))v+=' '+ls[i+1];
  ad=adresse(v);}
 if(!ad)for(let i=0;i<ls.length&&!ad;i++){const l=ls[i];
  if(/\b(?:rue|avenue|chauss[ée]e|place|boulevard|bd|chemin|all[ée]e|quai|impasse|square|sentier|clos|drève|route|r[ée]sidence)\b/i.test(l)){
   const a=adresse(/\b\d{4}\s+\S/.test(l)?l:(ls[i+1]&&/^(?:B-)?\d{4}\s+\S/.test(ls[i+1])?l+' '+ls[i+1]:l));if(a&&a.num)ad=a}}
 if(ad){c.pRue=ad.rue;if(ad.num)c.pNumA=ad.num;if(ad.ville)c.pVille=ad.ville;}
 // véhicule (DIV)
 const up=tout.toUpperCase();
 const pl=up.match(/(?<![A-Z0-9])([1-9])[\s-]?([A-Z]{3})[\s-]?(\d{3})(?![A-Z0-9])/);
 if(pl)c.plaque=`${pl[1]}-${pl[2]}-${pl[3]}`;
 const mq=valeurApres(ls,/^marque\b/i);
 const mk=MARQUES.find(x=>new RegExp('(^|[^A-Za-z])'+x.replace(/[-]/g,'[- ]?')+'(?![A-Za-z])','i').test(mq||tout));
 if(mk)c.marque=({Citroen:'Citroën',Mercedes:'Mercedes-Benz',VW:'Volkswagen'})[mk]||mk;else if(mq)c.marque=mq.split(/\s+/)[0];
 // entreprise (BCE)
 const bces=[...tout.matchAll(/(?<!\d)(?:BE\s?)?([01]\d{3})\s?[.\s]?\s?(\d{3})\s?[.\s]?\s?(\d{3})(?!\d)/g)].map(m=>bceValide(m.slice(1).join(''))).filter(Boolean);
 if(bces.length)c.bceNum=bces[0];
 const den=valeurApres(ls,/^(?:d[ée]nomination|raison\s+sociale|nom\s+de\s+l['’]entit[ée])\b/i);if(den)c.bceNom=den.replace(/\s*(?:Langue|Depuis|Dénomination en).*$/i,'').trim();
 const fl=valeurApres(ls,/^forme\s+(?:l[ée]gale|juridique)\b/i);if(fl)c.bceForme=fl.replace(/\s*Depuis.*$/i,'').trim();
 const type=c.bceNum||c.bceNom?'bce':c.plaque&&!c.pRN?'div':c.pRN?'rn':'';
 if(type==='bce'&&!c.pNom&&c.bceNom){/* l'entreprise n'est pas une personne : le nom n'est pas proposé d'office */}
 return {type,champs:c,notes};
}

/* ── Lecture de l'image (Tesseract, sur l'appareil) ── */
const CDN='https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
function charger(){
 if(root.Tesseract)return Promise.resolve();
 if(root.AppSacPlaque&&root.AppSacPlaque.charger)return root.AppSacPlaque.charger();
 return new Promise((res,rej)=>{const s=document.createElement('script');s.src=CDN;s.onload=()=>res();s.onerror=()=>rej(new Error('Module de lecture non téléchargé (connexion ?)'));document.head.appendChild(s)});
}
/* Une capture d'écran a de petits caractères : agrandie (×2 ou ×3), en niveaux de gris. */
function preparer(img){
 const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,k=W<1400?Math.min(3,2800/W):1;
 const c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const cx=c.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(img,0,0,c.width,c.height);
 const d=cx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const y=Math.round(.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2]);d.data[i]=d.data[i+1]=d.data[i+2]=y}
 cx.putImageData(d,0,0);return c;
}
async function lireImages(blobs,progres){
 await charger();
 const w=await root.Tesseract.createWorker('fra',1,{logger:m=>{if(progres&&m.status==='recognizing text')progres(m.progress)}});
 try{let t='';
  for(const b of blobs){const u=URL.createObjectURL(b);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Image illisible'));i.src=u});
   await w.setParameters({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'});
   t+=((await w.recognize(preparer(im))).data.text||'')+'\n';}finally{URL.revokeObjectURL(u)}}
  return t;
 }finally{try{await w.terminate()}catch(e){}}
}

const api={analyser,lireImages,rnInfos,bceValide,adresse,dateIso};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacImport=api;
})(typeof window!=='undefined'?window:globalThis);
