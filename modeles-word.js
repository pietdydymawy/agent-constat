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
/* Titres de bloc : stationnement « INFORMATIONS - CONSTATATIONS » ; RGP « CONSTATATIONS/INFORMATIONS » puis « RENSEIGNEMENTS ». */
const RE_T_CONSTAT=/^(INFORMATIONS\s*[-–]\s*CONSTATATIONS|CONSTATATIONS\s*\/?\s*[-–]?\s*INFORMATIONS|CONSTATATIONS)\b/i;
const RE_T_RENS=/^RENSEIGNEMENTS\b/i, RE_T_FIN=/^ANNEXE/i;
function bloc(ps,reTitre){
 const k=ps.findIndex(p=>reTitre.test(p.t));if(k<0)return null;
 const cibles=[];for(let j=k+1;j<ps.length;j++){if(RE_T_FIN.test(ps[j].t)||RE_T_RENS.test(ps[j].t)||RE_T_CONSTAT.test(ps[j].t))break;if(ps[j].t)cibles.push(ps[j])}
 return cibles;
}
/* Remplace le texte d'un bloc (premier paragraphe non vide après le titre, en gardant sa mise en forme ;
 * les paragraphes suivants du bloc sont retirés). Retour à la ligne du texte saisi = saut de ligne Word. */
function remplacerBloc(xml,reTitre,txt,nomTitre,val){
 txt=String(txt||'').replace(/«([^«»\s]+)»/g,(m,c)=>val&&Object.prototype.hasOwnProperty.call(val,c)?String(val[c]):m);
 const cibles=bloc(paragraphes(xml),reTitre);
 if(!cibles)throw new Error(`Titre « ${nomTitre} » introuvable dans le modèle`);
 if(!cibles.length)throw new Error(`Paragraphe sous « ${nomTitre} » introuvable dans le modèle`);
 const p=cibles[0].s;
 const tete=p.match(/^<w:p\b[^>]*>(<w:pPr>[\s\S]*?<\/w:pPr>)?/)[0];
 const r1=p.match(/<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)?(?:(?!<\/w:r>)[\s\S])*?<w:t[\s>]/);const rpr=(r1&&r1[1])||'';
 const lignes=String(txt||'').split(/\r?\n/);
 const nouveau=`${tete}${lignes.map((l,i)=>`<w:r>${rpr}${i?'<w:br/>':''}<w:t xml:space="preserve">${xmlEsc(l)}</w:t></w:r>`).join('')}</w:p>`;
 let out=xml;for(let j=cibles.length-1;j>=1;j--){const c=cibles[j];out=out.slice(0,c.i)+out.slice(c.i+c.s.length)}
 return out.slice(0,cibles[0].i)+nouveau+out.slice(cibles[0].i+p.length);
}
function remplacerConstatation(xml,txt,val){return remplacerBloc(xml,RE_T_CONSTAT,txt,'INFORMATIONS - CONSTATATIONS',val)}

/* Ce que l'appli peut lire d'un modèle : matière, ligne d'infraction, qualité de la personne, textes types.
 * Les textes types sont proposés à l'agent, qui les relit et les adapte (jamais insérés sans sa confirmation). */
const texteChamps=p=>texte(p.replace(new RegExp(RE_FIELD.source,'g'),f=>{const ins=decode((f.match(/<w:instrText[^>]*>[^<]*<\/w:instrText>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(''));const mf=ins.match(/^\s*MERGEFIELD\s+"?([^\s"\\]+)/);return mf?`<w:t>«${xmlEsc(mf[1])}»</w:t>`:f})).trim();
const RE_LIB_PLAQUE=/Immatriculation du v[ée]hicule\s*:$/i;
/* Libellé « Immatriculation du véhicule : » laissé vide par le modèle (pas de champ de fusion) : la plaque est
 * ajoutée juste après, dans la même mise en forme (constaté le 15/12 sur le modèle Zone herbeuse). */
function remplirLibellePlaque(xml,plaque){
 if(!plaque)return xml;
 return xml.replace(RE_PARA,p=>{
  if(!RE_LIB_PLAQUE.test(texte(p).trim()))return p;
  return p.replace(/<w:r\b[^>]*>((?:(?!<\/w:r>)[\s\S])*?)Immatriculation du v[ée]hicule\s*:\s*<\/w:t><\/w:r>/i,(m,deb)=>{
   const rpr=(deb.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)||[''])[0];
   return m+`<w:r>${rpr}<w:t xml:space="preserve">${xmlEsc(plaque)}</w:t></w:r>`;
  });
 });
}
function infosDuXml(xml){
 const ps=paragraphes(xml);const tout=ps.map(p=>p.t).join('\n');
 const mat=/CODE DE LA ROUTE/i.test(tout)?'statio':/D[ÉE]LINQUANCE ENVIRONNEMENTALE|ENVIRONNEMENT/i.test(tout)?'env':/REGLEMENT G[ÉE]N[ÉE]RAL DE POLICE/i.test(tout)?'rgp':'';
 const k=ps.findIndex(p=>/^Nous,/.test(p.t));
 const article=(ps.slice(k<0?0:k+1).find(p=>/^(une|des)\s+infractions?\b/i.test(p.t))||{}).t||'';
 const personne=((ps.find(p=>/^(PERSONNE[^:]*|SUSPECT[^:]*|CONTREVENANT[^:]*|SOCI[ÉE]T[ÉE][^:]*|ENTREPRISE[^:]*)\s*:/.test(p.t))||{}).t||'').split(':')[0].trim();
 const texteDe=re=>{const c=bloc(ps,re);return c?c.map(p=>texteChamps(p.s)).join('\n'):null};
 const champs=champsDuModele(xml);
 // ligne « Immatriculation du véhicule : » sans champ dans certains modèles (ex. Zone herbeuse, personne physique) : remplie avec la plaque saisie
 if(!champs.includes('Plaque_DIV')&&ps.some(p=>RE_LIB_PLAQUE.test(p.t)))champs.push('Plaque_DIV');
 return {v:3,mat,article,personne,constat:texteDe(RE_T_CONSTAT),renseignements:texteDe(RE_T_RENS),champs};
}
async function infosModele(buf){
 const JSZip=JSZipRef();const zip=await JSZip.loadAsync(buf);return infosDuXml(await zip.file('word/document.xml').async('string'));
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
/* Photos d'un ancien dossier restées dans le modèle (bloc constatations / annexes, avant « Dont acte ») :
 * données personnelles d'un autre dossier, toujours retirées (constaté sur des modèles RGP, 12/12). */
function retirerAnciennesAnnexes(xml){
 const ps=paragraphes(xml);const k=ps.findIndex(p=>RE_T_CONSTAT.test(p.t));const z=zoneSignature(xml);
 if(k<0||!z||ps[k].i>=z.debut)return {xml,n:0};
 let n=0;const ote=()=>{n++;return ''};
 let zone=xml.slice(ps[k].i,z.debut);
 zone=zone.replace(/<mc:AlternateContent>[\s\S]*?<\/mc:AlternateContent>/g,s=>/<w:drawing|<w:pict|<v:imagedata/.test(s)?ote():s);
 zone=zone.replace(/<w:drawing>[\s\S]*?<\/w:drawing>/g,ote).replace(/<w:pict\b[\s\S]*?<\/w:pict>/g,ote);
 return {xml:xml.slice(0,ps[k].i)+zone+xml.slice(z.debut),n};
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

function imageInline(id,cx,cy,k,nom){
 return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${9001+k}" name="${nom} ${k}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${9001+k}" name="${nom}${k}"/><pic:cNvPicPr><a:picLocks noChangeAspect="1"/></pic:cNvPicPr></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
const ext=ph=>/png/i.test(ph.type||'')?'png':'jpeg';
function poserImage(zip,rels,ct,id,nom,ph){
 const e=ext(ph);zip.file(`word/media/${nom}.${e}`,ph.data,{createFolders:false});
 rels=rels.replace('</Relationships>',`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${nom}.${e}"/></Relationships>`);
 if(!new RegExp(`Extension="${e}"`,'i').test(ct))ct=ct.replace('</Types>',`<Default Extension="${e}" ContentType="image/${e}"/></Types>`);
 return {rels,ct};
}
const ajuste=(w,h,bw,bh)=>{const k=Math.min(bw/(w||4),bh/(h||3));return [Math.round((w||4)*k),Math.round((h||3)*k)]};
// image recadrée (zoom de plaque) : jamais agrandie sous dpiMin, pour ne pas la rendre floue
const borne=(ph,bw,bh)=>ph.dpiMin&&ph.w?[Math.min(bw,Math.round(ph.w/ph.dpiMin*914400)),Math.min(bh,Math.round(ph.h/ph.dpiMin*914400))]:[bw,bh];

/* Zoom de la plaque (Martin, 12/12, facultatif) : recadrage choisi par l'agent, posé à droite de la photo principale,
 * comme dans le PV MN-27-26 validé. Renvoie les deux images d'une même ligne. */
function principaleEtZoom(zip,r,p0,zoom,LARG,hMax,ECART){
 r=poserImage(zip,r.rels,r.ct,'rIdAppsacPhoto1','appsac-photo1',p0);
 if(!zoom){const [cx,cy]=ajuste(p0.w,p0.h,LARG,hMax);return {r,runs:imageInline('rIdAppsacPhoto1',cx,cy,1,'Photo'),cy}}
 r=poserImage(zip,r.rels,r.ct,'rIdAppsacZoom','appsac-zoom-plaque',zoom);
 const ZW=Math.min(2314575,Math.floor(LARG*0.4));
 const [cx0,cy0]=ajuste(p0.w,p0.h,LARG-ZW-ECART,hMax);
 const [bw,bh]=borne(zoom,ZW,Math.min(hMax,cy0||hMax));const [zx,zy]=ajuste(zoom.w,zoom.h,bw,bh);
 const z=imageInline('rIdAppsacZoom',zx,zy,90,'Zoom plaque'); // aligné sur le bas de la photo (une élévation chevauche la ligne suivante)
 return {r,runs:imageInline('rIdAppsacPhoto1',cx0,cy0,1,'Photo')+`<w:r><w:t xml:space="preserve">  </w:t></w:r>`+z,cy:cy0};
}

/* Paragraphes vides laissés en fin de zone de signature (ancienne signature retirée) : ils feraient
 * déborder la première page. Les photos commencent de toute façon sur une nouvelle page. */
function viderFinZone(xml){
 const z=zoneSignature(xml);if(!z)return xml;
 const ps=paragraphes(xml).filter(p=>p.i>=z.debut&&p.i<z.fin);
 let k=ps.length-1;const ote=[];
 while(k>=0&&!ps[k].t&&!/<w:drawing|<w:pict|<w:sectPr|<w:br\b/.test(ps[k].s)){ote.push(ps[k]);k--}
 ote.forEach(p=>{xml=xml.slice(0,p.i)+xml.slice(p.i+p.s.length)});
 return xml;
}

/* Signature de l'agent : seulement si l'agent l'a demandée pour CE constat (opts.signature fourni par l'appli).
 * Placée sous la ligne de signature, à la taille des PV validés (≈ 1,8 cm de haut). */
function ajouterSignature(xml,rels,ct,zip,sig){
 if(!sig)return {xml,rels,ct,ok:false};
 const z=zoneSignature(xml);if(!z)return {xml,rels,ct,ok:false};
 const ps=paragraphes(xml).filter(p=>p.i>z.debut&&p.i<z.fin&&p.t);
 const dont=paragraphes(xml).find(p=>p.i===z.debut);
 const ligne=ps.find(p=>/Agent constatateur/i.test(p.t))||ps[0]||dont;if(!ligne)return {xml,rels,ct,ok:false};
 const r=poserImage(zip,rels,ct,'rIdAppsacSignature','appsac-signature',sig);
 const [cx,cy]=ajuste(sig.w,sig.h,2400000,660323);
 const par=`<w:p><w:pPr><w:jc w:val="both"/></w:pPr>${imageInline('rIdAppsacSignature',cx,cy,0,'Signature')}</w:p>`;
 const at=ligne.i+ligne.s.length;
 return {xml:xml.slice(0,at)+par+xml.slice(at),rels:r.rels,ct:r.ct,ok:true};
}

/* Photos : seconde page (recto verso = une feuille). Photo principale (plaque arrière) en grand,
 * les autres en dessous, deux par ligne, dimensionnées pour que tout tienne sur cette page. */
function ajouterPhotos(xml,relsXml,ctXml,zip,photos,opts){
 if(!photos||!photos.length)return {xml,relsXml,ctXml};
 if(opts&&opts.aLaSuite)return photosALaSuite(xml,relsXml,ctXml,zip,photos,opts.hauteur||3960000,opts.zoom);
 const LARG=5753735,HAUT=8892540-200000,ECART=180000,DEMI=Math.floor((LARG-ECART)/2);
 const autres=photos.slice(1),lignes=Math.ceil(autres.length/2);
 const dispo=HAUT-ECART*(lignes+1)-lignes*120000;
 const p0=photos[0];
 const pp=principaleEtZoom(zip,{rels:relsXml,ct:ctXml},p0,opts&&opts.zoom,LARG,lignes?Math.round(dispo*(lignes>1?0.5:0.6)):dispo,ECART);
 let r=pp.r;const resteH=lignes?Math.floor((dispo-pp.cy)/lignes):0;
 let corps=`<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="120"/><w:jc w:val="center"/></w:pPr>${pp.runs}</w:p>`;
 for(let l=0;l<lignes;l++){
  let ligne='';
  autres.slice(l*2,l*2+2).forEach((ph,j)=>{
   const k=2+l*2+j,id=`rIdAppsacPhoto${k}`;r=poserImage(zip,r.rels,r.ct,id,`appsac-photo${k}`,ph);
   const [bw,bh]=borne(ph,DEMI,resteH);const [cx,cy]=ajuste(ph.w,ph.h,bw,bh);
   if(j===1)ligne+=`<w:r><w:t xml:space="preserve">  </w:t></w:r>`;
   ligne+=imageInline(id,cx,cy,k,'Photo');
  });
  corps+=`<w:p><w:pPr><w:spacing w:before="0" w:after="120"/><w:jc w:val="center"/></w:pPr>${ligne}</w:p>`;
 }
 // les photos suivent la signature, comme dans les PV validés (avant un éventuel courrier joint au modèle)
 const z=zoneSignature(xml);let at=z?z.fin:xml.lastIndexOf('<w:sectPr');if(at<0)at=xml.lastIndexOf('</w:body>');
 return {xml:xml.slice(0,at)+corps+xml.slice(at),relsXml:r.rels,ctXml:r.ct};
}

/* Une seule feuille pour le PV (demande de Martin, 12/12) : tout ce qui suit la zone de signature est retiré du PV
 * (sauts de page, paragraphes vides, ancienne signature placée après le saut de page). S'il y a du texte après
 * (courrier joint au modèle, ex. PMR invalide), il est rendu à part, comme un document séparé, intact. */
function separerCourrier(xml){
 const z=zoneSignature(xml);const fc=xml.lastIndexOf('<w:sectPr');if(!z||fc<z.fin)return {pv:xml,courrier:null};
 const reste=xml.slice(z.fin,fc),pv=xml.slice(0,z.fin)+xml.slice(fc);
 const ps=paragraphes(reste);if(!ps.some(p=>p.t))return {pv,courrier:null};
 // début du courrier : premier paragraphe avec du texte ou une image (logo), sans les sauts de page qui le précèdent
 // (paragraphes de premier niveau seulement : le logo du courrier peut être dans un tableau)
 let corps=reste;
 for(;;){const m=corps.match(/^\s*<w:p[\s>]/);if(!m)break;
  let n=0,i=0;const re=/<w:p[\s>]|<\/w:p>/g;let t;while((t=re.exec(corps))){n+=t[0]==='</w:p>'?-1:1;if(!n){i=re.lastIndex;break}}
  const par=corps.slice(0,i);if(!i||texte(par).trim()||/<w:drawing|<w:pict/.test(par))break;corps=corps.slice(i);}
 corps=corps.replace(/^(\s*<w:p[\s>](?:(?!<\/w:p>)[\s\S])*?)<w:br\b[^>]*w:type="page"[^>]*\/>/,'$1');
 const deb=xml.indexOf('>',xml.indexOf('<w:body'))+1;
 return {pv,courrier:xml.slice(0,deb)+corps+xml.slice(fc)};
}
/* Images qui ne sont plus affichées (ancienne signature hors zone, en-tête du courrier…) : retirées du fichier. */
async function nettoyerImages(zip,xml,rels){
 const autres=[];for(const n of Object.keys(zip.files))if(/\.rels$/.test(n)&&n!=='word/_rels/document.xml.rels')autres.push(await zip.file(n).async('string'));
 (rels.match(/<Relationship\b[^>]*\/>/g)||[]).forEach(rel=>{
  if(!/\/relationships\/image"/.test(rel)||/TargetMode="External"/.test(rel))return;
  const id=(rel.match(/Id="([^"]+)"/)||[])[1];if(!id||xml.indexOf(`"${id}"`)>=0)return;
  rels=rels.replace(rel,'');const tg=(rel.match(/Target="([^"]+)"/)||[])[1];if(!tg)return;
  const f=tg.replace(/^\/?word\//,'');if(rels.indexOf(`Target="${tg}"`)<0&&!autres.some(a=>a.indexOf(f.replace(/^media\//,''))>=0))zip.remove('word/'+f);
 });
 return rels;
}

/* RGP / Environnement (Martin, 12/12 : « deux pages si possible ») : photos juste sous la signature, sans saut de
 * page, dans un bloc de hauteur limitée (11 cm, ou 7 cm en « photos compactes ») : photo principale en grand, les autres sur une ligne.
 * Mesuré sur les modèles RGP : la signature finit vers le premier tiers de la page 2, il reste ~17 cm. Si un long
 * texte ne laisse pas la place, Word passe le bloc à la page suivante (limite de 4 pages fixée par Martin). */
function photosALaSuite(xml,relsXml,ctXml,zip,photos,HAUT,zoom){
 const LARG=5753735,ECART=120000,p0=photos[0],autres=photos.slice(1,5);
 // Martin, 15/12 : photo principale seule sur sa ligne, les autres et le zoom de plaque sur la ligne suivante.
 // Photo seule : le zoom reste à côté d'elle.
 const hLigne=autres.length?Math.floor((HAUT-ECART)*0.45):0;
 const pp=principaleEtZoom(zip,{rels:relsXml,ct:ctXml},p0,autres.length?null:zoom,LARG,autres.length?HAUT-hLigne-ECART:HAUT,ECART);
 let r=pp.r;
 const pPr=(apres,suite)=>`<w:pPr>${suite?'<w:keepNext/>':''}<w:spacing w:before="0" w:after="${apres}" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>`;
 let corps=`<w:p>${pPr(60,!!autres.length)}${pp.runs}</w:p>`;
 if(autres.length){
  const n=autres.length+(zoom?1:0),ZW=zoom?Math.min(2314575,Math.floor(LARG*0.3)):0;
  const lw=Math.floor((LARG-ZW-ECART*(n-1))/Math.max(1,autres.length));let ligne='';
  autres.forEach((ph,j)=>{const k=2+j,id=`rIdAppsacPhoto${k}`;r=poserImage(zip,r.rels,r.ct,id,`appsac-photo${k}`,ph);
   const [cx,cy]=ajuste(ph.w,ph.h,lw,hLigne);if(j)ligne+=`<w:r><w:t xml:space="preserve"> </w:t></w:r>`;ligne+=imageInline(id,cx,cy,k,'Photo')});
  if(zoom){r=poserImage(zip,r.rels,r.ct,'rIdAppsacZoom','appsac-zoom-plaque',zoom);
   const [bw,bh]=borne(zoom,ZW,hLigne);const [zx,zy]=ajuste(zoom.w,zoom.h,bw,bh);
   ligne+=`<w:r><w:t xml:space="preserve"> </w:t></w:r>`+imageInline('rIdAppsacZoom',zx,zy,90,'Zoom plaque');}
  corps+=`<w:p>${pPr(120,false)}${ligne}</w:p>`;
 }
 // Martin, 15/12 : les photos se placent sous « Annexe(s) : », avant « Dont acte » ; les paragraphes vides entre les deux sont retirés.
 const z=zoneSignature(xml),ps=paragraphes(xml);
 const a=z?ps.findIndex(p=>p.i<z.debut&&/^Annexes?(\s*\(s\))?\s*:?$/i.test(p.t)):-1;
 if(a>=0){
  const deb=ps[a].i+ps[a].s.length;let entre=xml.slice(deb,z.debut);
  if(paragraphes(entre).every(p=>!p.t&&!/<w:drawing|<w:pict|<w:sectPr|<w:br\b[^>]*type="page"/.test(p.s))&&!/<w:tbl\b/.test(entre))entre='';
  return {xml:xml.slice(0,deb)+corps+entre+xml.slice(z.debut),relsXml:r.rels,ctXml:r.ct};
 }
 let at=z?z.fin:xml.lastIndexOf('<w:sectPr');if(at<0)at=xml.lastIndexOf('</w:body>');
 return {xml:xml.slice(0,at)+corps+xml.slice(at),relsXml:r.rels,ctXml:r.ct};
}

/* Lecture et contrôle d'un modèle chargé par l'agent. */
async function analyser(buf){
 const JSZip=JSZipRef();let zip;try{zip=await JSZip.loadAsync(buf)}catch(e){throw new Error('Ce fichier n\'est pas un document Word (.docx ou .docm)')}
 const f=zip.file('word/document.xml');if(!f)throw new Error('Ce fichier n\'est pas un document Word (.docx ou .docm)');
 const xml=await f.async('string');const champs=champsDuModele(xml);
 if(!champs.length)throw new Error('Aucun champ de fusion («Nom», «Plaque»…) : ce fichier semble être un PV déjà rempli, pas un modèle');
 const ps=paragraphes(xml);
 return {champs,macro:!!zip.file('word/vbaProject.bin'),constatation:ps.some(p=>RE_T_CONSTAT.test(p.t))};
}

/* Remplit le modèle. val = {Champ: valeur, __dateCloture}, constatation = texte complet,
 * photos = [{data, w, h, type}] (la première = plaque arrière), signature = {data, w, h, type} ou null (choix explicite de l'agent). */
async function remplir(buf,val,constatation,photos,signature,opts){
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
 if(st){zip.file('word/settings.xml',(await st.async('string')).replace(/<w:mailMerge>[\s\S]*?<\/w:mailMerge>/,''),{createFolders:false});}
 const sr=zip.file('word/_rels/settings.xml.rels');
 if(sr){const s=(await sr.async('string')).replace(/<Relationship\b[^>]*Type="[^"]*\/(mailMergeSource|recipientData|attachedTemplate)"[^>]*\/>/g,'');
  if(/<Relationship\b/.test(s))zip.file('word/_rels/settings.xml.rels',s,{createFolders:false});else zip.remove('word/_rels/settings.xml.rels');}
 zip.remove('word/recipientData.xml');ct=ct.replace(/<Override\b[^>]*PartName="\/word\/recipientData.xml"[^>]*\/>/,'');
 // contenu
 xml=remplacerChamps(xml,val,manquants);
 xml=remplirLibellePlaque(xml,val.Plaque_DIV);
 xml=remplacerDateEcrite(xml,val.__dateCloture||'');
 xml=remplacerConstatation(xml,constatation,val);
 if(val.__renseignements!=null&&bloc(paragraphes(xml),RE_T_RENS))xml=remplacerBloc(xml,RE_T_RENS,val.__renseignements,'RENSEIGNEMENTS',val);
 const anc=retirerAnciennesAnnexes(xml);xml=anc.xml;
 const sig=retirerSignature(xml,rels,zip);xml=sig.xml;rels=sig.relsXml;
 const sep=separerCourrier(xml);let courrier=null;
 if(sep.courrier){ // courrier joint : document séparé, tiré d'une copie du modèle déjà rempli
  zip.file('word/_rels/document.xml.rels',rels,{createFolders:false});zip.file('[Content_Types].xml',ct,{createFolders:false});
  const zc=await JSZip.loadAsync(await zip.generateAsync({type:'uint8array'}));
  const rc=await nettoyerImages(zc,sep.courrier,rels);
  zc.file('word/document.xml',sep.courrier,{createFolders:false});zc.file('word/_rels/document.xml.rels',rc,{createFolders:false});
  courrier=await zc.generateAsync({type:(typeof document!=='undefined')?'blob':'nodebuffer',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
 }
 xml=viderFinZone(sep.pv);
 const sg=ajouterSignature(xml,rels,ct,zip,signature);xml=sg.xml;rels=sg.rels;ct=sg.ct;
 const ph=ajouterPhotos(xml,rels,ct,zip,photos,opts&&opts.photos);xml=ph.xml;rels=ph.relsXml;ct=ph.ctXml;
 rels=await nettoyerImages(zip,xml,rels);
 zip.file('word/document.xml',xml,{createFolders:false});zip.file('word/_rels/document.xml.rels',rels,{createFolders:false});zip.file('[Content_Types].xml',ct,{createFolders:false});
 const out=await zip.generateAsync({type:(typeof document!=='undefined')?'blob':'nodebuffer',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
 return {fichier:out,courrier,anciennesPhotosRetirees:anc.n,manquants:[...manquants],signaturesRetirees:sig.retirees,signee:sg.ok};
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

const api={nomNormalise,infosModele,champsDuModele,nettoyerParagraphe,analyser,remplir,Stock,_test:{separerCourrier,remplacerChamps,remplacerConstatation,retirerSignature,paragraphes}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacWord=api;
})(typeof window!=='undefined'?window:globalThis);
