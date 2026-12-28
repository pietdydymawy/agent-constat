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
/* Un chiffre lu en trop (ex. « 1 » doublé) : on essaie de retirer chaque chiffre ; gardé seulement si UNE seule
 * possibilité passe la clé de contrôle. Signalé à l'agent. */
function rnRepare(txt){
 const n=String(txt||'').replace(/\D/g,'');if(n.length!==12)return null;
 const ok=new Set();for(let i=0;i<12;i++){const x=rnInfos(n.slice(0,i)+n.slice(i+1));if(x)ok.add(x.rn)}
 return ok.size===1?rnInfos([...ok][0]):null;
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
/* Ligne qui n'est qu'une rangée de libellés d'un formulaire en colonnes (« Prénom Adresse Code postal ») : ce n'est pas une valeur.
 * Piet, 23/12 : DIV d'une société (prénom vide) → « Adresse Code postal » était lu comme prénom. */
function rangeeDeLibelles(v){
 const mots=String(v||'').split(/\s+/).filter(Boolean).map(t=>({t,x0:0}));if(!mots.length)return false;
 const l=libellesDe(mots);return l.length>0&&l.reduce((n,x)=>n+x.n,0)===mots.length;
}
function valeurApres(ls,re){
 for(let i=0;i<ls.length;i++){const m=ls[i].match(re);if(!m)continue;
  const v=ls[i].slice(m.index+m[0].length).replace(/^[\s:.\-–]+/,'').trim();
  // rangée de libellés : la case en dessous peut être vide ; les valeurs lues par colonne sont déjà au format « Libellé : valeur »
  if(v&&rangeeDeLibelles(v))return '';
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

/* Écran du Registre national (Martin, 18/12) : texte en colonnes, chaque ligne commence par un code qui dit ce
 * qu'elle contient : « N.N./AA.MM.JJ NNN-CC » (numéro), 010 (NM) nom et prénoms, 020 (ADR) adresses (la plus récente
 * d'abord : « CP/code rue/Rue,numéro »), 001 (COM) communes (« Commune (CP) »). Les autres lignes (filiation,
 * état civil, ménage, cartes d'identité) contiennent les numéros d'autres personnes : elles sont ignorées. */
const RE_DATE_RN=/^\d{2}[.,]\d{2}[.,]\d{4}\s+/;
const ligneCode=(ls,c)=>{const re=new RegExp('^[0-9OoIl]{2,3}\\s*\\(\\s*'+c+'\\s*\\)\\s*','i');const i=ls.findIndex(l=>re.test(l));return i<0?null:{i,v:ls[i].replace(re,'').replace(RE_DATE_RN,'').trim()}};
const RE_ADR_RN=/(?<!\d)(\d{4})\s*\/\s*[\dOoIlDQ]*\s*\/\s*[^,;\/]+(?:\s*[,.;]\s*|(?<=\))\s+)[0-9lIO]/;
/* « CP/code rue/Rue(K),n° » → [tout, CP, rue, n°] ; tolère un chiffre lu comme une lettre dans le code de rue et une virgule lue comme un point. */
const lireAdrRN=v=>String(v||'').match(/^(\d{4})\s*\/\s*[\dOoIlDQ]*\s*\/?\s*(.+?)(?:\s*[,.;]\s*|(?<=\))\s+)([0-9lIO][\w\/ .-]*)$/);
function analyserRN(ls){
 const c={},tete=ls.map(l=>l.match(/N\s*\.?\s*N\s*\.?\s*\/\s*([\d.\s-]{13,20})/i)).find(Boolean);
 let nm=ligneCode(ls,'NM'),adr=ligneCode(ls,'ADR');
 // lecture approximative du code de la ligne (« J20(ADR) » pour « 020(ADR) ») : l'adresse se reconnaît à sa forme « date CP/code rue/Rue,n° »
 if(!adr){const i=ls.findIndex(l=>/^.{0,12}?\d{2}[.,]\d{2}[.,]\d{4}\s+\d{4}\s*\//.test(l)&&RE_ADR_RN.test(l));if(i>=0)adr={i,v:ls[i].slice(ls[i].search(RE_ADR_RN)).trim()}}
 // nom et prénoms : sur l'écran du Registre national, la ligne « Nom,Prénoms » n'a pas de code
 if(!nm){const i=ls.slice(0,10).findIndex(l=>/^[A-Za-zÀ-ÿ'’\- ]{2,40},\s*[A-Za-zÀ-ÿ'’\- ]{2,60}$/.test(l));if(i>=0)nm={i,v:ls[i].replace(/\s*,\s*/,',')}}
 if(!tete&&!nm&&!adr)return null;
 if(tete){let x=rnInfos(tete[1]);if(!x&&(x=rnRepare(tete[1])))c.__repare=true;
  if(!x){const dg=tete[1].replace(/\D/g,'');if(dg.length>11){x=rnInfos(dg.slice(0,11));if(x)c.__repare=true}}
  if(x){c.pRN=x.rn;if(x.naiss)c.pNaiss=x.naiss;c.pCiv=x.civ}}
 // date de naissance écrite sous le nom (« 19.02.1992 Lieu Acte no … ») si le numéro n'a pas pu la donner
 if(!c.pNaiss){const l=ls.slice(0,12).map(x=>x.match(/^(\d{2})[.,](\d{2})[.,](\d{4})\s+\S.*\bActe\b/i)).find(Boolean);if(l)c.pNaiss=`${l[3]}-${l[2]}-${l[1]}`}
 if(nm){const m=nm.v.match(/^([^,]+?)\s*,\s*(.+)$/);if(m){c.pNom=m[1].trim();c.pPrenom=m[2].trim().split(/\s+/)[0]}else c.pNom=nm.v} // le RN liste tous les prénoms : seul le premier est repris (Piet, 23/12)
 // date à laquelle la personne est inscrite à l'adresse actuelle : date de la ligne 020 (ADR) la plus récente (Piet, 28/12)
 if(adr){const dm=String(ls[adr.i]||'').match(/(?:^|\s)(\d{2})[.,](\d{2})[.,](\d{4})\s+\d{4}\s*\//);if(dm)c.pDepuis=`${dm[3]}-${dm[2]}-${dm[1]}`}
 if(adr){let m=lireAdrRN(adr.v);
  if(m){c.pRue=m[2].replace(/\s*\([A-Z]{1,5}\)/g,'').trim();c.pNumA=m[3].trim().replace(/^[lI]/,'1');
   // localité : la commune (ligne 001) qui porte le même code postal, sinon la plus récente
   const coms=[];for(let i=0;i<ls.length;i++){const x=ligneCode(ls.slice(i),'COM');if(!x)break;coms.push(ls[i+x.i].replace(/^[0-9OoIl]{2,3}\s*\(\s*COM\s*\)\s*/i,'').replace(RE_DATE_RN,'').trim());let k=i+x.i+1;while(k<ls.length&&RE_DATE_RN.test(ls[k])){coms.push(ls[k].replace(RE_DATE_RN,'').trim());k++}break}
   const cm=coms.map(x=>x.match(/^(.+?)\s*\((\d{4})\)/)).filter(Boolean);let bon=cm.find(x=>x[2]===m[1])||null;
   // lecture approximative de la ligne 001 (code illisible, chiffre lu comme une lettre) : toute ligne « date Commune (CP) » au même code postal
   if(!bon)for(const l of ls){const x=l.match(/(?:^|\s)\d{2}[.,]\d{2}[.,]\d{4}\s+([A-Za-zÀ-ÿ'’\-][A-Za-zÀ-ÿ'’\- ]*?)\s*\(\s*([\dOo]{4})\s*\)/);if(x&&x[2].replace(/[Oo]/g,'0')===m[1]){bon=[x[0],x[1],m[1]];break}}
   // aucune commune au même code postal : celle de la ligne 001 (la plus récente seulement, jamais une plus ancienne ; Piet, 23/12)
   if(!bon&&coms[0]){const t=coms[0].match(/^([A-Za-zÀ-ÿ'’\-][A-Za-zÀ-ÿ'’\- ]*?)\s*(?:\(\s*[\dOo]{4}\s*\))?$/);if(t)bon=[coms[0],t[1]]}
   c.pVille=bon?`${m[1]} ${bon[1].trim()}`:m[1];}}
 return c;
}


/* ── Carte d'identité / titre de séjour (Martin, 18/12) : zone lisible par machine (MRZ, 3 lignes de 30 caractères
 * au verso, norme OACI 9303 « TD1 »). Chiffres de contrôle 7-3-1 ; le n° national (champ optionnel de la ligne 2)
 * est validé par sa clé. Le nom du recto, s'il est lu, est préféré (la MRZ est en majuscules et peut être tronquée). */
const VAL=c=>c==='<'?0:/\d/.test(c)?+c:c.charCodeAt(0)-55;
const ctrl=s=>{let t=0;for(let i=0;i<s.length;i++)t+=VAL(s[i])*[7,3,1][i%3];return t%10};
const EN_CHIFFRE={O:'0',Q:'0',D:'0',U:'0',I:'1',L:'1',T:'1',Z:'2',S:'5',G:'6',B:'8'},EN_LETTRE={'0':'O','1':'I','2':'Z','5':'S','6':'G','8':'B'};
const chiffres=s=>[...s].map(c=>EN_CHIFFRE[c]||c).join(''),lettres=s=>[...s].map(c=>EN_LETTRE[c]||c).join('');
function analyserMRZ(ls){
 const cand=ls.map(l=>l.toUpperCase().replace(/[«‹]/g,'<').replace(/\s+/g,'')).filter(l=>l.length>=20&&l.length<=36&&(l.match(/[A-Z0-9<]/g)||[]).length>=l.length*.9&&(/</.test(l)||/\d{7}[MFHX<]\d{7}/.test(chiffres(l))));
 if(!cand.length)return null;
 const r={},notes=[];let vu=false,l2=false,l3=false;
 for(const l of cand.reverse()){ // la relecture « MRZ seule » vient en dernier : prioritaire
  let x=l.replace(/[^A-Z0-9<]/g,'');
  // ligne 2 : AAMMJJ c S AAMMJJ c NAT optionnel (un caractère parasite peut précéder : décalage essayé)
  let d='',sx='',e='';
  for(let o=0;o<=2;o++){const y=x.slice(o),dd=chiffres(y.slice(0,7)),ee=chiffres(y.slice(8,15));if(/^\d{7}$/.test(dd)&&/^[MF<HX]$/.test(y[7]||'')&&/^\d{7}$/.test(ee)){x=y;d=dd;sx=y[7];e=ee;break}}
  if(!l2&&/^\d{7}$/.test(d)&&/^[MF<HX]$/.test(sx||'')&&/^\d{7}$/.test(e)){vu=l2=true;
   if(sx==='M'||sx==='H')r.pCiv='Monsieur';else if(sx==='F')r.pCiv='Madame';
   const opt=chiffres(x.slice(18,29)),rn=rnInfos(opt)||rnRepare(chiffres(x.slice(18,30)));
   if(rn){r.pRN=rn.rn;if(rn.naiss)r.pNaiss=rn.naiss}
   if(ctrl(d.slice(0,6))===+d[6]){const aa=+d.slice(0,2),an=(aa>(new Date().getFullYear()%100)?1900:2000)+aa;const iso=dateIso(`${d.slice(4,6)}/${d.slice(2,4)}/${an}`);if(iso&&!r.pNaiss)r.pNaiss=iso;else if(iso&&r.pNaiss!==iso)notes.push('Date de naissance de la carte différente de celle du numéro national : vérifiez.')}
   else if(!r.pNaiss)notes.push('Date de naissance de la carte mal lue (chiffre de contrôle faux) : vérifiez-la.');
   continue;}
  // ligne 3 : NOM<<PRENOMS
  if(!l3&&/<</.test(x)&&!/\d{3}/.test(x)&&!/^[IAC][A-Z<]?[A-Z]{3}[A-Z0-9]{5,}/.test(x)){
   const [n,p]=lettres(x).replace(/^[^A-Z]+/,'').replace(/<+$/,'').split(/<<+/);
   if(n&&/^[A-Z<]{2,}$/.test(n)){vu=l3=true;r.nomMRZ=n.replace(/</g,' ').trim();if(p)r.prenomMRZ=p.replace(/</g,' ').replace(/\s+/g,' ').trim();if(/\d/.test(x))r.mrzDouteux=true}
  }
 }
 return vu?{champs:r,notes}:null;
}
/* Recto d'une carte : « Nom / Name » puis le nom ; « Prénoms / Given names » puis les prénoms (ligne suivante). */
function nomRecto(ls){
 const out={};const lib=/^(?:nom|name|naam)\s*\/|^pr[ée]noms?\s*\/|given\s+names/i;
 const propre=v=>String(v||'').replace(/[|=_~"“”]+/g,' ').replace(/\s+/g,' ').trim();
 const ok=v=>/^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’\- ]{0,60}$/.test(v)&&!lib.test(v)&&!/\b(?:belgi|carte|identit|sexe|nationalit|date)\w*/i.test(v);
 const ip=ls.findIndex(l=>/^pr[ée]noms?\s*\/|given\s+names/i.test(l));
 if(ip>=0){const v=propre(ls[ip+1]);if(ok(v))out.prenom=v;
  const n=propre(ls[ip-1]);if(ok(n))out.nom=n;}
 const iN=ls.findIndex(l=>/^(?:nom|name)\s*\/\s*(?:name|nom)\b/i.test(l));
 if(iN>=0){const v=propre(ls[iN+1]);if(ok(v))out.nom=v}
 return out;
}
/* Analyse le texte lu. Renvoie {type, champs:{…}, notes:[…]} ; seuls les champs trouvés sont présents. */
function analyser(texte){
 const ls=lignes(texte),tout=ls.join('\n'),notes=[];let c={};
 const rn=analyserRN(ls);
 if(rn){if(rn.__repare){delete rn.__repare;notes.push('Numéro national corrigé d\'un chiffre lu en double : vérifiez-le.')}
  if(!rn.pRN)notes.push('Numéro national de l\'en-tête (N.N.) non lu ou clé de contrôle fausse : vérifiez-le à la main.');
  if(!rn.pRue&&ligneCode(ls,'ADR'))notes.push('Adresse (ligne 020) non reconnue : recopiez-la.');
  return {type:'rn',champs:rn,notes};}
 // n° de registre national (validé par sa clé)
 const rns=[...tout.matchAll(/(?<!\d)(\d{2})\s?[.\s]?\s?(\d{2})\s?[.\s]?\s?(\d{2})\s?[-–\s]?\s?(\d{3})\s?[-–.\s]?\s?(\d{2})(?!\d)/g)].map(m=>rnInfos(m.slice(1).join(''))).filter(Boolean);
 // libellé explicite (DIV : « RN/CompanyNr »), avec réparation d'un chiffre doublé
 const vRN=valeurApres(ls,/^(?:rn\s*\/\s*company\s*nr|num[ée]ro\s+national|n[°o]\s*national|registre\s+national|niss)\b/i);
 if(!rns.length&&vRN){const r=rnRepare(vRN);if(r){rns.push(r);notes.push('Numéro national corrigé d\'un chiffre lu en double : vérifiez-le.')}
  else{const b=bceValide(vRN);if(b&&!/\d{11}/.test(vRN.replace(/\D/g,'')))c.bceNum=b}}
 // lecture tolérante : un espace parasite dans le numéro (photo de carte) ; la clé de contrôle évite les faux positifs
 if(!rns.length)for(const m of tout.matchAll(/(?<![\d])(\d[\d .\-–]{10,18}\d)(?![\d])/g)){const x=rnInfos(m[1].replace(/\D/g,''));if(x){rns.push(x);break}}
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
 // DIV : « Code postal » et « Localité » dans deux champs séparés
 const cp=(valeurApres(ls,/^code\s+postal\b/i).match(/^\d{4}\b/)||[])[0],loc=valeurApres(ls,/^localit[ée](?=[\s:.\-]|$)/i);
 if(cp&&!c.pVille)c.pVille=loc&&!/^(?:pays|licence|marque)\b/i.test(loc)?`${cp} ${titre(loc.trim())}`:cp;
 // véhicule (DIV)
 const up=tout.toUpperCase();
 const pl=up.match(/(?<![A-Z0-9])([1-9])[\s-]?([A-Z]{3})[\s-]?(\d{3})(?![A-Z0-9])/);
 const vp=valeurApres(ls,/^(?:plaque|immatriculation|n[°o]\s*de\s*plaque)\b/i).toUpperCase().replace(/[^A-Z0-9|]/g,'');
 if(vp.length===7){const CH={O:'0',D:'0',Q:'0',I:'1',L:'1','|':'1',Z:'2',S:'5',G:'6',B:'8',T:'7'},LE={'0':'O','1':'I','2':'Z','5':'S','6':'G','8':'B'};
  const a=CH[vp[0]]||vp[0],l=[...vp.slice(1,4)].map(x=>LE[x]||x).join(''),n=[...vp.slice(4)].map(x=>CH[x]||x).join('');
  if(/^[1-9]$/.test(a)&&/^[A-Z]{3}$/.test(l)&&/^\d{3}$/.test(n))c.plaque=`${a}-${l}-${n}`;}
 if(!c.plaque&&pl)c.plaque=`${pl[1]}-${pl[2]}-${pl[3]}`;
 const mq=valeurApres(ls,/^marque\b/i);
 const mk=MARQUES.find(x=>new RegExp('(^|[^A-Za-z])'+x.replace(/[-]/g,'[- ]?')+'(?![A-Za-z])','i').test(mq||tout));
 if(mk)c.marque=({Citroen:'Citroën',Mercedes:'Mercedes-Benz',VW:'Volkswagen'})[mk]||mk;else if(mq)c.marque=mq.split(/\s+/)[0];
 // entreprise (BCE)
 const bces=[...tout.matchAll(/(?<!\d)(?:BE\s?)?([01]\d{3})\s?[.\s]?\s?(\d{3})\s?[.\s]?\s?(\d{3})(?!\d)/g)].map(m=>bceValide(m.slice(1).join(''))).filter(Boolean);
 if(bces.length)c.bceNum=bces[0];
 const den=valeurApres(ls,/^(?:d[ée]nomination|raison\s+sociale|nom\s+de\s+l['’]entit[ée])\b/i);if(den)c.bceNom=den.replace(/\s*(?:Langue|Depuis|Dénomination en).*$/i,'').trim();
 const fl=valeurApres(ls,/^forme\s+(?:l[ée]gale|juridique)\b/i);if(fl)c.bceForme=fl.replace(/\s*Depuis.*$/i,'').trim();
 // carte d'identité / titre de séjour : MRZ du verso
 const mz=analyserMRZ(ls),recto=/given\s+names|^(?:nom|name)\s*\/\s*(?:name|nom)\b/im.test(tout);let carte=false;
 if(mz||recto){carte=true;const m=mz?mz.champs:{};if(mz)notes.push(...mz.notes);
  if(!mz)['pNom','pPrenom'].forEach(k=>{if(/^\/|\b(?:name|names)\b/i.test(c[k]||''))delete c[k]});
  if(m.pRN&&!c.pRN){c.pRN=m.pRN;if(m.pNaiss)c.pNaiss=m.pNaiss}else if(m.pNaiss&&!c.pNaiss)c.pNaiss=m.pNaiss;
  if(m.pCiv&&!c.pCiv)c.pCiv=m.pCiv;
  // nom du recto (libellés « Nom / Name », « Prénoms / Given names ») préféré ; sinon celui de la MRZ
  const front=nomRecto(ls),cle=v=>sansAccent(v).toUpperCase().replace(/[^A-Z]/g,'');
  // recto et verso comparés : le recto garde les accents ; s'ils diffèrent, la lecture la plus complète est gardée et signalée
  const choisir=(f,mz,lib)=>{if(!mz)return f||'';if(!f)return titre(mz);const a=cle(f),b=cle(mz);
   if(a===b)return f;if(b.includes(a))return a.length>=3&&!m.mrzDouteux?f:titre(mz);if(a.includes(b))return f;
   notes.push(lib+' différent au recto et au verso de la carte : vérifiez.');return m.mrzDouteux?f:titre(mz)};
  const nn=choisir(front.nom,m.nomMRZ,'Nom'),pp=choisir(front.prenom,m.prenomMRZ,'Prénom');
  if(nn)c.pNom=nn;if(pp)c.pPrenom=pp;
  if(!front.nom&&m.nomMRZ&&m.mrzDouteux)notes.push('Nom lu sur la bande du verso : vérifiez l\'orthographe.');
 }
 // permis de conduire européen : rubriques numérotées 1. nom, 2. prénoms, 3. date (et lieu) de naissance, 4d. n° national (BE)
 if(/permis\s+de\s+conduire|rijbewijs|f[üu]hrerschein|driving\s+licen/i.test(tout)){carte=true;
  const rub=k=>{for(const l of ls){const m=l.match(new RegExp('^\\s*'+k+'[.,]\\s*(.+)$','i'));if(m)return m[1].trim()}return ''};
  const n=rub('1'),p=rub('2'),dn=dateIso(rub('3').replace(/(\d{2})[ .](\d{2})[ .](\d{4})/,'$1/$2/$3')),r4=rnInfos(rub('4d'))||rnRepare(rub('4d'));
  if(n&&/^[A-Za-zÀ-ÿ'’\- ]{2,}$/.test(n))c.pNom=titre(n);if(p&&/^[A-Za-zÀ-ÿ'’\- ]{2,}$/.test(p))c.pPrenom=titre(p);
  if(dn)c.pNaiss=dn;if(r4){c.pRN=r4.rn;c.pCiv=r4.civ;if(!c.pNaiss&&r4.naiss)c.pNaiss=r4.naiss}
 }
 const type=c.bceNum||c.bceNom?'bce':c.plaque?'div':carte?'carte':c.pRN?'rn':'';
 if(type==='bce'&&!c.pNom&&c.bceNom){/* l'entreprise n'est pas une personne : le nom n'est pas proposé d'office */}
 return {type,champs:c,notes};
}

/* Formulaires en colonnes (DIV, « Détails complets ») : le libellé est AU-DESSUS de sa valeur, trois par rangée.
 * À partir des positions des mots lus, chaque valeur est rattachée au libellé de sa colonne et réécrite
 * « Libellé : valeur », ce que l'analyse sait lire. lignes = [{mots:[{t,x0,x1}]}] dans l'ordre de lecture. */
const LIBELLES=['Plaque','RN/CompanyNr','Numéro national','Registre national','Nom','Prénom','Prénoms','Adresse','Code postal','Localité','Pays','Date de naissance','Sexe','Marque','Modèle','Catégorie Code','Catégorie description','Moteur','Licence - Statut code','Licence - Statut description','Numéro de châssis','VIN','Date de première immatriculation'];
const cleLib=t=>sansAccent(t).toLowerCase().replace(/[^a-z0-9/]+/g,'');
const LIB_CLES=LIBELLES.map(l=>[cleLib(l),l]).sort((a,b)=>b[0].length-a[0].length);
function libellesDe(mots){
 const out=[];let j=0,libres=0;
 while(j<mots.length){let pris=null;
  for(let n=Math.min(6,mots.length-j);n>=1&&!pris;n--){const k=cleLib(mots.slice(j,j+n).map(m=>m.t).join(''));const f=LIB_CLES.find(([c])=>c===k);if(f)pris={lib:f[1],x0:mots[j].x0,n}}
  if(pris){out.push(pris);j+=pris.n}else{libres++;j++}}
 return libres<=1?out:[];
}
function texteFormulaire(lignes){
 const res=[];
 for(let i=0;i+1<lignes.length;i++){const libs=libellesDe(lignes[i].mots);if(!libs.length)continue;
  const suiv=lignes[i+1].mots;if(libellesDe(suiv).length)continue;
  libs.sort((a,b)=>a.x0-b.x0);const marge=12;
  libs.forEach((l,k)=>{const fin=k+1<libs.length?libs[k+1].x0-marge:Infinity;
   const v=suiv.filter(m=>m.x0>=l.x0-marge&&m.x0<fin).map(m=>m.t).join(' ').trim();if(v)res.push(`${l.lib} : ${v}`)});
 }
 return res.join('\n');
}
/* Tableaux « libellé à gauche, valeur à droite » (BCE) : une valeur sur plusieurs lignes est centrée verticalement
 * sur son libellé, et la lecture ligne par ligne les mélange. On rattache chaque mot de la colonne de droite au
 * libellé le plus proche en hauteur. Les mentions « Depuis le… » et « Dénomination en … » sont écartées. */
const LIB_BCE=["Numéro d'entreprise","Statut","Situation juridique","Date de début","Dénomination","Adresse du siège","Numéro de téléphone","Numéro de fax","E-mail","Adresse web","Type d'entité","Forme légale"].map(l=>[cleLib(l),l]);
function texteTableau(lignes){
 const labs=[],gauche=Math.min(...lignes.filter(L=>L.mots.length).map(L=>L.mots[0].x0));
 for(const L of lignes){const m=L.mots;if(!m.length||m[0].x0>gauche+80)continue; /* libellés : début de ligne, colonne de gauche */for(let n=Math.min(5,m.length);n>=1;n--){const k=cleLib(m.slice(0,n).map(x=>x.t).join(''));const f=LIB_BCE.find(([c])=>c===k);if(f){labs.push({lib:f[1],y:(L.y0+L.y1)/2,x1:m[n-1].x1,reste:m.slice(n)});break}}}
 if(labs.length<3)return '';
 const xv=Math.max(...labs.map(l=>l.x1))+10;labs.sort((a,b)=>a.y-b.y);
 const lignesV=lignes.map(L=>({y:(L.y0+L.y1)/2,t:L.mots.filter(m=>m.x0>=xv).map(m=>m.t).join(' ').trim()})).filter(l=>l.t);
 const out=[];
 const pas=labs.length>1?(labs[labs.length-1].y-labs[0].y)/(labs.length-1):100;
 labs.forEach((l,k)=>{const haut=k?(labs[k-1].y+l.y)/2:l.y-pas,bas=k+1<labs.length?(l.y+labs[k+1].y)/2:l.y+pas*0.8;
  const v=lignesV.filter(x=>x.y>=haut&&x.y<bas).map(x=>x.t).filter(t=>!/^(?:depuis\b|d[ée]nomination\s+en\b)/i.test(t)&&(t.match(/[A-Za-zÀ-ÿ0-9]/g)||[]).length>=4); // petites mentions mal lues écartées
  if(v.length)out.push(`${l.lib} : ${v.join(' ')}`)});
 return out.join('\n');
}
/* Résultat Tesseract (blocs → paragraphes → lignes → mots) en lignes de mots positionnés. */
function lignesDe(data){
 const ls=[];for(const b of (data&&data.blocks)||[])for(const p of b.paragraphs||[])for(const l of p.lines||[])
  ls.push({mots:(l.words||[]).map(w=>({t:w.text,x0:w.bbox.x0,x1:w.bbox.x1})).filter(w=>w.t&&w.t.trim()),y0:l.bbox.y0,y1:l.bbox.y1});
 return ls.sort((a,b)=>a.y0-b.y0);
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
 // niveaux de gris ; les fonds clairs (cases grises de la DIV, lignes colorées de la BCE) deviennent blancs
 const d=cx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){let y=.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2];y=y>=195?255:Math.round(y*255/195);d.data[i]=d.data[i+1]=d.data[i+2]=y}
 cx.putImageData(d,0,0);return c;
}
/* Rotation d'un quart de tour (photo de carte prise de travers). */
function tourner(c,sens){const o=document.createElement('canvas');o.width=c.height;o.height=c.width;const x=o.getContext('2d');
 x.translate(sens>0?o.width:0,sens>0?0:o.height);x.rotate(sens*Math.PI/2);x.drawImage(c,0,0);return o}
const BLANC={tessedit_char_whitelist:''},MRZ_CAR='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<';
async function lireImages(blobs,progres){
 await charger();
 const w=await root.Tesseract.createWorker('fra',1,{logger:m=>{if(progres&&m.status==='recognizing text')progres(m.progress)}});
 try{let t='';
  for(const b of blobs){const u=URL.createObjectURL(b);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Image illisible'));i.src=u});
   await w.setParameters(Object.assign({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1'},BLANC));
   let cv=preparer(im),r=(await w.recognize(cv,{},{text:true,blocks:true})).data;
   // photo de carte de travers : on essaie les deux quarts de tour et on garde la lecture la plus sûre
   const score=x=>(String(x.text||'').match(/[A-Za-zÀ-ÿ0-9<]{3,}/g)||[]).length*(x.confidence||0)/100;
   if(score(r)<12){const base=cv;for(const sens of [1,-1]){const c2=tourner(base,sens),r2=(await w.recognize(c2,{},{text:true,blocks:true})).data;if(score(r2)>score(r)*1.3){cv=c2;r=r2}if(score(r)>=12)break}}
   const L=lignesDe(r),f=[texteFormulaire(L),texteTableau(L)].filter(Boolean).join('\n');t+=(f?f+'\n':'')+(r.text||'')+'\n';
   // bande MRZ (verso des cartes) : relue seule, avec les seuls caractères permis
   const mz=[];for(const bl of r.blocks||[])for(const p of bl.paragraphs||[])for(const l of p.lines||[])if((l.text.match(/</g)||[]).length>=2)mz.push(l.bbox);
   if(mz.length){const y0=Math.min(...mz.map(x=>x.y0)),y1=Math.max(...mz.map(x=>x.y1)),x0=Math.min(...mz.map(x=>x.x0)),x1=Math.max(...mz.map(x=>x.x1)),h=(y1-y0)/mz.length;
    const top=Math.max(0,Math.round(y0-h*1.2)),left=Math.max(0,Math.round(x0-h*.5)),W=Math.min(cv.width-left,Math.round((x1-x0)*1.3+h)),H=Math.min(cv.height-top,Math.round(y1-y0+h*2.4));
    // découpe agrandie (les caractères de la bande sont petits sur une photo)
    const k=Math.max(1,Math.min(3,1800/W)),cr=document.createElement('canvas');cr.width=Math.round(W*k);cr.height=Math.round(H*k);const cx=cr.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(cv,left,top,W,H,0,0,cr.width,cr.height);
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:MRZ_CAR});
    const rm=(await w.recognize(cr)).data;t+=(rm.text||'')+'\n';}
  }finally{URL.revokeObjectURL(u)}}
  return t;
 }finally{try{await w.terminate()}catch(e){}}
}

const api={analyserMRZ,ctrl,analyser,lireImages,texteFormulaire,texteTableau,lignesDe,rnRepare,rnInfos,bceValide,adresse,dateIso};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacImport=api;
})(typeof window!=='undefined'?window:globalThis);
