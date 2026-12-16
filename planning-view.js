// planning-view.js — affichage du planning hebdomadaire (agent et chef)
// Les plannings sont stockés dans la table config, une ligne par semaine :
//   cle = 'plan_sem_AAAA-MM-JJ' (lundi de la semaine), valeur = JSON (voir LISEZ-MOI-ARCHITECTURE.txt)
(function(){
  const CSS = `
.pv{display:flex;flex-direction:column;gap:12px;font-family:'DM Sans',sans-serif;color:#192438}
.pv-week{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:1px solid #E0D9CE;border-radius:12px;padding:8px 10px}
.pv-week-t{font-size:14px;font-weight:700;text-align:center;flex:1}
.pv-nav{width:32px;height:32px;border-radius:8px;border:1px solid #E0D9CE;background:#fff;color:#192438;font-size:16px;cursor:pointer;font-family:inherit}
.pv-nav[disabled]{opacity:.3;cursor:default}
.pv-days{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.pv-day{border:1px solid #E0D9CE;background:#fff;border-radius:10px;padding:6px 0;text-align:center;cursor:pointer;font-family:inherit;color:#192438}
.pv-day b{display:block;font-size:15px;font-weight:700}
.pv-day span{font-size:11px;color:#9B8E7A;font-weight:600}
.pv-day.on{background:#192438;border-color:#192438;color:#fff}
.pv-day.on span{color:#FFD580}
.pv-day.today:not(.on){border-color:#E8B84B}
.pv-day.off{opacity:.45}
.pv-card{background:#fff;border:1px solid #E0D9CE;border-radius:14px;padding:14px}
.pv-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:10px}
.pv-h1{font-size:15px;font-weight:700}
.pv-h2{font-size:12px;color:#9B8E7A;font-weight:600}
.pv-sec{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#9B8E7A;margin:4px 2px -4px}
.pv-row{display:flex;gap:10px;align-items:stretch;margin-top:6px}
.pv-tm{width:42px;flex-shrink:0;font-size:12px;font-weight:600;color:#9B8E7A;padding-top:9px;text-align:right;font-variant-numeric:tabular-nums}
.pv-b{flex:1;border-radius:10px;padding:8px 11px;display:flex;gap:9px;align-items:flex-start;border-left:3px solid transparent}
.pv-b .ic{width:17px;height:17px;flex-shrink:0;margin-top:1px}
.pv-b-t{font-size:13.5px;font-weight:600;line-height:1.35}
.pv-b-s{font-size:11.5px;margin-top:1px;opacity:.8}
.pv-voiture{background:#FFFBEB;color:#92400E;border-left-color:#D97706}
.pv-pied{background:#F0FDF4;color:#14532D;border-left-color:#15803D}
.pv-velo{background:#F0EBF8;color:#4B3A7A;border-left-color:#6B4FA0}
.pv-redaction{background:#EAF0F8;color:#1E3A5F;border-left-color:#2563A0}
.pv-pause{background:#F5F3EF;color:#6B6152;border-left-color:#C9C0B2}
.pv-autre{background:#F5F3EF;color:#192438;border-left-color:#9B8E7A}
.pv-now{box-shadow:0 0 0 2px #E8B84B}
.pv-now-tag{white-space:nowrap;display:inline-block;font-size:10px;font-weight:700;background:#E8B84B;color:#192438;border-radius:6px;padding:1px 6px;margin-left:6px;vertical-align:1px}
.pv-team{border-top:1px solid #EEE9E1;padding-top:12px;margin-top:12px}
.pv-team:first-of-type{border-top:none;padding-top:0;margin-top:0}
.pv-team-h{display:flex;align-items:center;gap:8px;margin-bottom:2px}
.pv-pill{font-size:11.5px;font-weight:700;background:#192438;color:#FFD580;border-radius:7px;padding:2px 8px;font-variant-numeric:tabular-nums}
.pv-names{font-size:13.5px;font-weight:600}
.pv-me{background:#FFF7E0}
.pv-status{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600}
.pv-status .ic{width:20px;height:20px;color:#9B8E7A}
.pv-wk{display:flex;justify-content:space-between;align-items:center;padding:9px 2px;border-top:1px solid #EEE9E1;font-size:13.5px;cursor:pointer}
.pv-wk:first-of-type{border-top:none}
.pv-wk-r{color:#5F6B7A;font-size:12.5px;text-align:right}
.pv-wk.on{font-weight:700}
.pv-abs{font-size:12.5px;color:#5F6B7A;margin-top:12px;padding-top:10px;border-top:1px solid #EEE9E1;line-height:1.5}
.pv-note{font-size:12.5px;color:#5F6B7A;background:#F5F3EF;border-radius:10px;padding:10px 12px;line-height:1.45}
`;
  const ICON = {
    voiture:'<path d="M5 17h14M6 17v2M18 17v2"/><path d="M4 13l2-5a2 2 0 012-1h8a2 2 0 012 1l2 5v4H4v-4z"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/>',
    pied:'<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6 2.5 2v4M10 12l1.5-4 3.5 2 2 3M11.5 8L8 10v3"/>',
    velo:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3 7h-3M14 6h2"/>',
    redaction:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13 7l4 4"/>',
    pause:'<path d="M5 10h11v4a5 5 0 01-5 5H10a5 5 0 01-5-5v-4z"/><path d="M16 11h1.5a2 2 0 010 4H16M8 3v3M12 3v3"/>',
    autre:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    repos:'<path d="M20 14a8 8 0 01-10-10 8 8 0 1010 10z"/>'
  };
  const ic = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]||ICON.autre}</svg>`;
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
  const JOURS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const dd = iso => { const [y,m,d]=iso.split('-').map(Number); return new Date(y,m-1,d); };
  const isoOf = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const hm = s => s.replace(':','h');
  const mins = s => { const [h,m]=s.split(':').map(Number); return h*60+m; };
  const STATUT_LBL = {CONGE:'Congé',RECUP:'Récupération',FORMATION:'Formation',MALADIE:'Maladie',REPOS:'Repos'};
  const statutLbl = s => STATUT_LBL[norm(s).toUpperCase()] || (s.charAt(0).toUpperCase()+s.slice(1).toLowerCase());

  function injectCss(){
    if(document.getElementById('pv-css')) return;
    const st=document.createElement('style'); st.id='pv-css'; st.textContent=CSS; document.head.appendChild(st);
  }
  function weekTitle(w){
    const a=dd(w.jours[0].date), b=dd(w.jours[w.jours.length-1].date);
    return a.getMonth()===b.getMonth()
      ? `Semaine du ${a.getDate()} au ${b.getDate()} ${MOIS[b.getMonth()]}`
      : `Semaine du ${a.getDate()} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]}`;
  }
  function myTeam(jour, me){
    if(!me) return null;
    for(const e of jour.equipes||[]) if((e.agents||[]).some(a=>norm(a)===me)) return e;
    return null;
  }
  function myStatut(jour, me){
    if(!me) return null;
    const s=jour.statuts||{}; for(const k in s) if(norm(k)===me) return s[k];
    return null;
  }
  function blocsHtml(e, isToday, compact){
    const now=new Date(), n=now.getHours()*60+now.getMinutes();
    return (e.blocs||[]).map(b=>{
      const cur = isToday && n>=mins(b.de) && n<mins(b.a);
      const sub = compact ? '' : `<div class="pv-b-s">jusqu'à ${hm(b.a)}</div>`;
      return `<div class="pv-row"><div class="pv-tm">${hm(b.de)}</div>
        <div class="pv-b pv-${esc(b.type)}${cur?' pv-now':''}">${ic(b.type)}
        <div><div class="pv-b-t">${esc(b.txt)}${cur?'<span class="pv-now-tag">En cours</span>':''}</div>${sub}</div></div></div>`;
    }).join('');
  }
  const teamLbl = e => e.equipe.replace(/^0/,'')

  function render(el, weeks, opts){
    injectCss();
    opts=opts||{};
    const me = norm(opts.prenom||'');
    weeks = (weeks||[]).filter(w=>w&&w.jours&&w.jours.length).sort((a,b)=>a.semaine.localeCompare(b.semaine));
    if(!weeks.length){ el.innerHTML=''; return false; }
    const today=isoOf(new Date());
    let wi = weeks.findIndex(w=>w.jours.some(j=>j.date===today));
    if(wi<0) wi = weeks.findIndex(w=>w.jours[w.jours.length-1].date>=today);
    if(wi<0) wi = weeks.length-1;
    let di = null;

    function draw(){
      const w=weeks[wi];
      if(di===null){ di=w.jours.findIndex(j=>j.date===today); if(di<0) di=0; }
      const j=w.jours[di], isToday=j.date===today, d=dd(j.date);
      const mine=myTeam(j,me);
      let h=`<div class="pv">`;
      h+=`<div class="pv-week"><button class="pv-nav" data-nav="-1" ${wi>0?'':'disabled'} aria-label="Semaine précédente">‹</button>
          <div class="pv-week-t">${weekTitle(w)}</div>
          <button class="pv-nav" data-nav="1" ${wi<weeks.length-1?'':'disabled'} aria-label="Semaine suivante">›</button></div>`;
      h+=`<div class="pv-days">`+w.jours.map((x,i)=>{
        const xd=dd(x.date), off = false;
        return `<button class="pv-day${i===di?' on':''}${x.date===today?' today':''}${off?' off':''}" data-day="${i}">
          <span>${JOURS[xd.getDay()].slice(0,2)}</span><b>${xd.getDate()}</b></button>`;
      }).join('')+`</div>`;

      const dayTitle=`${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
      if(mine){
        const autres=mine.agents.filter(a=>norm(a)!==me);
        h+=`<div class="pv-sec">Ma journée</div><div class="pv-card"><div class="pv-h"><div class="pv-h1">${dayTitle}</div>
          <div class="pv-h2">Équipe ${esc(teamLbl(mine))} · ${autres.length?'avec '+esc(autres.join(', ')):'seul'}</div></div>
          ${blocsHtml(mine,isToday,false)}</div>`;
      }
      h+=`<div class="pv-sec">${mine?'Toute l\'équipe':dayTitle}</div><div class="pv-card">`;
      const eqs=(j.equipes||[]).slice().sort((a,b)=>a.equipe.localeCompare(b.equipe));
      if(!eqs.length) h+=`<div class="pv-note">Aucune équipe prévue ce jour.</div>`;
      eqs.forEach(e=>{
        const isMine = e===mine;
        h+=`<div class="pv-team"><div class="pv-team-h"><span class="pv-pill">${esc(teamLbl(e))}</span>
          <span class="pv-names">${esc((e.agents||[]).join(', '))}</span></div>
          ${isMine?'<div class="pv-note" style="margin-top:6px">Ton équipe : détail dans « Ma journée ».</div>':blocsHtml(e,isToday,true)}</div>`;
      });
      if(j.note) h+=`<div class="pv-note" style="margin-top:10px">${esc(j.note)}</div>`;
      h+=`</div></div>`;
      el.innerHTML=h;
      el.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{di=+b.dataset.day;draw();});
      el.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{ if(b.disabled) return; wi+=+b.dataset.nav; di=0; draw(); });
    }
    draw();
    return weekTitle(weeks[wi]);
  }

  // Charge les semaines publiées (table config, clés plan_sem_*)
  async function load(sb){
    const r = await sb.from('config').select('cle,valeur').like('cle','plan_sem_%');
    if(r.error) throw r.error;
    const out=[];
    (r.data||[]).forEach(x=>{ try{ const v=JSON.parse(x.valeur); if(v&&v.jours) out.push(v); }catch(e){} });
    return out;
  }
  window.PlanningView = {render, load, injectCss};
})();

// ── HORAIRES (grille du mois) ──
// cle = 'hor_mois_AAAA-MM', valeur = {mois, agents:[...], jours:[{date, h:{Prenom:'07.00 - 15.21' | 'CONGE' ...}}]}
(function(){
  const PV = window.PlanningView;
  const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const JOURS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const dd = iso => { const [y,m,d]=iso.split('-').map(Number); return new Date(y,m-1,d); };
  const isoOf = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const CSS2 = `
.hv-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 2px;border-top:1px solid #EEE9E1;cursor:pointer}
.hv-row:first-of-type{border-top:none}
.hv-d{font-size:13.5px;font-weight:600}
.hv-d small{display:block;font-size:11.5px;color:#9B8E7A;font-weight:600}
.hv-v{font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;text-align:right}
.hv-chip{font-size:12px;font-weight:700;border-radius:7px;padding:3px 9px}
.hv-c-conge{background:#F0FDF4;color:#15803D}
.hv-c-recup{background:#EAF0F8;color:#2563A0}
.hv-c-autre{background:#F0EBF8;color:#6B4FA0}
.hv-c-repos{background:#F5F3EF;color:#9B8E7A}
.hv-today{background:#FFF7E0;border-radius:10px;padding-left:8px;padding-right:8px}
.hv-past{opacity:.5}
.hv-team{margin:2px 0 8px;padding:6px 10px;background:#F9F7F3;border-radius:10px}
.hv-t{display:flex;justify-content:space-between;font-size:13px;padding:5px 0;border-top:1px solid #EEE9E1}
.hv-t:first-child{border-top:none}
.hv-t b{font-weight:600}
.hv-ics{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:none;border-radius:12px;padding:12px 14px;background:#4B3A9A;color:#fff;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer}
.hv-ics:active{opacity:.85}
.hv-ics-s{font-size:11.5px;color:#9B8E7A;text-align:center;margin-top:-6px}
`;
  function css(){ if(document.getElementById('hv-css')) return; const st=document.createElement('style'); st.id='hv-css'; st.textContent=CSS2; document.head.appendChild(st); }
  const RX=/(\d{1,2})[.:h](\d{2})\s*-\s*(\d{1,2})[.:h](\d{2})/;
  function fmt(v){
    v=String(v||'').replace(/\*/g,'').trim();
    if(!v) return {html:'<span class="hv-chip hv-c-repos">Repos</span>', work:false};
    const m=v.match(RX);
    if(m) return {html:`${m[1].padStart(2,'0')}h${m[2]} – ${m[3].padStart(2,'0')}h${m[4]}`, work:true};
    const n=norm(v), lbl = n==='conge'?'Congé':n==='recup'?'Récup':v.charAt(0).toUpperCase()+v.slice(1).toLowerCase();
    const c = n==='conge'?'conge':n==='recup'?'recup':'autre';
    return {html:`<span class="hv-chip hv-c-${c}">${esc(lbl)}</span>`, work:false};
  }
  // ── Export vers l'agenda (fichier .ics, heure de Bruxelles) ──
  // Un événement par jour de service à partir d'aujourd'hui. L'UID est stable (date + prénom) :
  // réimporter après une modification de la grille met l'événement à jour au lieu de le dupliquer
  // (selon l'application d'agenda).
  const VTZ=['BEGIN:VTIMEZONE','TZID:Europe/Brussels',
    'BEGIN:DAYLIGHT','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','DTSTART:19700329T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','END:DAYLIGHT',
    'BEGIN:STANDARD','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','DTSTART:19701025T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','END:STANDARD',
    'END:VTIMEZONE'];
  const icsTxt = s => String(s).replace(/[\\;,]/g,c=>'\\'+c).replace(/\r?\n/g,'\\n');
  const icsDt = (iso,h,mi) => iso.replace(/-/g,'')+'T'+String(h).padStart(2,'0')+String(mi).padStart(2,'0')+'00';
  function buildIcs(map, who, from){
    const now=new Date(), stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AppSac//Horaires//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:AppSac – Horaires', ...VTZ];
    let n=0;
    Object.keys(map).sort().filter(iso=>iso>=from).forEach(iso=>{
      const v=String(map[iso][who]||'').replace(/\*/g,'').trim(), m=v.match(RX);
      if(!m) return;
      const h1=+m[1], m1=+m[2], h2=+m[3], m2=+m[4];
      let fin=iso; // service qui passe minuit : fin le lendemain
      if(h2*60+m2 <= h1*60+m1){ const d=dd(iso); d.setDate(d.getDate()+1); fin=isoOf(d); }
      L.push('BEGIN:VEVENT',
        'UID:appsac-hor-'+iso+'-'+norm(who).replace(/[^a-z0-9]/g,'')+'@appsac.be',
        'DTSTAMP:'+stamp,
        'DTSTART;TZID=Europe/Brussels:'+icsDt(iso,h1,m1),
        'DTEND;TZID=Europe/Brussels:'+icsDt(fin,h2,m2),
        'SUMMARY:'+icsTxt('Service SAC'),
        'DESCRIPTION:'+icsTxt('Horaire publié dans AppSac : '+String(h1).padStart(2,'0')+'h'+m[2]+' – '+String(h2).padStart(2,'0')+'h'+m[4]),
        'TRANSP:OPAQUE','END:VEVENT');
      n++;
    });
    L.push('END:VCALENDAR');
    // lignes de 75 octets maximum (RFC 5545) : repli simple sur les caractères
    const out=L.map(l=>{ if(l.length<=73) return l; const p=[]; for(let i=0;i<l.length;i+=73) p.push((i?' ':'')+l.slice(i,i+73)); return p.join('\r\n'); });
    return {txt:out.join('\r\n')+'\r\n', n};
  }
  async function exportIcs(map, who, from){
    const {txt,n}=buildIcs(map, who, from);
    if(!n){ alert('Aucun service à venir dans la grille publiée.'); return; }
    const name='horaires-appsac.ics';
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
    const standalone=(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    // iPhone en appli installée : le téléchargement direct ne s'ouvre pas, on passe par le menu Partager
    if(ios && standalone && navigator.canShare){
      try{
        const f=new File([txt], name, {type:'text/calendar'});
        if(navigator.canShare({files:[f]})){ await navigator.share({files:[f], title:'Mes horaires AppSac'}); return; }
      }catch(e){ if(e && e.name==='AbortError') return; }
    }
    if(ios){ // Safari ouvre directement « Ajouter au calendrier »
      location.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(txt); return;
    }
    const url=URL.createObjectURL(new Blob([txt],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 10000);
  }
  function render(el, docs, opts){
    PV.injectCss(); // style commun (cartes, navigation)
    css(); opts=opts||{};
    const me=norm(opts.prenom||'');
    // fusion de toutes les grilles en une liste de jours
    const map={}, agents=[];
    (docs||[]).sort((a,b)=>String(a.mois).localeCompare(String(b.mois))).forEach(doc=>{
      (doc.agents||[]).forEach(a=>{ if(!agents.includes(a)) agents.push(a); });
      (doc.jours||[]).forEach(j=>{ map[j.date]=Object.assign({}, map[j.date]||{}, j.h||{}); });
    });
    const dates=Object.keys(map).sort();
    if(!dates.length){ el.innerHTML=''; return false; }
    // regroupement par semaine (lundi)
    const weeks=[]; let cur=null;
    dates.forEach(iso=>{ const d=dd(iso); const mon=new Date(d); mon.setDate(d.getDate()-((d.getDay()+6)%7)); const k=isoOf(mon);
      if(!cur||cur.k!==k){ cur={k,days:[]}; weeks.push(cur); } cur.days.push(iso); });
    const today=isoOf(new Date());
    let wi=weeks.findIndex(w=>w.days[w.days.length-1]>=today); if(wi<0) wi=weeks.length-1;
    const meKey = me && agents.find(a=>norm(a)===me);
    let open = meKey ? null : today;
    function title(w){ const a=dd(w.days[0]), b=dd(w.days[w.days.length-1]);
      return a.getMonth()===b.getMonth()?`Semaine du ${a.getDate()} au ${b.getDate()} ${MOIS[b.getMonth()]}`:`Semaine du ${a.getDate()} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]}`; }
    function team(iso){
      return `<div class="hv-team">`+agents.map(a=>`<div class="hv-t"><b>${esc(a)}</b><span>${fmt(map[iso][a]).html}</span></div>`).join('')+`</div>`;
    }
    function draw(){
      const w=weeks[wi];
      let h=`<div class="pv"><div class="pv-week"><button class="pv-nav" data-nav="-1" ${wi>0?'':'disabled'} aria-label="Semaine précédente">‹</button>
        <div class="pv-week-t">${title(w)}</div><button class="pv-nav" data-nav="1" ${wi<weeks.length-1?'':'disabled'} aria-label="Semaine suivante">›</button></div>`;
      h+=`<div class="pv-sec">${meKey?'Mes horaires':'Horaires de l\'équipe'}</div><div class="pv-card">`;
      w.days.forEach(iso=>{
        const d=dd(iso), cls=(iso===today?' hv-today':'')+(iso<today?' hv-past':'');
        const right = meKey ? fmt(map[iso][meKey]).html
          : `<span class="pv-h2">${agents.filter(a=>fmt(map[iso][a]).work).length} en service</span>`;
        h+=`<div class="hv-row${cls}" data-d="${iso}"><div class="hv-d">${JOURS[d.getDay()]} ${d.getDate()}<small>${iso===today?'Aujourd\'hui':MOIS[d.getMonth()]}</small></div><div class="hv-v">${right}</div></div>`;
        if(open===iso) h+=team(iso);
      });
      h+=`</div>`;
      if(meKey){
        const nb=dates.filter(x=>x>=today && fmt(map[x][meKey]).work).length;
        if(nb) h+=`<button class="hv-ics" data-ics="1">📅 Ajouter mes horaires à mon agenda</button><div class="hv-ics-s">${nb} service${nb>1?'s':''} à venir, à partir d'aujourd'hui</div>`;
        h+=`<div class="pv-note">Touche un jour pour voir les horaires de toute l'équipe.</div>`;
      }
      h+=`</div>`;
      el.innerHTML=h;
      el.querySelectorAll('[data-d]').forEach(r=>r.onclick=()=>{ open = open===r.dataset.d?null:r.dataset.d; draw(); });
      el.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{ if(b.disabled) return; wi+=+b.dataset.nav; draw(); });
      const bi=el.querySelector('[data-ics]'); if(bi) bi.onclick=()=>exportIcs(map, meKey, today);
    }
    draw();
    return title(weeks[wi]);
  }
  async function load(sb){
    const r=await sb.from('config').select('cle,valeur').like('cle','hor_mois_%');
    if(r.error) throw r.error;
    const out=[]; (r.data||[]).forEach(x=>{ try{ const v=JSON.parse(x.valeur); if(v&&v.jours) out.push(v); }catch(e){} });
    return out;
  }
  // Vue d'un seul jour (par défaut aujourd'hui) : en service / absents / repos
  function renderJour(el, docs, iso){
    PV.injectCss(); css();
    iso = iso || isoOf(new Date());
    const h={}, agents=[];
    (docs||[]).sort((a,b)=>String(a.mois).localeCompare(String(b.mois))).forEach(doc=>{
      (doc.agents||[]).forEach(a=>{ if(!agents.includes(a)) agents.push(a); });
      (doc.jours||[]).forEach(j=>{ if(j.date===iso) Object.assign(h, j.h||{}); });
    });
    if(!agents.length || !(docs||[]).some(d=>(d.jours||[]).some(j=>j.date===iso))){ el.innerHTML=''; return false; }
    const d=dd(iso), serv=[], abs=[], repos=[];
    agents.forEach(a=>{
      const v=String(h[a]||'').replace(/\*/g,'').trim(), m=v.match(RX);
      if(m) serv.push({a, de:m[1].padStart(2,'0')+'h'+m[2], k:+m[1]*60+ +m[2], html:fmt(v).html});
      else if(v) abs.push({a, html:fmt(v).html}); else repos.push(a);
    });
    serv.sort((x,y)=>x.k-y.k||x.a.localeCompare(y.a));
    let out=`<div class="pv"><div class="pv-week"><div class="pv-week-t">${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}</div></div>`;
    out+=`<div class="pv-sec">En service (${serv.length})</div><div class="pv-card">`+
      (serv.length?serv.map(x=>`<div class="hv-t"><b>${esc(x.a)}</b><span>${x.html}</span></div>`).join(''):'<div class="pv-note">Personne en service.</div>')+`</div>`;
    if(abs.length) out+=`<div class="pv-sec">Absents</div><div class="pv-card">`+abs.map(x=>`<div class="hv-t"><b>${esc(x.a)}</b><span>${x.html}</span></div>`).join('')+`</div>`;
    if(repos.length) out+=`<div class="pv-note">Repos : ${repos.map(esc).join(', ')}</div>`;
    el.innerHTML=out+`</div>`;
    return true;
  }
  // Vue semaine (pool) : chaque jour, qui est en service et à quelle heure, et qui est absent
  function renderSemaine(el, docs){
    PV.injectCss(); css();
    const map={}, agents=[];
    (docs||[]).sort((a,b)=>String(a.mois).localeCompare(String(b.mois))).forEach(doc=>{
      (doc.agents||[]).forEach(a=>{ if(!agents.includes(a)) agents.push(a); });
      (doc.jours||[]).forEach(j=>{ map[j.date]=Object.assign({}, map[j.date]||{}, j.h||{}); });
    });
    const dates=Object.keys(map).sort();
    if(!dates.length){ el.innerHTML=''; return false; }
    const weeks=[]; let cur=null;
    dates.forEach(iso=>{ const d=dd(iso); const mon=new Date(d); mon.setDate(d.getDate()-((d.getDay()+6)%7)); const k=isoOf(mon);
      if(!cur||cur.k!==k){ cur={k,days:[]}; weeks.push(cur); } cur.days.push(iso); });
    const today=isoOf(new Date());
    let wi=weeks.findIndex(w=>w.days[w.days.length-1]>=today); if(wi<0) wi=weeks.length-1;
    function title(w){ const a=dd(w.days[0]), b=dd(w.days[w.days.length-1]);
      return a.getMonth()===b.getMonth()?`Semaine du ${a.getDate()} au ${b.getDate()} ${MOIS[b.getMonth()]}`:`Semaine du ${a.getDate()} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]}`; }
    function draw(){
      const w=weeks[wi];
      let h=`<div class="pv"><div class="pv-week"><button class="pv-nav" data-nav="-1" ${wi>0?'':'disabled'} aria-label="Semaine précédente">‹</button>
        <div class="pv-week-t">${title(w)}</div><button class="pv-nav" data-nav="1" ${wi<weeks.length-1?'':'disabled'} aria-label="Semaine suivante">›</button></div>`;
      w.days.forEach(iso=>{
        const d=dd(iso), serv=[], abs=[];
        agents.forEach(a=>{
          const v=String(map[iso][a]||'').replace(/\*/g,'').trim(), m=v.match(RX);
          if(m) serv.push({a, k:+m[1]*60+ +m[2], html:fmt(v).html}); else if(v) abs.push({a, html:fmt(v).html});
        });
        serv.sort((x,y)=>x.k-y.k||x.a.localeCompare(y.a));
        h+=`<div class="pv-card${iso===today?' hv-today':''}" style="${iso<today?'opacity:.55;':''}">
          <div class="pv-h"><div class="pv-h1">${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}${iso===today?' · aujourd\'hui':''}</div><div class="pv-h2">${serv.length} en service</div></div>`+
          (serv.length?serv.map(x=>`<div class="hv-t"><b>${esc(x.a)}</b><span>${x.html}</span></div>`).join(''):'<div class="pv-note">Personne en service.</div>')+
          (abs.length?`<div class="pv-abs" style="margin-top:8px;padding-top:8px">Absents : ${abs.map(x=>esc(x.a)+' '+x.html).join(' ')}</div>`:'')+
          `</div>`;
      });
      el.innerHTML=h+`</div>`;
      el.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{ if(b.disabled) return; wi+=+b.dataset.nav; draw(); });
    }
    draw(); return true;
  }
  window.HorairesView={render, renderJour, renderSemaine, load, buildIcs};
})();
