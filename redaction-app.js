// redaction-app.js — VERSION DE TEST du module Rédaction (branche feature/redaction-constats)
// Données conservées UNIQUEMENT sur l'appareil (localStorage, par compte). Rien n'est écrit dans Supabase.
// Seules lectures Supabase : profil de l'agent (nom) et appsac_partenaires() (liste des collègues).
// Références légales reprises telles quelles des modèles, NON validées (statut « issu_modele »).
window.RedacApp = function (sb, user) {
'use strict';
const I={
 back:'<path d="M15 5l-7 7 7 7"/>',chev:'<path d="M9 5l7 7-7 7"/>',
 car:'<path d="M5 16h14v-4l-2-5H7l-2 5v4z"/><circle cx="8" cy="16.5" r="1.5"/><circle cx="16" cy="16.5" r="1.5"/>',
 leaf:'<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14z"/><path d="M5 19l7-7"/>',
 doc:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6 M9 13h6 M9 17h3"/>'
};
const ic=(k,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const nowT=()=>{const d=new Date();return `${pad(d.getHours())}:${pad(d.getMinutes())}`};
const fr=iso=>{if(!iso)return '';const [y,m,d]=iso.split('-');return `${d}/${m}/${y}`};

/* Article et citation repris tels quels des modèles (statut issu_modele, non vérifiés par la hiérarchie). */
const CIT24='« Art. 24, al. 1er, 4° (2) : Il est interdit de mettre un véhicule à l\'arrêt ou en stationnement à tout endroit où il est manifestement susceptible de constituer un danger pour les autres usagers de la route ou de les gêner sans nécessité, en particulier : sur les passages pour piétons, sur les passages pour cyclistes et conducteurs de cyclomoteurs à deux roues et sur la chaussée à moins de 5 mètres en deçà de ces passages ; »';
const INF={
 pp_dessus:{titre:'Passage piéton : sur le passage',sous:'Modèle « Passage Piéton Dessus »',art:'Art. 24, al. 1er, 4° (2)',cit:CIT24,statut:'issu_modele',
   constat:'un véhicule stationné sur un passage piéton.',risque:true},
 pp_3m:{titre:'Passage piéton : à moins de 3 m',sous:'Modèle « Passage Piéton -3 m »',art:'Art. 24, al. 1er, 4° (2)',cit:CIT24,statut:'issu_modele',
   constat:'un véhicule stationné à moins de trois mètres d’un passage piéton.',risque:true},
 contresens:{titre:'Stationnement à contresens',sous:'Aucun modèle reçu',art:null,cit:null,statut:'a_fournir',constat:null,risque:false}
};
const VILLES=['Tournai','Barry','Beclers','Blandain','Chercq','Ere','Esplechin','Froidmont','Froyennes','Gaurain-Ramecroix','Havinnes','Hertain','Kain','Lamain','Marquain','Maulde','Melles','Mont-Saint-Aubert','Mourcourt','Orcq','Quartes','Ramegnies-Chin','Rumillies','Saint-Maur','Templeuve','Thimougies','Vaulx','Vezon','Warchin','Willemeau'];
const MARQUES=['Alfa Romeo','Audi','BMW','Citroën','Cupra','Dacia','DS','Fiat','Ford','Honda','Hyundai','Jaguar','Jeep','Kia','Land Rover','Lexus','Mazda','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','Opel','Peugeot','Porsche','Renault','Seat','Skoda','Smart','Subaru','Suzuki','Tesla','Toyota','Volkswagen','Volvo'];
const DEMO={plaque:'1-DEM-001',marque:'Voiture fictive',ville:'Tournai',rue:'Rue de l\'Exemple',qual:'à proximité du',num:'12'};
const uid=(user&&user.id)||'anon';
const K_DRAFTS='appsac-redac-test-brouillons-'+uid, K_BIN='appsac-redac-test-binome-'+uid, K_NUM='appsac-redac-test-numero-'+uid;
let MOI='Agent', AGENTS=[];
let S={view:'redac',step:0,d:null,geo:null};
let drafts=[];try{drafts=JSON.parse(localStorage.getItem(K_DRAFTS)||'[]')}catch(e){}
const saveDrafts=()=>{try{localStorage.setItem(K_DRAFTS,JSON.stringify(drafts))}catch(e){toast('Stockage du téléphone plein ou bloqué')}};
const lastBinome=()=>{try{return localStorage.getItem(K_BIN)||''}catch(e){return ''}};
const binomeDuJour=()=>{try{const p=localStorage.getItem('agent_partenaire');return p&&p!=='seul'?p:''}catch(e){return ''}};
const prochainNumero=()=>{let n=1;try{n=parseInt(localStorage.getItem(K_NUM)||'1',10)||1}catch(e){}return n};

const blank=type=>{
 const b=binomeDuJour()||lastBinome();
 return {id:Date.now(),type,agent2:AGENTS.includes(b)?b:'',abs2:false,date:today(),heure:nowT(),plaque:'',marque:'',ville:'Tournai',rue:'',qual:'à proximité du',num:'',
  cRisque:false,cCharg:false,cSignal:false,photos:false,nbPhotos:0,photoInfos:[],constatLibre:'',cloture:today(),numero:''};
};

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}
function go(v,extra){Object.assign(S,{view:v},extra||{});render();window.scrollTo(0,0)}

/* ── Plaque belge : 1-ABC-123 (depuis 2010) ou ABC-123 (ancien format) ── */
const PLAQ_WARN='Format belge inattendu (1-ABC-123 ou ABC-123). Vérifiez, ou ignorez pour une plaque étrangère.';
const plaqueOk=p=>/^[1-9]-?[A-Z]{3}-?\d{3}$/.test(p)||/^[A-Z]{3}-?\d{3}$/.test(p);

/* ── Date de prise de vue (EXIF DateTimeOriginal), lue localement, sans envoi ── */
async function exifDate(file){
 try{
  const buf=new DataView(await file.slice(0,262144).arrayBuffer());
  if(buf.getUint16(0)!==0xFFD8) return null;
  let o=2;
  while(o<buf.byteLength-4){
   const mk=buf.getUint16(o), len=buf.getUint16(o+2);
   if(mk===0xFFE1 && buf.getUint32(o+4)===0x45786966){
    const t=o+10, le=buf.getUint16(t)===0x4949;
    const u16=p=>buf.getUint16(p,le), u32=p=>buf.getUint32(p,le);
    const rd=(ifd,tag)=>{const n=u16(ifd);for(let i=0;i<n;i++){const e=ifd+2+i*12;if(u16(e)===tag)return e;}return null;};
    const ifd0=t+u32(t+4);
    const exPtr=rd(ifd0,0x8769); let e=null;
    if(exPtr){const exIfd=t+u32(exPtr+8); e=rd(exIfd,0x9003)||rd(exIfd,0x9004);}
    if(!e) e=rd(ifd0,0x0132);
    if(!e) return null;
    const off=t+u32(e+8); let s='';
    for(let i=0;i<19;i++) s+=String.fromCharCode(buf.getUint8(off+i));
    const m=s.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/);
    return m?{date:`${m[1]}-${m[2]}-${m[3]}`,heure:`${m[4]}:${m[5]}`}:null;
   }
   if((mk&0xFF00)!==0xFF00) break;
   o+=2+len;
  }
 }catch(e){}
 return null;
}
async function sha256(file){
 try{const h=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');}catch(e){return ''}
}

/* ── Écrans ── */
function redac(){
 const list=drafts.length?drafts.map(d=>{const i=INF[d.type]||{titre:d.type};const c=completude(d);return `<button class="pick" data-open="${esc(d.id)}"><span style="color:var(--blue)">${ic('doc')}</span><div><div class="t">${esc(i.titre)}${d.numero?' <span class="tag t-mut">n° '+esc(d.numero)+'</span>':''}</div><div class="s">${esc(d.plaque||'Plaque non saisie')} · ${esc(fr(d.date))} · <span style="color:${c.ok===c.total?'var(--green)':'var(--orange)'}">${c.ok}/${c.total} complet</span></div></div><span class="chev">${ic('chev')}</span></button>`}).join('')
  :`<div class="card empty">Aucun constat en cours.<br>Commencez par « Nouveau constat ».</div>`;
 return `<div class="scr">
  <h2>Mes constats (test)</h2><p class="lead">Brouillons conservés sur cet appareil uniquement, pour ce compte.</p>${list}
  ${drafts.length?`<button class="pick" id="xlsx"><div><div class="t">Exporter en Excel (publipostage)</div><div class="s">Fichier créé sur l'appareil, colonnes = champs de fusion Word</div></div></button>`:''}
  <details class="card"><summary class="lbl" style="cursor:pointer">Réglages de test</summary>
   <div class="f" style="margin-top:8px"><label for="numdep">Prochain numéro de constat (essai)</label><input type="text" inputmode="numeric" id="numdep" value="${prochainNumero()}"></div>
   <button class="btn bs2" id="savenum" style="width:100%">Enregistrer le numéro de départ</button>
   <p class="lead" style="margin-top:8px">Dans la version finale, la numérotation sera gérée par le serveur (pas de doublon entre agents).</p>
   ${drafts.length?'<button class="btn bs2" id="purge" style="width:100%;margin-top:8px;color:var(--red)">Effacer tous mes brouillons de test</button>':''}
  </details>
 </div><div class="bar"><button class="btn bg" data-go="matiere">+ Nouveau constat</button></div>`}

function matiere(){
 return `<button class="back" data-go="redac">${ic('back')}Mes constats</button><div class="scr">
  <h2>Quelle matière ?</h2><p class="lead">La version de test couvre seulement le stationnement.</p>
  <button class="pick" data-go="infraction"><span style="color:var(--blue)">${ic('car')}</span><div><div class="t">Stationnement</div><div class="s">Code de la route + RGP art. 250</div></div><span class="chev">${ic('chev')}</span></button>
  <button class="pick" disabled><span>${ic('doc')}</span><div><div class="t">Règlement général de police <span class="tag t-mut">Plus tard</span></div><div class="s">Cartons, dépôts, entretien</div></div></button>
  <button class="pick" disabled><span>${ic('leaf')}</span><div><div class="t">Environnement <span class="tag t-mut">Plus tard</span></div><div class="s">Délinquance environnementale</div></div></button>
 </div>`}

function infraction(){
 const b=(k,tag)=>{const i=INF[k];return `<button class="pick" data-new="${k}"><div><div class="t">${esc(i.titre)}${tag}</div><div class="s">${esc(i.sous)}${i.art?' · '+esc(i.art):''}</div></div><span class="chev">${ic('chev')}</span></button>`};
 return `<button class="back" data-go="matiere">${ic('back')}Matière</button><div class="scr">
  <h2>Quelle infraction ?</h2><p class="lead">Stationnement</p>
  ${b('pp_dessus','')}${b('pp_3m','')}${b('contresens','<span class="tag t-red">Modèle à fournir</span>')}
 </div>`}

const STEPS=['Agents','Faits','Lieu','Constatations','Aperçu'];
function wizard(){
 const d=S.d,i=INF[d.type],st=S.step;
 const bars=STEPS.map((n,k)=>`<i class="${k<st?'done':k===st?'on':''}"></i>`).join('');
 let body='';
 if(st===0){
  const opts=AGENTS.filter(a=>a!==MOI);
  if(d.agent2&&!opts.includes(d.agent2)) opts.unshift(d.agent2);
  body=`<div class="f"><label>Agent constatateur</label><input type="text" value="${esc(MOI)}" disabled></div>
  <div class="f"><label for="agent2">Second agent présent lors des faits</label><select id="agent2" data-k="agent2"><option value="">Aucun</option>${opts.map(a=>`<option ${d.agent2===a?'selected':''}>${esc(a)}</option>`).join('')}</select></div>
  ${!AGENTS.length?'<div class="note n-warn">Liste des collègues indisponible (hors connexion ?).</div>':''}
  ${d.agent2?chk('abs2',`${esc(d.agent2)} est absent à la clôture`,'Jamais déduit automatiquement : à cocher seulement si c\'est le cas.'):''}
  <div class="note n-info">Proposé d'office : votre binôme du jour, sinon le dernier collègue choisi. Le texte passe seul au pluriel quand un second agent est choisi.</div>`;
 }else if(st===1){
  const pOk=!d.plaque||plaqueOk(d.plaque);
  body=`<div class="lbl">Moment des faits</div><div class="row"><div class="f"><label for="date">Date</label><input type="date" id="date" data-k="date" value="${esc(d.date)}"></div><div class="f"><label for="heure">Heure</label><input type="time" id="heure" data-k="heure" value="${esc(d.heure)}"></div></div>
  <div class="f"><label for="ph">Photo(s) du véhicule</label><input type="file" id="ph" accept="image/*" multiple></div>
  <div id="phinfo">${photoInfoHtml(d)}</div>
  <div class="lbl">Véhicule</div><div class="f"><label for="plaque">Immatriculation</label><input type="text" id="plaque" data-k="plaque" value="${esc(d.plaque)}" placeholder="ex. 1-ABC-123" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase">
   <span id="plaqwarn" style="font-size:12px;color:var(--orange)">${pOk?'':PLAQ_WARN}</span></div>
  <div class="f"><label for="marque">Marque</label><input type="text" id="marque" data-k="marque" value="${esc(d.marque)}" list="marques" autocomplete="off"><datalist id="marques">${MARQUES.map(m=>`<option value="${esc(m)}">`).join('')}</datalist></div>
  <div class="note n-info">La lecture automatique de la plaque sur la photo (OCR sur l'appareil) n'est pas encore dans cette version de test.</div>`;
 }else if(st===2){
  const g=S.geo;
  body=`<button class="fill" id="geo" style="border-color:var(--blue);color:var(--blue)">📍 Proposer l'adresse d'après ma position</button>
  ${g?`<div class="note ${g.err?'n-warn':'n-info'}">${g.err?esc(g.err):`Proposition : <b>${esc(g.rue)} ${esc(g.num)}</b>, ${esc(g.ville)}<br><button class="btn bp" id="geook" style="margin-top:8px;width:100%">Utiliser cette adresse</button>`}</div>`:''}
  <div class="f"><label for="ville">Ville / village</label><select id="ville" data-k="ville">${(VILLES.includes(d.ville)?VILLES:[d.ville,...VILLES]).map(v=>`<option ${d.ville===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
  <div class="f"><label for="rue">Rue</label><input type="text" id="rue" data-k="rue" value="${esc(d.rue)}"></div>
  <div class="row3"><div class="f"><label for="qual">Position</label><select id="qual" data-k="qual">${['à proximité du','opposé au'].map(v=>`<option ${d.qual===v?'selected':''}>${v}</option>`).join('')}</select></div><div class="f"><label for="num">N°</label><input type="text" id="num" data-k="num" value="${esc(d.num)}" inputmode="numeric"></div></div>
  <div class="note n-info">La position n'est utilisée que si vous appuyez sur le bouton (même service d'adresse que l'écran Agent Terrain). L'adresse proposée doit toujours être confirmée.</div>`;
 }else if(st===3){
  body=(d.type==='contresens'?`<div class="note n-warn"><b>Aucun modèle « contresens » reçu.</b> La base légale et la phrase de constatation restent « à fournir ». Écrivez votre constatation ci-dessous pour tester le parcours.</div>
   <div class="f"><label for="cl">Constatation (texte libre)</label><textarea id="cl" data-k="constatLibre" placeholder="Décrivez ce que vous avez constaté">${esc(d.constatLibre)}</textarea></div>`:
   `<div class="card" style="margin-bottom:12px"><div class="lbl">Phrase du modèle</div>avons constaté ${esc(i.constat)}</div>`)
  +`<div class="lbl" style="margin-top:4px">À confirmer (rien n'est ajouté sans votre coche)</div>`
  +(i.risque?chk('cRisque','Risque pour les piétons (manque de visibilité)','« De ce fait, les piétons encourent un risque… »'):'')
  +chk('cCharg','Aucun chargement ni déchargement constaté','« Aucun chargement ou déchargement n\'a été constaté. »')
  +chk('cSignal','Signalisation conforme en lieux et forme','« Signalisation conforme en lieux et forme. »')
  +`<div class="lbl" style="margin-top:8px">Annexes</div>`+chk('photos','Photographie(s) du véhicule jointe(s)','Sinon l\'annexe affiche « Néant ».');
 }else{
  body=apercu();
 }
 const last=st===STEPS.length-1;
 return `<button class="back" data-go="redac">${ic('back')}Mes constats · ${esc(i.titre)}</button>
  <div class="steps">${bars}</div><div class="stl"><span>Étape ${st+1} / ${STEPS.length}</span><b>${STEPS[st]}</b></div>
  <div class="scr">${st<3?'<button class="fill" id="fill">Remplir les champs vides avec des données fictives</button>':''}${body}</div>
  <div class="bar">${st>0?'<button class="btn bs2" id="prev">Précédent</button>':''}${last?'<button class="btn bs2" id="word">Word (essai)</button><button class="btn bp" id="save">Enregistrer</button>':'<button class="btn bp" id="next">Suivant</button>'}</div>`;
}
function chk(k,t,s){const d=S.d;return `<label class="chk ${d[k]?'on':''}"><input type="checkbox" data-k="${k}" ${d[k]?'checked':''}><div><div class="t">${t}</div><div class="s">${s}</div></div></label>`}
function photoInfoHtml(d){
 if(!d.photoInfos||!d.photoInfos.length) return '';
 return `<div class="card" style="margin-bottom:12px"><div class="lbl">Photos sélectionnées (restent sur l'appareil)</div>${d.photoInfos.map((p,k)=>`<div style="font-size:12.5px;padding:4px 0;border-bottom:1px solid var(--cream2)">Photo ${k+1} : ${p.date?`prise le <b>${esc(fr(p.date))} à ${esc(p.heure)}</b> <button class="hbtn" style="color:var(--navy);border-color:var(--border);background:var(--cream2)" data-usephoto="${k}">Utiliser cette date</button>`:'<span style="color:var(--muted)">date de prise de vue absente</span>'}<br><span style="color:var(--muted);font-size:11px">Empreinte SHA-256 : ${esc((p.hash||'').slice(0,16))}…</span></div>`).join('')}</div>`;
}

function agentsPhrase(d){const two=!!d.agent2;return two?'agents constatateurs communaux légalement désignés':'agent constatateur communal légalement désigné'}
function completude(d){
 const i=INF[d.type]||{};
 const items=[
  [!!d.date&&!!d.heure,'Date et heure des faits',''],
  [!!d.plaque,'Immatriculation saisie',d.plaque&&!plaqueOk(d.plaque)?'Format inhabituel, à vérifier':''],
  [!!d.marque,'Marque saisie',''],
  [!!d.rue&&!!d.num,'Lieu complet (rue et n°)',''],
  [d.type!=='contresens'||!!d.constatLibre,'Constatation rédigée',''],
  [!!i.art&&i.statut==='valide','Référence légale validée par la hiérarchie',i.art?'Reprise du modèle, pas encore vérifiée':'Base légale à fournir (aucun modèle contresens)'],
  [!!i.cit,'Citation de l\'article disponible',i.cit?'':'À fournir'],
 ];
 return {items,ok:items.filter(x=>x[0]).length,total:items.length};
}
const V=(v,miss)=>v?`<span class="v">${esc(v)}</span>`:`<span class="x">${miss}</span>`;
function paper(d,brut){
 const i=INF[d.type],two=!!d.agent2;
 const Vv=brut?((v,m)=>v?esc(v):'['+m+']'):V;
 const agents=`${Vv(MOI)}${two?', '+Vv(d.agent2):''}, ${agentsPhrase(d)}`;
 const constat=d.type==='contresens'?(d.constatLibre?Vv(d.constatLibre):Vv('','constatation à saisir')):esc(i.constat);
 const conf=[i.risque&&d.cRisque?'De ce fait, les piétons encourent un risque à cause du manque de visibilité.':'',d.cCharg?'Aucun chargement ou déchargement n’a été constaté.':'',d.cSignal?'Signalisation conforme en lieux et forme.':''].filter(Boolean).join(' ');
 return `<h3>RAPPORT ADMINISTRATIF D’INFRACTION</h3><div class="sub">CODE DE LA ROUTE (A.R du 01/12/75)</div>
  <div class="ref">Réf. D ${d.numero?Vv(d.numero):Vv('','n° attribué à la finalisation')}</div>
  <p>Nous, ${agents} par la Ville de Tournai en vertu de l’article 21 §1er de la Loi du 24 juin 2013 relative aux sanctions administratives communales, certifions avoir constaté, sur base de l’article 250 du Règlement Général de Police de la Ville de Tournai, l’infraction suivante :</p>
  <div class="grid2" style="margin:10px 0"><div><b>MOMENT DES FAITS</b>${Vv(fr(d.date),'date')} à ${Vv(d.heure,'heure')}</div><div><b>IMMATRICULATION</b>${Vv(d.plaque,'à saisir')}</div>
   <div><b>LIEU DES FAITS</b>${Vv(d.ville)}<br>${Vv(d.rue,'rue')}, ${esc(d.qual)} ${Vv(d.num,'n°')}</div><div><b>MARQUE/MODÈLE</b>${Vv(d.marque,'à saisir')}</div></div>
  <h4>INFRACTION</h4><p>Règlement Général de Police de Tournai Art. 250<br>Arrêté-Royal du 01/12/75 portant règlement général sur la police de circulation routière et de l’usage de la voie publique (Code de la Route) :</p>
  <p><b>${i.art?esc(i.art):Vv('','article à fournir par la hiérarchie')}</b></p>
  <p class="cit">${i.cit?esc(i.cit):Vv('','citation à fournir')}</p>
  <h4>INFORMATIONS – CONSTATATIONS</h4>
  <p>Aux jour, heure et adresse mentionnés supra, en service sur notre territoire, avons constaté ${constat} ${conf}</p>
  <h4>ANNEXE(S)</h4><p>${d.photos?'Photographie(s) du véhicule en infraction':'Néant'}</p>
  <p style="margin-top:12px">Dont acte clos le ${Vv(fr(d.cloture),'date')}.</p>
  <p>${Vv(MOI)}, Agent constatateur communal${two?'<br>'+Vv(d.agent2)+', Agent constatateur communal'+(d.abs2?' (absent à la clôture)':''):''}.</p>`;
}
function apercu(){
 const d=S.d,c=completude(d);
 return `<div class="leg"><span><span class="v">saisi</span></span><span><span class="x">manquant</span></span></div>
 <div class="paper">${paper(d,false)}</div>
 <div class="row" style="margin-top:12px"><div class="f"><label for="clo">Date de clôture</label><input type="date" id="clo" data-k="cloture" value="${esc(d.cloture)}"></div>
  <div class="f"><label for="numero">N° de constat (essai)</label><input type="text" id="numero" data-k="numero" value="${esc(d.numero)}" placeholder="vide"></div></div>
 ${d.numero?'':`<button class="fill" id="donnenum">Attribuer le prochain numéro (${prochainNumero()})</button>`}
 <div class="note n-warn">La mention « et transmis au Fonctionnaire Sanctionnateur » n'apparaît pas : elle ne sera ajoutée qu'après une transmission réelle (formulation à trancher par la hiérarchie).</div>
 <div class="card"><div class="lbl">Complétude : ${c.ok} / ${c.total}</div><ul class="chkl">${c.items.map(([ok,t,s])=>`<li><span class="dot" style="color:${ok?'var(--green)':'var(--red)'}">${ok?'✓':'✕'}</span><div>${t}${s?`<div style="font-size:11.5px;color:var(--muted)">${s}</div>`:''}</div></li>`).join('')}</ul>
 <p style="font-size:12px;color:var(--muted);margin-top:6px">Version de test : le Word produit est un brouillon simplifié, pas le modèle officiel. Aucune référence légale n'est encore validée.</p></div>`;
}

function render(){
 const v=S.view;
 $('#view').innerHTML=v==='redac'?redac():v==='matiere'?matiere():v==='infraction'?infraction():wizard();
}

/* ── Exports (générés sur l'appareil) ── */
function telecharger(blob,nom){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function exportWord(d){
 const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Constat</title>
 <style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}h3{text-align:center}.sub{text-align:center}.ref{text-align:right}.cit{font-style:italic}.grid2 div{margin-bottom:6px}b{display:block}</style></head>
 <body><p style="color:#B00">BROUILLON D'ESSAI — version de test AppSAC, ne pas utiliser comme constat.</p>${paper(d,true)}</body></html>`;
 telecharger(new Blob(['﻿',html],{type:'application/msword'}),`constat-essai-${d.numero||d.id}.doc`);
}
function exportExcel(){
 if(!window.XLSX){toast('Bibliothèque Excel non chargée');return}
 const rows=drafts.map(d=>{const [y,m,j]=(d.date||'').split('-');const [hh,mm]=(d.heure||'').split(':');const i=INF[d.type]||{};
  return {Initial:'',Numéro:d.numero||'',Nom:MOI,Jour:j||'',Mois:m||'',Année:y||'',Heures:hh||'',Minutes:mm||'',Plaque:(d.plaque||'').toUpperCase(),
   Voiture__Marque:d.marque||'',Ville_Village:d.ville||'',Rue_:d.rue||'',à_prox__opposé_au_:d.qual||'',N_Maison_:d.num||'',
   Nom_2e_constatateur:d.agent2||'',Pluriel_phrase_1:agentsPhrase(d),Abs:d.agent2&&d.abs2?'absent à la clôture':'',
   Infraction:i.titre||d.type,Cloture:fr(d.cloture)};});
 const ws=XLSX.utils.json_to_sheet(rows), wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,ws,'Constats');
 const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
 telecharger(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),`constats-essai-${today()}.xlsx`);
}

/* ── Géolocalisation : seulement sur demande, proposition à valider ── */
function proposerAdresse(){
 if(!navigator.geolocation){S.geo={err:'Position indisponible sur cet appareil.'};render();return}
 toast('Recherche de la position…');
 navigator.geolocation.getCurrentPosition(async pos=>{
  try{
   const {latitude:lat,longitude:lon}=pos.coords;
   const r=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat.toFixed(6)}&lon=${lon.toFixed(6)}&format=json&accept-language=fr&zoom=18`);
   const j=await r.json(); const a=j.address||{};
   S.geo={rue:a.road||a.pedestrian||'',num:a.house_number||'',ville:a.village||a.suburb||a.town||a.city||''};
   if(!S.geo.rue) S.geo={err:'Aucune rue trouvée pour cette position. Saisissez l\'adresse.'};
  }catch(e){S.geo={err:'Service d\'adresse injoignable. Saisissez l\'adresse.'}}
  render();
 },()=>{S.geo={err:'Position refusée ou indisponible.'};render()},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
}

/* ── Événements ── */
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.go)return go(t.dataset.go);
 if(t.dataset.new)return go('wizard',{d:blank(t.dataset.new),step:0,geo:null});
 if(t.dataset.open){const d=drafts.find(x=>String(x.id)===t.dataset.open);if(d)go('wizard',{d:JSON.parse(JSON.stringify(d)),step:4,geo:null});return}
 if(t.dataset.usephoto){const p=S.d.photoInfos[+t.dataset.usephoto];if(p&&p.date){S.d.date=p.date;S.d.heure=p.heure;render();toast('Date et heure reprises de la photo')}return}
 if(t.id==='next')return go('wizard',{step:S.step+1});
 if(t.id==='prev')return go('wizard',{step:S.step-1});
 if(t.id==='geo')return proposerAdresse();
 if(t.id==='geook'){const g=S.geo;Object.assign(S.d,{rue:g.rue,num:g.num||S.d.num});if(g.ville){const v=VILLES.find(x=>x.toLowerCase()===g.ville.toLowerCase());if(v)S.d.ville=v;}S.geo=null;render();return toast('Adresse reprise : vérifiez-la')}
 if(t.id==='fill'){const d=S.d;Object.entries(DEMO).forEach(([k,v])=>{if(!d[k])d[k]=v});if(d.type==='contresens'&&!d.constatLibre)d.constatLibre='Texte d\'essai saisi par l\'agent (exemple fictif).';render();return toast('Champs vides remplis avec des valeurs fictives')}
 if(t.id==='donnenum'){const n=prochainNumero();S.d.numero=String(n).padStart(3,'0');try{localStorage.setItem(K_NUM,String(n+1))}catch(e){}render();return toast('Numéro d\'essai attribué : modifiable dans le champ')}
 if(t.id==='save'){const k=drafts.findIndex(x=>x.id===S.d.id);k>=0?drafts[k]=JSON.parse(JSON.stringify(S.d)):drafts.unshift(JSON.parse(JSON.stringify(S.d)));if(S.d.agent2){try{localStorage.setItem(K_BIN,S.d.agent2)}catch(e){}}saveDrafts();toast('Brouillon enregistré sur cet appareil');go('redac');return}
 if(t.id==='word')return exportWord(S.d);
 if(t.id==='xlsx')return exportExcel();
 if(t.id==='savenum'){const n=parseInt($('#numdep').value,10);if(!(n>0)){toast('Numéro invalide');return}try{localStorage.setItem(K_NUM,String(n))}catch(e){}toast('Prochain numéro : '+n);return}
 if(t.id==='purge'){if(confirm('Effacer tous vos brouillons de test sur cet appareil ?')){drafts=[];saveDrafts();render()}return}
});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k||!S.d)return;
 if(e.target.type==='checkbox'){S.d[k]=e.target.checked;render();return}
 S.d[k]=k==='plaque'?e.target.value.toUpperCase().replace(/\s+/g,''):e.target.value;
 if(k==='agent2'){if(!S.d.agent2)S.d.abs2=false;render()}
});
document.addEventListener('change',async e=>{
 if(e.target.dataset.k==='plaque'){const w=$('#plaqwarn');if(w)w.textContent=(!S.d.plaque||plaqueOk(S.d.plaque))?'':PLAQ_WARN;}
 if(e.target.id==='ph'){
  const files=[...e.target.files]; const infos=[];
  for(const f of files){const dt=await exifDate(f);infos.push({date:dt&&dt.date||'',heure:dt&&dt.heure||'',hash:await sha256(f)});}
  S.d.photoInfos=infos; S.d.nbPhotos=infos.length; if(infos.length) S.d.photos=true;
  const box=$('#phinfo'); if(box) box.innerHTML=photoInfoHtml(S.d);
  toast(`${infos.length} photo(s) analysée(s) sur l'appareil, rien n'est envoyé`);
 }
});

/* ── Démarrage ── */
(async()=>{
 try{const {data:p}=await sb.from('profiles').select('prenom,nom').eq('id',uid).maybeSingle();MOI=[p&&p.prenom,p&&p.nom].filter(Boolean).join(' ')||(user.email||'Agent').split('@')[0];}catch(e){}
 try{const {data}=await sb.rpc('appsac_partenaires');AGENTS=(data||[]).map(a=>typeof a==='string'?a:[a.prenom,a.nom].filter(Boolean).join(' ')).filter(Boolean);}catch(e){}
 render();
})();
render();
};
