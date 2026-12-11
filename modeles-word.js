/* AppSAC — Remplissage des modèles Word officiels, entièrement sur l'appareil.
 *
 * Principe : le modèle .docx/.docm de l'agent (champs de fusion «Nom», «Plaque»…) est
 * rempli tel quel. La mise en page (styles, espacements, logo, tableaux) n'est pas
 * reconstruite : seuls les champs, le paragraphe de constatation et la date de clôture
 * sont remplacés. Aucune donnée n'est envoyée : le modèle reste dans IndexedDB.
 *
 * Règles :
 *  - la signature manuscrite présente dans le modèle n'est JAMAIS reprise (supprimée) ;
 *  - un fichier sans champ de fusion (PV déjà rempli) est refusé ;
 *  - un .docm est converti en .docx sans ses macros (jamais exécutées) ;
 *  - la liaison au classeur Excel de publipostage est retirée (sinon Word la réclame).
 * Dépend de JSZip (lib-jszip.js). Utilisable aussi sous Node pour les tests.
 */
(function(root){
'use strict';
const JSZipRef=()=>root.JSZip||(typeof require==='function'?require('jszip'):null);
const xmlEsc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const decode=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
const MAIN_DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml';

/* Paragraphes « les plus intérieurs » (le logo est dans une zone de texte qui contient elle-même des paragraphes). */
const RE_PARA=/<w:p\b(?:(?!<w:p\b)[\s\S])*?<\/w:p>/g;
const RE_FIELD=/<w:r\b[^>]*>(?:(?!<\/w:r>)[\s\S])*?<w:fldChar\b[^>]*w:fldCharType="begin"[^>]*\/>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>[\s\S]*?<w:fldChar\b[^>]*w:fldCharType="end"[^>]*\/>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g;
const texte=p=>decode((p.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(''));

function nomNormalise(n){
 return String(n||'').replace(/\.(docx|docm)$/i,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/\s*\(\d\)\s*$/,'').replace(/\s+\d$/,'').replace(/[^a-z0-9]+/g,'');
}
function champsDuModele(xml){
 const s=new Set();(xml.match(/<w:instrText[^>]*>[^<]*<\/w:instrText>/g)||[]).forEach(t=>{const m=decode(t.replace(/<[^>]+>/g,'')).match(/^\s*MERGEFIELD\s+"?([^\s"\\]+)/);if(m)s.add(m[1])});
 // instructions éclatées sur plusieurs balises : on recolle par champ
 (xml.match(RE_FIELD)||[]).forEach(f=>{const ins=decode((f.match(/<w:instrText[^>]*>[^<]*<\/w:instrText>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(''));const m=ins.match(/^\s*MERGEFIELD\s+"?([^\s"\\]+)/);if(m)s.add(m[1])});
 return [...s];
}

/* Suppressions seulement (jamais d'ajout) : « X, , agent » → « X, agent » ; « communal  . » → « communal. » */
function nettoyerParagraphe(p){
 const re=/(<w:t)((?:\s[^>]*)?)>([^<]*)<\/w:t>/g;const parts=[];let m;
 while((m=re.exec(p)))parts.push({i:m.index,len:m[0].length,txt:decode(m[3])});
 if(!parts.length)return p;
 const ch=[];parts.forEach((x,k)=>{for(const c of x.txt)ch.push([c,k])});
 const regles=[[/, ,/,m=>[m.index,m.index+2]],[/ +\./,m=>[m.index,m.index+m[0].length-1]],[/  +/,m=>[m.index+1,m.index+m[0].length]],[/ +,/,m=>[m.index,m.index+m[0].length-1]]];
 for(let garde=0;garde<200;garde++){
  const S=ch.map(c=>c[0]).join('');let fait=false;
  for(const [rx,f] of regles){const mm=rx.exec(S);if(mm){const [a,b]=f(mm);ch.splice(a,b-a);fait=true;break}}
  if(!fait)break;
 }
 let out=p;
 for(let k=parts.length-1;k>=0;k--){const x=parts[k];const t=ch.filter(c=>c[1]===k).map(c=>c[0]).join('');
  out=out.slice(0,x.i)+'<w:t xml:space="preserve">'+xmlEsc(t)+'</w:t>'+out.slice(x.i+x.len);}
 return out;
}

function remplacerChamps(xml,val,manquants){
 return xml.replace(RE_PARA,p=>{
  if(p.indexOf('fldChar')<0)return p;
  let touche=false;
  const q=p.replace(RE_FIELD,f=>{
   const ins=decode((f.match(/<w:instrText[^>]*>[^<]*<\/w:instrText>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(''));
   let v=null;const mf=ins.match(/^\s*MERGEFIELD\s+"?([^\s"\\]+)/);
   if(mf){v=Object.prototype.hasOwnProperty.call(val,mf[1])?val[mf[1]]:'';if(!Object.prototype.hasOwnProperty.call(val,mf[1]))manquants.add(mf[1]);}
   else if(/^\s*(TIME|DATE)\b/.test(ins))v=val.__dateCloture||'';
   else return f;
   const apres=f.slice(Math.max(0,f.search(/w:fldCharType="separate"/)));
   const rr=apres.match(/<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)?(?:(?!<\/w:r>)[\s\S])*?<w:t[\s>]/);
   const rb=f.match(/^<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)?/);
   const rPr=((rr&&rr[1])||(rb&&rb[1])||'').replace(/<w:noProof\/>/g,'');
   touche=true;
   return `<w:r>${rPr}<w:t xml:space="preserve">${xmlEsc(v)}</w:t></w:r>`;
  });
  return touche?nettoyerParagraphe(q):q;
 });
}

function paragraphes(xml){const out=[];let m;RE_PARA.lastIndex=0;while((m=RE_PARA.exec(xml)))out.push({i:m.index,s:m[0],t:texte(m[0]).trim()});return out}

/* Remplace le texte de constatation du modèle (premier paragraphe non vide après le titre) en gardant sa mise en forme. */
function remplacerConstatation(xml,txt){
 const ps=paragraphes(xml);const k=ps.findIndex(p=>/^INFORMATIONS\s*[-–]\s*CONSTATATIONS/i.test(p.t));
 if(k<0)throw new Error('Titre « INFORMATIONS - CONSTATATIONS » introuvable dans le modèle');
 const cibles=[];for(let j=k+1;j<ps.length;j++){if(/^ANNEXE/i.test(ps[j].t))break;if(ps[j].t)cibles.push(ps[j])}
 if(!cibles.length)throw new Error('Paragraphe de constatation introuvable dans le modèle');
 const p=cibles[0].s;
 const tete=p.match(/^<w:p\b[^>]*>(<w:pPr>[\s\S]*?<\/w:pPr>)?/)[0];
 const r1=p.match(/<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)?(?:(?!<\/w:r>)[\s\S])*?<w:t[\s>]/);
 const nouveau=`${tete}<w:r>${(r1&&r1[1])||''}<w:t xml:space="preserve">${xmlEsc(txt)}</w:t></w:r></w:p>`;
 // les paragraphes suivants du texte du modèle (s'il y en a) sont retirés : le texte complet est dans « nouveau »
 let out=xml;for(let j=cibles.length-1;j>=1;j--){const c=cibles[j];out=out.slice(0,c.i)+out.slice(c.i+c.s.length)}
 return out.slice(0,cibles[0].i)+nouveau+out.slice(cibles[0].i+p.length);
}

/* Date de clôture écrite en dur dans certains modèles. */
function remplacerDateEcrite(xml,date){
 return xml.replace(RE_PARA,p=>/Dont acte clos/.test(texte(p))?p.replace(/(<w:t(?:\s[^>]*)?>[^<]*?)\b\d{2}\/\d{2}\/\d{4}\b/,(m,a)=>a+xmlEsc(date)):p);
}

/* Zone de signature : du paragraphe « Dont acte clos » jusqu'au premier saut de page (certains modèles,
 * ex. PMR invalide, contiennent ensuite un courrier avec ses propres images, qui reste intact). */
function zoneSignature(xml){
 const ps=paragraphes(xml);const k=ps.findIndex(p=>/^Dont acte clos/.test(p.t));
 if(k<0)return null;
 const debut=ps[k].i,finCorps=xml.lastIndexOf('<w:sectPr');
 const rx=/<w:br\b[^>]*w:type="page"|<w:pageBreakBefore\b|<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*?<w:sectPr\b/g;rx.lastIndex=ps[k].i+ps[k].s.length;
 const m=rx.exec(xml);let fin=finCorps>debut?finCorps:xml.lastIndexOf('</w:body>');
 if(m&&m.index<fin){fin=Math.max(xml.lastIndexOf('<w:p ',m.index),xml.lastIndexOf('<w:p>',m.index));}
 return {debut,fin};
}
/* Toute image de la zone de signature (signature manuscrite) est retirée, ainsi que son fichier. */
function retirerSignature(xml,relsXml,zip){
 const z=zoneSignature(xml);if(!z)return {xml,relsXml,retirees:0};
 let zone=xml.slice(z.debut,z.fin);const ids=new Set();let n=0;
 const ote=s=>{(s.match(/r:(?:embed|id|link)="([^"]+)"/g)||[]).forEach(a=>ids.add(a.split('"')[1]));n++;return ''};
 zone=zone.replace(/<mc:AlternateContent>[\s\S]*?<\/mc:AlternateContent>/g,s=>/<w:drawing|<w:pict|<v:imagedata/.test(s)?ote(s):s);
 zone=zone.replace(/<w:drawing>[\s\S]*?<\/w:drawing>/g,ote).replace(/<w:pict\b[\s\S]*?<\/w:pict>/g,ote);
 xml=xml.slice(0,z.debut)+zone+xml.slice(z.fin);
 ids.forEach(id=>{
  if(xml.indexOf(`"${id}"`)>=0)return; // encore utilisée ailleurs (logo…)
  const rel=(relsXml.match(new RegExp(`<Relationship\\b[^>]*Id="${id}"[^>]*/>`))||[])[0];
  if(!rel)return;relsXml=relsXml.replace(rel,'');
  const tg=(rel.match(/Target="([^"]+)"/)||[])[1];if(tg&&!/TargetMode="External"/.test(rel))zip.remove('word/'+tg.replace(/^\/?word\//,''));
 });
 return {xml,relsXml,retirees:n};
}

function ajouterPhotos(xml,relsXml,ctXml,zip,photos){
 if(!photos||!photos.length)return {xml,relsXml,ctXml};
 const LARG=5753735,HMAX=6480000;let corps='<w:p/><w:p/><w:p/>';
 photos.forEach((ph,k)=>{
  const id=`rIdAppsacPhoto${k+1}`,nom=`media/appsac-photo${k+1}.jpeg`;
  zip.file('word/'+nom,ph.data);
  relsXml=relsXml.replace('</Relationships>',`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${nom}"/></Relationships>`);
  let cx=LARG,cy=Math.round(LARG*(ph.h||3)/(ph.w||4));if(cy>HMAX){cx=Math.round(cx*HMAX/cy);cy=HMAX}
  corps+=`<w:p><w:pPr><w:jc w:val="both"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${9001+k}" name="Photo ${k+1}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${9001+k}" name="photo${k+1}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p><w:p/>`;
 });
 if(!/Extension="jpeg"/i.test(ctXml))ctXml=ctXml.replace('</Types>','<Default Extension="jpeg" ContentType="image/jpeg"/></Types>');
 // les photos suivent la signature, comme dans les PV validés (avant un éventuel courrier joint au modèle)
 const z=zoneSignature(xml);let at=z?z.fin:xml.lastIndexOf('<w:sectPr');if(at<0)at=xml.lastIndexOf('</w:body>');
 return {xml:xml.slice(0,at)+corps+xml.slice(at),relsXml,ctXml};
}

/* Lecture et contrôle d'un modèle chargé par l'agent. */
async function analyser(buf){
 const JSZip=JSZipRef();let zip;try{zip=await JSZip.loadAsync(buf)}catch(e){throw new Error('Ce fichier n\'est pas un document Word (.docx ou .docm)')}
 const f=zip.file('word/document.xml');if(!f)throw new Error('Ce fichier n\'est pas un document Word (.docx ou .docm)');
 const xml=await f.async('string');const champs=champsDuModele(xml);
 if(!champs.length)throw new Error('Aucun champ de fusion («Nom», «Plaque»…) : ce fichier semble être un PV déjà rempli, pas un modèle');
 const ps=paragraphes(xml);
 return {champs,macro:!!zip.file('word/vbaProject.bin'),constatation:ps.some(p=>/^INFORMATIONS\s*[-–]\s*CONSTATATIONS/i.test(p.t))};
}

/* Remplit le modèle. val = {Champ: valeur, __dateCloture}, constatation = texte complet, photos = [{data:Uint8Array, w, h}] */
async function remplir(buf,val,constatation,photos){
 const JSZip=JSZipRef();const zip=await JSZip.loadAsync(buf);const manquants=new Set();
 let xml=await zip.file('word/document.xml').async('string');
 let rels=await zip.file('word/_rels/document.xml.rels').async('string');
 let ct=await zip.file('[Content_Types].xml').async('string');
 // .docm → .docx sans macros
 ct=ct.replace('application/vnd.ms-word.document.macroEnabled.main+xml',MAIN_DOCX)
  .replace(/<Override\b[^>]*PartName="\/word\/vba[^"]*"[^>]*\/>/g,'').replace(/<Default\b[^>]*Extension="bin"[^>]*vbaProject[^>]*\/>/g,'');
 rels=rels.replace(/<Relationship\b[^>]*Type="[^"]*\/vbaProject"[^>]*\/>/g,'');
 ['word/vbaProject.bin','word/vbaData.xml','word/_rels/vbaProject.bin.rels'].forEach(n=>zip.remove(n));
 // liaison de publipostage retirée
 const st=zip.file('word/settings.xml');
 if(st){zip.file('word/settings.xml',(await st.async('string')).replace(/<w:mailMerge>[\s\S]*?<\/w:mailMerge>/,''));}
 const sr=zip.file('word/_rels/settings.xml.rels');
 if(sr){const s=(await sr.async('string')).replace(/<Relationship\b[^>]*Type="[^"]*\/(mailMergeSource|recipientData|attachedTemplate)"[^>]*\/>/g,'');
  if(/<Relationship\b/.test(s))zip.file('word/_rels/settings.xml.rels',s);else zip.remove('word/_rels/settings.xml.rels');}
 zip.remove('word/recipientData.xml');ct=ct.replace(/<Override\b[^>]*PartName="\/word\/recipientData.xml"[^>]*\/>/,'');
 // contenu
 xml=remplacerChamps(xml,val,manquants);
 xml=remplacerDateEcrite(xml,val.__dateCloture||'');
 xml=remplacerConstatation(xml,constatation);
 const sig=retirerSignature(xml,rels,zip);xml=sig.xml;rels=sig.relsXml;
 const ph=ajouterPhotos(xml,rels,ct,zip,photos);xml=ph.xml;rels=ph.relsXml;ct=ph.ctXml;
 zip.file('word/document.xml',xml);zip.file('word/_rels/document.xml.rels',rels);zip.file('[Content_Types].xml',ct);
 const out=await zip.generateAsync({type:(typeof document!=='undefined')?'blob':'nodebuffer',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
 return {fichier:out,manquants:[...manquants],signaturesRetirees:sig.retirees};
}

/* Stockage des modèles et des photos sur l'appareil (IndexedDB), par compte. */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('appsac-redaction-test',1);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('modeles'))db.createObjectStore('modeles');if(!db.objectStoreNames.contains('photos'))db.createObjectStore('photos')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function op(store,mode,fn){return idb().then(db=>new Promise((res,rej)=>{const t=db.transaction(store,mode);const req=fn(t.objectStore(store));t.oncomplete=()=>res(req&&'result' in req?req.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)}))}
const Stock={
 poser:(store,cle,v)=>op(store,'readwrite',s=>s.put(v,cle)),
 lire:(store,cle)=>op(store,'readonly',s=>s.get(cle)),
 oter:(store,cle)=>op(store,'readwrite',s=>s.delete(cle)),
 async liste(store,prefixe){const [k,v]=await Promise.all([op(store,'readonly',s=>s.getAllKeys()),op(store,'readonly',s=>s.getAll())]);return k.map((c,i)=>[c,v[i]]).filter(([c])=>String(c).startsWith(prefixe))}
};

const api={nomNormalise,champsDuModele,nettoyerParagraphe,analyser,remplir,Stock,_test:{remplacerChamps,remplacerConstatation,retirerSignature,paragraphes}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacWord=api;
})(typeof window!=='undefined'?window:globalThis);
