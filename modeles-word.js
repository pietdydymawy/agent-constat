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

/* Mois et année collés (« 28 décembre2026 ») : champs « Mois » et « Année1 » sans espace entre eux dans certains modèles (J17).
 * Un espace est ajouté quand un mois est suivi directement d'un chiffre ; les modèles qui ont déjà l'espace ne sont pas touchés. */
const MOIS_RE='janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre';
function espaceMoisAnnee(xml){
 const entre=new RegExp(`(<w:t(?:\\s[^>]*)?>)([^<]*?(?<![A-Za-zÀ-ÿ])(?:${MOIS_RE}))(<\\/w:t>(?:(?!<w:t[\\s>]|<\\/w:p>)[\\s\\S])*?<w:t(?:\\s[^>]*)?>)(\\d)`,'gi');
 let out=xml.replace(entre,(m,a,b,c,d)=>`<w:t xml:space="preserve">${b} ${c}${d}`);
 const colle=new RegExp(`(?<![A-Za-zÀ-ÿ])(${MOIS_RE})(?=\\d{4}\\b)`,'gi');
 return out.replace(/(<w:t(?:\s[^>]*)?>)([^<]*)(<\/w:t>)/g,(m,a,t,c)=>{const t2=t.replace(colle,'$1 ');return t2===t?m:`<w:t xml:space="preserve">${t2}${c}`});
}
/* « CONSTATATIONS/INFORMATIONS » remonte sous l'article (demande de Piet, 28/12) : les sauts de page et paragraphes vides placés
 * avant ce titre dans le modèle sont retirés, pour ne pas laisser un grand vide en bas de la première page. */
function remonterConstatations(xml){
 const ps=paragraphes(xml);const k=ps.findIndex(p=>RE_T_CONSTAT.test(p.t));if(k<0)return xml;
 const h=ps[k];let j=k-1;while(j>=0&&!ps[j].t)j--;
 const debut=j>=0?ps[j].i+ps[j].s.length:0;
 const brRe=/<w:br\b[^>]*w:type="page"[^>]*\/>/g,pbRe=/<w:pageBreakBefore\b[^>]*\/>/g;
 let seg=xml.slice(debut,h.i).replace(brRe,'').replace(pbRe,'');
 if(!/<w:tbl\b|<w:tc\b|<\/w:tc>/.test(seg)){
  const vides=[];RE_PARA.lastIndex=0;let m;while((m=RE_PARA.exec(seg)))if(!texte(m[0]).trim()&&!/<w:drawing|<w:pict|<w:sectPr|<w:fldChar/.test(m[0]))vides.push({i:m.index,s:m[0]});
  for(let n=vides.length-2;n>=0;n--)seg=seg.slice(0,vides[n].i)+seg.slice(vides[n].i+vides[n].s.length);
 }
 const hp=h.s.replace(brRe,'').replace(pbRe,'');
 return xml.slice(0,debut)+seg+hp+xml.slice(h.i+h.s.length);
}
function paragraphes(xml){const out=[];let m;RE_PARA.lastIndex=0;while((m=RE_PARA.exec(xml)))out.push({i:m.index,s:m[0],t:texte(m[0]).trim()});return out}

/* Remplace le texte de constatation du modèle (premier paragraphe non vide après le titre) en gardant sa mise en forme. */
/* Titres de bloc : stationnement « INFORMATIONS - CONSTATATIONS » ; RGP « CONSTATATIONS/INFORMATIONS » puis « RENSEIGNEMENTS ». */
const RE_T_CONSTAT=/^(INFORMATIONS\s*[-–]\s*CONSTATATIONS|CONSTATATIONS\s*\/?\s*[-–]?\s*INFORMATIONS|CONSTATATIONS)\b/i;
const RE_T_RENS=/^RENSEIGNEMENTS\b/i, RE_T_FIN=/^ANNEXE/i, RE_T_MES=/^MESURES\s+PRISES\b/i; // « Mesures prises » est une rubrique à part (modèles environnement) : jamais comprise dans les constatations
function bloc(ps,reTitre){
 const k=ps.findIndex(p=>reTitre.test(p.t));if(k<0)return null;
  const cibles=[];cibles.titre=ps[k];for(let j=k+1;j<ps.length;j++){if(RE_T_FIN.test(ps[j].t)||RE_T_RENS.test(ps[j].t)||RE_T_MES.test(ps[j].t)||RE_T_CONSTAT.test(ps[j].t))break;if(ps[j].t)cibles.push(ps[j])}
 return cibles;
}
/* Remplace le texte d'un bloc (premier paragraphe non vide après le titre, en gardant sa mise en forme ;
 * les paragraphes suivants du bloc sont retirés). Retour à la ligne du texte saisi = saut de ligne Word. */
function remplacerBloc(xml,reTitre,txt,nomTitre,val){
 txt=String(txt||'').replace(/«([^«»\s]+)»/g,(m,c)=>val&&Object.prototype.hasOwnProperty.call(val,c)?String(val[c]):m);
 const cibles=bloc(paragraphes(xml),reTitre);
 if(!cibles)throw new Error(`Titre « ${nomTitre} » introuvable dans le modèle`);
 if(!cibles.length){
  /* Titre présent mais aucun paragraphe dessous (ex. « RENSEIGNEMENTS » laissé vide par le modèle) : rien à écrire = on laisse tel quel ;
   * sinon le texte est ajouté sous le titre (après le tableau si le titre est dans un cadre). */
  if(!String(txt||'').trim()||nomTitre!=='RENSEIGNEMENTS'){if(!String(txt||'').trim())return xml;throw new Error(`Paragraphe sous « ${nomTitre} » introuvable dans le modèle`)}
  const t=cibles.titre;let pos=t.i+t.s.length;
  if(/^\s*<\/w:tc>/.test(xml.slice(pos))){const e=xml.indexOf('</w:tbl>',pos);if(e>=0)pos=e+8}
  const nv=String(txt).split(/\r?\n/).map((l,i)=>`<w:r>${i?'<w:br/>':''}<w:t xml:space="preserve">${xmlEsc(l)}</w:t></w:r>`).join('');
  return xml.slice(0,pos)+`<w:p>${nv}</w:p>`+xml.slice(pos);
 }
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
 const article=((ps.slice(k<0?0:k+1).find(p=>/^(une|des)\s+infractions?\b/i.test(p.t))||{}).t)||(()=>{const f=ps.map(p=>/Infractions?\s+à\s+l[’']article[^]*/i.exec(p.t)).find(Boolean);return f?f[0].split(/\s[–-]\s/)[0].trim():''})(); // repli : cadre FAIT(S) des modèles environnement
 const personne=((ps.find(p=>/^(PERSONNE[^:]*|SUSPECT[^:]*|CONTREVENANT[^:]*|SOCI[ÉE]T[ÉE][^:]*|ENTREPRISE[^:]*)\s*:/.test(p.t))||{}).t||'').split(':')[0].trim();
 const texteDe=re=>{const c=bloc(ps,re);return c?c.map(p=>texteChamps(p.s)).join('\n'):null};
 const champs=champsDuModele(xml);
 // ligne « Immatriculation du véhicule : » sans champ dans certains modèles (ex. Zone herbeuse, personne physique) : remplie avec la plaque saisie
 if(!champs.includes('Plaque_DIV')&&ps.some(p=>RE_LIB_PLAQUE.test(p.t)))champs.push('Plaque_DIV');
 return {v:5,mat,article,personne,constat:texteDe(RE_T_CONSTAT),renseignements:texteDe(RE_T_RENS),champs};
}
async function infosModele(buf){
 const JSZip=JSZipRef();const zip=await JSZip.loadAsync(buf);return infosDuXml(await zip.file('word/document.xml').async('string'));
}

/* Date de clôture écrite en dur dans certains modèles. */
function remplacerDateEcrite(xml,date){
 return xml.replace(RE_PARA,p=>/Dont acte clos/.test(texte(p))?p.replace(/(<w:t(?:\s[^>]*)?>[^<]*?)\b\d{2}\/\d{2}\/\d{4}\b/,(m,a)=>a+xmlEsc(date)):p);
}

/* Zone de signature : du paragraphe « Dont acte clos » ou « Dont acte, le … » (modèles environnement) jusqu'au premier saut de page (certains modèles,
 * ex. PMR invalide, contiennent ensuite un courrier avec ses propres images, qui reste intact). */
function zoneSignature(xml){
 const ps=paragraphes(xml);const k=ps.findIndex(p=>/^Dont acte\b/.test(p.t));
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
 const tb=tabsDeTete(ligne.s),pp=(ligne.s.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)||[''])[0]; // modèles à nom décalé par tabulations : l'image suit le même décalage
 const par=tb&&pp&&!/sectPr/.test(pp)?`<w:p>${pp}<w:r>${tb}</w:r>${imageInline('rIdAppsacSignature',cx,cy,0,'Signature')}</w:p>`:`<w:p><w:pPr><w:jc w:val="both"/></w:pPr>${imageInline('rIdAppsacSignature',cx,cy,0,'Signature')}</w:p>`;
 const at=ligne.i+ligne.s.length;
 return {xml:xml.slice(0,at)+par+xml.slice(at),rels:r.rels,ct:r.ct,ok:true};
}

/* Photos du stationnement : page verso (recto verso = une feuille). Martin, 18/12 : le PV tient au recto, toute la
 * page verso est donc pour les photos, réparties selon leur nombre :
 *  1 photo  : toute la page ;
 *  2 photos : une demi-page chacune ;
 *  3 photos : principale sur la moitié haute, les deux autres côte à côte dessous (1/4 de page chacune) ;
 *  4 photos : en haut, la principale sur les 3/4 de la largeur et une petite à côté ; dessous, deux photos (1/4 chacune) ;
 *  5 photos : comme 4, mais trois photos dessous (1/3 de la largeur chacune).
 * Le zoom de plaque (facultatif) reste à droite de la photo principale ; avec 4 ou 5 photos, sous la petite photo.
 * [23/12, Piet] NOUVELLE RÈGLE : 2 photos au plus par page, jusqu'à 10 photos ; les anciennes dispositions à 3, 4 et 5 photos sur
 * une même page ne sont plus utilisées (les photos 3 et suivantes vont sur des pages suivantes, voir pagesPhotos).
 * Chaque photo garde ses proportions : elle remplit sa case en largeur ou en hauteur. */
const TW=635; // EMU par twip
function tableauHaut(r,zip,LARG,H,ECART,p0,p2,zoom){
 const g0=Math.floor((LARG-ECART)*0.75),g1=LARG-ECART-g0;
 r=poserImage(zip,r.rels,r.ct,'rIdAppsacPhoto1','appsac-photo1',p0);
 const [c0x,c0y]=ajuste(p0.w,p0.h,g0,H);
 if(p2)r=poserImage(zip,r.rels,r.ct,'rIdAppsacPhoto2','appsac-photo2',p2);
 let hz=0,zr='';
 if(zoom){r=poserImage(zip,r.rels,r.ct,'rIdAppsacZoom','appsac-zoom-plaque',zoom);const [bw,bh]=borne(zoom,g1,Math.floor(H*0.3));const [zx,zy]=ajuste(zoom.w,zoom.h,bw,bh);hz=zy+ECART;zr=imageInline('rIdAppsacZoom',zx,zy,90,'Zoom plaque')}
 const [c2x,c2y]=p2?ajuste(p2.w,p2.h,g1,H-hz):[0,0];
 const par=(runs,apres)=>`<w:p><w:pPr><w:spacing w:before="0" w:after="${apres||0}"/><w:jc w:val="center"/></w:pPr>${runs}</w:p>`;
 const cell=(w,inner)=>`<w:tc><w:tcPr><w:tcW w:w="${Math.floor(w/TW)}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
 const sans='<w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/>';
 const tbl=`<w:tbl><w:tblPr><w:tblW w:w="${Math.floor(LARG/TW)}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${sans}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000"/></w:tblPr>`
  +`<w:tblGrid><w:gridCol w:w="${Math.floor(g0/TW)}"/><w:gridCol w:w="${Math.floor(ECART/TW)}"/><w:gridCol w:w="${Math.floor(g1/TW)}"/></w:tblGrid>`
  +`<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(g0,par(imageInline('rIdAppsacPhoto1',c0x,c0y,1,'Photo')))}${cell(ECART,par(''))}${cell(g1,(p2?par(imageInline('rIdAppsacPhoto2',c2x,c2y,2,'Photo'),zr?Math.floor(ECART/TW):0):'')+(zr?par(zr):'')+(!p2&&!zr?par(''):''))}</w:tr></w:tbl>`;
 return {r,xml:tbl};
}
/* Photos supplémentaires (Piet, 23/12 : « 2 photos maximum par page, ajustées pour remplir la page à deux ; 10 photos au constat ») :
 * à partir de la 3e photo, chaque page reçoit 2 photos (une demi-page chacune, proportions gardées, en largeur ou en hauteur).
 * Une dernière photo seule remplit toute la page. photos = celles à placer ; k0 = rang (0 = première) de la première d'entre elles. */
const MAX_PHOTOS_WORD=10;
function pagesPhotos(r,zip,photos,k0){
 const LARG=5753735,ECART=150000,HAUT=8892540-200000;
 const debut='<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>';
 const par=(runs,apres)=>`<w:p><w:pPr><w:spacing w:before="0" w:after="${apres}"/><w:jc w:val="center"/></w:pPr>${runs}</w:p>`;
 const img=(ph,k,h)=>{const id=`rIdAppsacPhoto${k}`;r=poserImage(zip,r.rels,r.ct,id,`appsac-photo${k}`,ph);
  const [bw,bh]=borne(ph,LARG,h);const [cx,cy]=ajuste(ph.w,ph.h,bw,bh);return imageInline(id,cx,cy,k,'Photo')};
 let xml='';
 for(let i=0;i<photos.length;i+=2){
  const deux=i+1<photos.length,H=HAUT-(deux?2:1)*130000-(deux?ECART:0),demi=Math.floor(H/2),k=k0+i+1;
  xml+=debut+(deux?par(img(photos[i],k,demi),Math.floor(ECART/TW))+par(img(photos[i+1],k+1,demi),0):par(img(photos[i],k,H),0));
 }
 return {r,xml};
}
function ajouterPhotos(xml,relsXml,ctXml,zip,photos,opts){
 if(!photos||!photos.length)return {xml,relsXml,ctXml};
 if(opts&&opts.aLaSuite)return photosALaSuite(xml,relsXml,ctXml,zip,photos,opts.hauteur||3960000,opts.zoom);
 photos=photos.slice(0,MAX_PHOTOS_WORD);
 const LARG=5753735,ECART=150000,nTot=photos.length,n=Math.min(nTot,2),zoom=opts&&opts.zoom; // 1re page : 2 photos au plus
 // hauteur utile de la page moins une marge par ligne (interligne sous les images)
 const HAUT=8892540-200000,lignes=n===1?1:2,H=HAUT-lignes*130000-(lignes-1)*ECART,demi=Math.floor(H/2);
 const p0=photos[0];let r={rels:relsXml,ct:ctXml},corps='';
 const debut='<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>';
 const par=(runs,apres)=>`<w:p><w:pPr><w:spacing w:before="0" w:after="${apres==null?Math.floor(ECART/TW):apres}"/><w:jc w:val="center"/></w:pPr>${runs}</w:p>`;
 const ligne=(phs,k0,h)=>{const w=Math.floor((LARG-ECART*(phs.length-1))/phs.length);return phs.map((ph,j)=>{const k=k0+j,id=`rIdAppsacPhoto${k}`;r=poserImage(zip,r.rels,r.ct,id,`appsac-photo${k}`,ph);
  const [bw,bh]=borne(ph,w,h);const [cx,cy]=ajuste(ph.w,ph.h,bw,bh);return (j?`<w:r><w:t xml:space="preserve">   </w:t></w:r>`:'')+imageInline(id,cx,cy,k,'Photo')}).join('')};
 const espaceur=`<w:p><w:pPr><w:spacing w:before="0" w:after="${Math.floor(ECART/TW)}" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>`;
 if(n===1&&zoom){ // photo seule + zoom : le zoom dessous, en grand
  r=poserImage(zip,r.rels,r.ct,'rIdAppsacZoom','appsac-zoom-plaque',zoom);const [bw,bh]=borne(zoom,LARG,Math.floor(H*0.2));const [zx,zy]=ajuste(zoom.w,zoom.h,bw,bh);
  corps=par(ligne([p0],1,H-zy-ECART-130000))+par(imageInline('rIdAppsacZoom',zx,zy,90,'Zoom plaque'),0);
 }else{
  if(zoom){const t=tableauHaut(r,zip,LARG,demi,ECART,p0,null,zoom);r=t.r;corps=t.xml+espaceur}
  else{const pp=principaleEtZoom(zip,r,p0,null,LARG,n===1?H:demi,ECART);r=pp.r;corps=par(pp.runs,n===1?0:null)}
  if(n===2)corps+=par(ligne([photos[1]],2,demi),0);
 }
 if(nTot>2){const sp=pagesPhotos(r,zip,photos.slice(2),2);r=sp.r;corps+=sp.xml}
 // les photos suivent la signature, comme dans les PV validés (avant un éventuel courrier joint au modèle)
 const z=zoneSignature(xml);let at=z?z.fin:xml.lastIndexOf('<w:sectPr');if(at<0)at=xml.lastIndexOf('</w:body>');
 return {xml:xml.slice(0,at)+debut+corps+xml.slice(at),relsXml:r.rels,ctXml:r.ct};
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
 const LARG=5753735,ECART=120000,p0=photos[0],autres=photos.slice(1,2); // bloc sous la signature : 2 photos au plus ; les suivantes, 2 par page à la fin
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
  return suite({xml:xml.slice(0,deb)+corps+entre+xml.slice(z.debut),relsXml:r.rels,ctXml:r.ct});
 }
 let at=z?z.fin:xml.lastIndexOf('<w:sectPr');if(at<0)at=xml.lastIndexOf('</w:body>');
 return suite({xml:xml.slice(0,at)+corps+xml.slice(at),relsXml:r.rels,ctXml:r.ct});
 // 3e photo et suivantes : pages de 2 photos à la fin du PV (après la signature), jusqu'à 10 photos en tout
 function suite(res){
  const reste=photos.slice(2,MAX_PHOTOS_WORD);if(!reste.length)return res;
  const sp=pagesPhotos({rels:res.relsXml,ct:res.ctXml},zip,reste,2);
  const z2=zoneSignature(res.xml);let a2=z2?z2.fin:res.xml.lastIndexOf('<w:sectPr');if(a2<0)a2=res.xml.lastIndexOf('</w:body>');
  return {xml:res.xml.slice(0,a2)+sp.xml+res.xml.slice(a2),relsXml:sp.r.rels,ctXml:sp.r.ct};
 }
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

/* Second agent (Martin, 18/12) dans les modèles RGP / Env. qui n'ont pas les champs «Nom_2e_constatateur» / «Abs» :
 * « Nous, X et Y, Agents Constatateurs désignés … » et, à la clôture, « X, Agent Constatateur et Y absent à la clôture »
 * (règle du service : le second agent ne signe jamais). Seuls les mots d'accord changent ; le reste du modèle est intact. */
const RE_WT=/(<w:t(?:\s[^>]*)?>)([^<]*)(<\/w:t>)/g;
function majTextes(p,fn){return p.replace(RE_WT,(m,a,t,b)=>a+xmlEsc(fn(decode(t)))+b)}
/* Applique des modifications [position, longueur supprimée, texte inséré] calculées sur le texte d'un paragraphe
 * en les reportant dans ses <w:t> (la mise en forme de chaque morceau est gardée). */
function editerTexte(p,calc){
 const ts=[...p.matchAll(RE_WT)];const morceaux=ts.map(m=>decode(m[2]));const t=morceaux.join('');
 const ed=calc(t).sort((a,b)=>b[0]-a[0]);if(!ed.length)return p;
 const deb=[];let o=0;for(const x of morceaux){deb.push(o);o+=x.length}
 for(const [pos,del,ins] of ed){
  let n=morceaux.length-1;while(n>0&&(deb[n]>pos||(deb[n]===pos&&del===0)))n--; // insertion en fin du morceau précédent
  const r=pos-deb[n];morceaux[n]=morceaux[n].slice(0,r)+ins+morceaux[n].slice(r+del);
  for(let q=n+1;q<deb.length;q++)deb[q]+=ins.length-del;
 }
 let q=0;return p.replace(RE_WT,(m,a,x,b)=>a+xmlEsc(morceaux[q++])+b);
}
/* Phrase « agent constatateur communal légalement désigné » (Piet, 23/12) : certains modèles de l'agent n'ont pas le champ
 * «Pluriel_phrase_1» et le paragraphe « Nous, X, par la Ville de Tournai… » sort sans cette qualité. On la rétablit (au singulier,
 * deuxAgents la met ensuite au pluriel s'il y a un second agent), juste avant « par la Ville ». Sans effet si le modèle la contient déjà. */
function phraseAgents(xml,phrase){
 if(!phrase)return xml;
 const nous=paragraphes(xml).find(p=>/^Nous,/.test(p.t));
 if(!nous||/constatateur/i.test(nous.t))return xml;
 return xml.slice(0,nous.i)+editerTexte(nous.s,t=>{
  const m=/,(\s+)(par\s+la\s+Ville)/.exec(t);
  return m?[[m.index+1+m[1].length,0,phrase+' ']]:[];
 })+xml.slice(nous.i+nous.s.length);
}
/* Tabulations placées en tête de la dernière ligne d'un paragraphe (cadre de signature des modèles environnement : « Agent Constatateur … » est décalé par des tabulations, pas par un retrait de paragraphe). */
function tabsDeTete(para){
 const i=para.lastIndexOf('<w:br');const seg=i>=0?para.slice(i):para;
 const j=seg.search(/<w:t[\s>][^<]*[^\s<]/);const avant=j>=0?seg.slice(0,j):seg;
 let out='';for(const m of avant.matchAll(/<w:tab\/>|<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g))out+=m[1]===undefined?'<w:tab/>':(m[1]?`<w:t xml:space="preserve">${m[1]}</w:t>`:'');
 const pre=j>=0?(/^<w:t(?:\s[^>]*)?>(\s+)/.exec(seg.slice(j))||[])[1]:'';
 return out+(pre?`<w:t xml:space="preserve">${pre}</w:t>`:'');
}
function deuxAgents(xml,nom,nom2){
 if(!nom2)return xml;
 const ps=paragraphes(xml);
 const nous=ps.find(p=>/^Nous,/.test(p.t));
 if(nous)xml=xml.slice(0,nous.i)+editerTexte(nous.s,t=>{
  // modifications repérées sur le texte entier du paragraphe (les mots peuvent être coupés entre plusieurs « runs »)
  const ed=[];const L='A-Za-zÀ-ÿ';
  let k=nom?t.indexOf(nom):-1;if(k>=0)ed.push([k+nom.length,0,' et '+nom2]);
  const m=new RegExp('(^|[^'+L+'])([Aa]gent)(\\s+)([Cc]onstatateur)(?![s'+L+'])(\\s+communal(?![a-z]))?').exec(t);
  if(m){const a=m.index+m[1].length;ed.push([a+m[2].length,0,'s']);const c=a+m[2].length+m[3].length+m[4].length;ed.push([c,0,'s']);
   if(m[5])ed.push([c+m[5].length-1,1,'ux']);
   const dm=new RegExp('(^|[^'+L+'])désigné(?![s'+L+'])').exec(t.slice(c));if(dm)ed.push([c+dm.index+dm[1].length+'désigné'.length,0,'s']);}
  return ed;
 })+xml.slice(nous.i+nous.s.length);
 const z=zoneSignature(xml);
 if(z){
  const lp=paragraphes(xml).find(p=>p.i>=z.debut&&p.i<z.fin&&/Agent\s+constatateur/i.test(p.t)&&!/^Dont acte/.test(p.t));
  if(lp&&!lp.t.includes(nom2)){
   const runs=lp.s.match(/<w:r\b[^>]*>(?:(?!<\/w:r>)[\s\S])*?<w:t[\s>](?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g)||[];
   const der=runs[runs.length-1]||'';const rPr=((der.match(/^<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)/)||[])[1]||'');
   const point=/\.\s*$/.test(lp.t);
   let q=lp.s;
   if(point){let vu=false;const ts=[...q.matchAll(RE_WT)];const last=ts.reverse().find(m=>/\.\s*$/.test(decode(m[2])));if(last){q=q.slice(0,last.index)+last[1]+xmlEsc(decode(last[2]).replace(/\.\s*$/,''))+last[3]+q.slice(last.index+last[0].length)}}
   const tb=tabsDeTete(lp.s); // décalage par tabulations : « et X absent à la clôture » va à la ligne, sous le nom, à la même position
   const ajout=tb?`<w:r>${rPr}<w:br/>${tb}<w:t xml:space="preserve">et ${xmlEsc(nom2)} absent à la clôture${point?'.':''}</w:t></w:r>`:`<w:r>${rPr}<w:t xml:space="preserve"> et ${xmlEsc(nom2)} absent à la clôture${point?'.':''}</w:t></w:r>`;
   q=q.replace(/<\/w:p>$/,ajout+'</w:p>');
   xml=xml.slice(0,lp.i)+q+xml.slice(lp.i+lp.s.length);
  }
 }
 return xml;
}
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
 const champs2=/MERGEFIELD\s+"?Nom_2e_constatateur/.test(xml.replace(/<[^>]+>/g,''));
 xml=remplacerChamps(xml,val,manquants);
 xml=espaceMoisAnnee(xml);
 if(val.__phraseAgents)xml=phraseAgents(xml,val.__phraseAgents);
 if(val.__agent2&&!champs2)xml=deuxAgents(xml,val.Nom,val.__agent2);
 xml=remplirLibellePlaque(xml,val.Plaque_DIV);
 xml=remplacerDateEcrite(xml,val.__dateCloture||'');
 xml=remplacerConstatation(xml,constatation,val);
 xml=remonterConstatations(xml);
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

/* ── Fusion de plusieurs Word déjà remplis en UN seul fichier (Piet, 23/12 : constats de la journée, une seule impression).
 * Chaque constat commence sur une nouvelle page (saut de section, pages / marges / en-têtes de son modèle conservés).
 * Images, en-têtes, pieds de page et liens du constat n°2, 3… sont recopiés sous des noms uniques. Styles et numérotation :
 * ceux du premier fichier (même auteur / même charte pour tous les modèles du service). ── */
const NS_RE=/\sxmlns:([A-Za-z0-9]+)="([^"]*)"/g;
const RELREF_RE=/\br:(id|embed|link|pict)="([^"]+)"/g;
const cheminRel=(base,cible)=>{const parts=(base?base.split('/'):[]);for(const x of cible.split('/')){if(x==='..')parts.pop();else if(x&&x!=='.')parts.push(x)}return parts.join('/')};
const dirDe=c=>c.includes('/')?c.slice(0,c.lastIndexOf('/')):'';
const nomDe=c=>c.slice(c.lastIndexOf('/')+1);
const relatif=(depuisDir,vers)=>{const a=depuisDir?depuisDir.split('/'):[],b=vers.split('/');let i=0;while(i<a.length&&i<b.length-1&&a[i]===b[i])i++;return '../'.repeat(a.length-i)+b.slice(i).join('/')};
const attr=(tag,n)=>{const m=tag.match(new RegExp('\\b'+n+'="([^"]*)"'));return m?m[1]:null};
const tinyPara=sect=>`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>${sect}</w:pPr></w:p>`;
function decouper(xml){
 const b0=xml.indexOf('<w:body>');const b1=xml.lastIndexOf('</w:body>');
 if(b0<0||b1<0)throw new Error('Word illisible (corps du document introuvable)');
 const racine=xml.slice(0,b0);const corps=xml.slice(b0+8,b1);
 const i=corps.lastIndexOf('<w:sectPr');
 return {racine,contenu:i<0?corps:corps.slice(0,i),sect:i<0?'':corps.slice(i)};
}
async function fusionner(fichiers){
 const JSZip=JSZipRef();
 if(!fichiers||!fichiers.length)throw new Error('Aucun fichier à fusionner');
 const octets=async f=>f&&typeof f.arrayBuffer==='function'?new Uint8Array(await f.arrayBuffer()):f;
 const base=await JSZip.loadAsync(await octets(fichiers[0]));
 let docB=await base.file('word/document.xml').async('string');
 let ctB=await base.file('[Content_Types].xml').async('string');
 let relsB=await base.file('word/_rels/document.xml.rels').async('string');
 const d1=decouper(docB);
 let racine=d1.racine;
 const nsConnus=new Set([...racine.matchAll(NS_RE)].map(m=>m[1]));
 let ignorables=((racine.match(/mc:Ignorable="([^"]*)"/)||[])[1]||'').split(/\s+/).filter(Boolean);
 const morceaux=[d1.contenu];let derniereSect=d1.sect;
 let compteurRel=0;const nouvellesRels=[];
 for(let k=1;k<fichiers.length;k++){
  const z=await JSZip.loadAsync(await octets(fichiers[k]));
  const docK=await z.file('word/document.xml').async('string');
  const relsK=await z.file('word/_rels/document.xml.rels').async('string');
  const ctK=await z.file('[Content_Types].xml').async('string');
  const dk=decouper(docK);
  // espaces de noms (w14, wp14…) utilisés par ce fichier et absents du premier
  for(const m of dk.racine.matchAll(NS_RE))if(!nsConnus.has(m[1])){nsConnus.add(m[1]);racine=racine.replace(/<w:document\b/,`<w:document xmlns:${m[1]}="${m[2]}"`)}
  for(const i of ((dk.racine.match(/mc:Ignorable="([^"]*)"/)||[])[1]||'').split(/\s+/).filter(Boolean))if(!ignorables.includes(i))ignorables.push(i);
  const relMap={};for(const m of relsK.matchAll(/<Relationship\b[^>]*\/>/g)){const id=attr(m[0],'Id');if(id)relMap[id]={type:attr(m[0],'Type'),cible:attr(m[0],'Target'),ext:/TargetMode="External"/.test(m[0])}}
  const copies=new Map(); // chemin source → chemin dans le fichier final
  const tag='m'+(k+1)+'_';
  const copierPartie=async(chemin)=>{
   if(copies.has(chemin))return copies.get(chemin);
   const src=z.file(chemin);if(!src)return null;
   const dir=dirDe(chemin);const nouveau=(dir?dir+'/':'')+tag+nomDe(chemin);copies.set(chemin,nouveau);
   base.file(nouveau,await src.async('uint8array'),{createFolders:false});
   // type de contenu : Default (extension) ou Override (partie XML)
   const ext=(nomDe(chemin).match(/\.([A-Za-z0-9]+)$/)||[])[1]||'';
   const ov=ctK.match(new RegExp('<Override\\b[^>]*PartName="/'+chemin.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'"[^>]*/>'));
   if(ov){const t=attr(ov[0],'ContentType');ctB=ctB.replace('</Types>',`<Override PartName="/${nouveau}" ContentType="${t}"/></Types>`)}
   else if(ext&&!new RegExp('<Default\\b[^>]*Extension="'+ext+'"','i').test(ctB)){const df=ctK.match(new RegExp('<Default\\b[^>]*Extension="'+ext+'"[^>]*/>','i'));if(df)ctB=ctB.replace('</Types>',df[0]+'</Types>')}
   // relations propres à la partie (en-tête avec logo…)
   const rp=(dir?dir+'/':'')+'_rels/'+nomDe(chemin)+'.rels';const rf=z.file(rp);
   if(rf){let r=await rf.async('string');const sous=[...r.matchAll(/<Relationship\b[^>]*\/>/g)].map(m=>m[0]);
    for(const t of sous){if(/TargetMode="External"/.test(t))continue;const cible=attr(t,'Target');const abs=cible.startsWith('/')?cible.slice(1):cheminRel(dir,cible);const n=await copierPartie(abs);
     if(n)r=r.replace(t,t.replace(/Target="[^"]*"/,'Target="'+relatif(dir,n)+'"'))}
    base.file((dir?dir+'/':'')+'_rels/'+tag+nomDe(chemin)+'.rels',r,{createFolders:false});}
   return nouveau;
  };
  const idNouv={};
  const remapper=async texte=>{
   const ids=new Set([...texte.matchAll(RELREF_RE)].map(m=>m[2]));
   for(const id of ids){if(idNouv[id]||!relMap[id])continue;const r=relMap[id];const nid='rIdM'+(k+1)+'x'+(++compteurRel);
    if(r.ext){nouvellesRels.push(`<Relationship Id="${nid}" Type="${r.type}" Target="${r.cible}" TargetMode="External"/>`);idNouv[id]=nid;continue}
    const abs=r.cible.startsWith('/')?r.cible.slice(1):cheminRel('word',r.cible);const n=await copierPartie(abs);
    if(!n)continue;nouvellesRels.push(`<Relationship Id="${nid}" Type="${r.type}" Target="${relatif('word',n)}"/>`);idNouv[id]=nid}
   return texte.replace(RELREF_RE,(m0,t,id)=>idNouv[id]?`r:${t}="${idNouv[id]}"`:m0);
  };
  // signets : identifiants et noms uniques (sinon doublons entre constats)
  const signets=t=>t.replace(/<w:bookmark(Start|End)\b[^>]*\/?>/g,m0=>m0.replace(/w:id="(\d+)"/,(a,n)=>`w:id="${+n+(k+1)*100000}"`).replace(/w:name="([^"]*)"/,(a,n)=>`w:name="${n}_${k+1}"`));
  let contenu=signets(await remapper(dk.contenu));
  let sect=await remapper(dk.sect);
  // le constat commence sur une nouvelle page
  if(/<w:type\b/.test(sect))sect=sect.replace(/<w:type\b[^>]*\/>/,'<w:type w:val="nextPage"/>');
  else if(/<w:pgSz\b/.test(sect))sect=sect.replace(/<w:pgSz\b/,'<w:type w:val="nextPage"/><w:pgSz');
  // la section du constat précédent est refermée dans un paragraphe minuscule (aucune page vide ajoutée)
  morceaux.push(tinyPara(derniereSect));derniereSect=sect;morceaux.push(contenu);
 }
 // en-tête / pied de page propres au premier fichier : conservés tels quels dans sa section
 let corps=morceaux.join('');
 // identifiants de dessins uniques
 let n=0;corps=corps.replace(/(<wp:docPr\b[^>]*?\bid=")\d+(")/g,(m0,a,b)=>a+(++n)+b);
 if(ignorables.length)racine=/mc:Ignorable="/.test(racine)?racine.replace(/mc:Ignorable="[^"]*"/,'mc:Ignorable="'+ignorables.join(' ')+'"'):racine;
 base.file('word/document.xml',racine+'<w:body>'+corps+derniereSect+'</w:body></w:document>',{createFolders:false});
 if(nouvellesRels.length)relsB=relsB.replace('</Relationships>',nouvellesRels.join('')+'</Relationships>');
 base.file('word/_rels/document.xml.rels',relsB,{createFolders:false});
 base.file('[Content_Types].xml',ctB,{createFolders:false});
 return base.generateAsync({type:(typeof document!=='undefined')?'blob':'nodebuffer',mimeType:MAIN_DOCX_FILE,compression:'DEFLATE'});
}
const MAIN_DOCX_FILE='application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/* Stockage des modèles et des photos sur l'appareil (IndexedDB), par compte. */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('appsac-redaction-test',1);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('modeles'))db.createObjectStore('modeles');if(!db.objectStoreNames.contains('photos'))db.createObjectStore('photos')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function op(store,mode,fn){return idb().then(db=>new Promise((res,rej)=>{const t=db.transaction(store,mode);const req=fn(t.objectStore(store));t.oncomplete=()=>res(req&&'result' in req?req.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)}))}
const Stock={
 poser:(store,cle,v)=>op(store,'readwrite',s=>s.put(v,cle)),
 lire:(store,cle)=>op(store,'readonly',s=>s.get(cle)),
 oter:(store,cle)=>op(store,'readwrite',s=>s.delete(cle)),
 async liste(store,prefixe){const [k,v]=await Promise.all([op(store,'readonly',s=>s.getAllKeys()),op(store,'readonly',s=>s.getAll())]);return k.map((c,i)=>[c,v[i]]).filter(([c])=>String(c).startsWith(prefixe))}
};

const api={nomNormalise,infosModele,champsDuModele,nettoyerParagraphe,analyser,remplir,fusionner,Stock,_test:{espaceMoisAnnee,remonterConstatations,deuxAgents,separerCourrier,remplacerChamps,remplacerConstatation,retirerSignature,paragraphes,remplacerBloc,tabsDeTete,deuxAgents}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AppSacWord=api;
})(typeof window!=='undefined'?window:globalThis);
