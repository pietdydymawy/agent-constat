// appsac-db.js — accès aux tables signalements / missions de la vraie base AppSac
// (une ligne par signalement, une ligne par mission, validations dans mission_validations)
window.AppDB = function(sb){
  let _ctx = null;
  async function ctx(){
    if(_ctx) return _ctx;
    const {data:{user}} = await sb.auth.getUser();
    let org=null;
    if(user){
      const {data:p} = await sb.from('profiles').select('org_id').eq('id',user.id).maybeSingle();
      org = p && p.org_id || null;
    }
    _ctx = {uid:user?user.id:null, org};
    return _ctx;
  }
  const chk = r => { if(r.error) throw r.error; return r.data; };

  // Notification sur les téléphones (via /api/notify). Ne bloque jamais l'enregistrement.
  async function notifyPush(payload){
    try{
      const s = (await sb.auth.getSession()).data.session; if(!s) return;
      fetch('/api/notify',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.access_token},body:JSON.stringify(payload),keepalive:true}).catch(()=>{});
    }catch(e){}
  }

  // ── SIGNALEMENTS ──
  const sigFromRow = r => ({
    id:r.id, addr:r.adresse||'', desc:r.description||'', photo:r.photo_url||null,
    photos:(Array.isArray(r.photos)&&r.photos.length)?r.photos:(r.photo_url?[r.photo_url]:[]),
    lat:r.lat!=null?Number(r.lat):null, lng:r.lng!=null?Number(r.lng):null,
    agentNom:r.agent_nom||'', heure:r.heure||'', dateLabel:r.date_label||'',
    statut:r.statut||'en_attente', fouillePar:r.fouille_par||null,
    fouilleHeure:r.fouille_heure||null, fouilleDate:r.fouille_date||null, fouilleCommentaire:r.fouille_commentaire||'',
    source:r.source||'', _dayKey:r.day_key
  });
  const sig = {
    async load(dayKey){
      const r = await sb.from('signalements').select('*').eq('day_key',dayKey).order('id',{ascending:true});
      return (chk(r)||[]).map(sigFromRow);
    },
    async add(dayKey, it){
      const c = await ctx();
      const row = {
        id: it.id || (Date.now()*1000 + Math.floor(Math.random()*1000)),
        org_id:c.org, agent_id:c.uid, agent_nom:it.agentNom||'?', day_key:dayKey,
        date_label:it.dateLabel||'', heure:it.heure||'', adresse:it.addr,
        description:it.desc||'', photo_url:it.photo||(it.photos&&it.photos[0])||null, statut:it.statut||'en_attente',
        source:it.source||null
      };
      const extra = {};
      if (it.photos && it.photos.length > 1) extra.photos = it.photos;
      if (it.lat != null && it.lng != null) { extra.lat = it.lat; extra.lng = it.lng; }
      let r = await sb.from('signalements').insert(Object.assign({}, row, extra));
      if (r.error && Object.keys(extra).length && /column|schema cache/i.test(r.error.message||'')) {
        r = await sb.from('signalements').insert(row);   // SQL-55 pas encore lancé : 1re photo seulement, sans GPS
      }
      chk(r);
      notifyPush({type:'signalement', adresse:it.addr});
    },
    async patch(id, f){
      const u={};
      if('addr' in f) u.adresse=f.addr;
      if('desc' in f) u.description=f.desc;
      if('statut' in f) u.statut=f.statut;
      if('fouillePar' in f) u.fouille_par=f.fouillePar;
      if('fouilleHeure' in f) u.fouille_heure=f.fouilleHeure;
      if('fouilleDate' in f) u.fouille_date=f.fouilleDate;
      if('photo' in f) u.photo_url=f.photo;
      if('fouilleCommentaire' in f) u.fouille_commentaire=f.fouilleCommentaire||null;
      const r1 = await sb.from('signalements').update(u).eq('id',id);
      if(r1.error && 'fouille_commentaire' in u && /column|schema cache/i.test(r1.error.message||'')){
        delete u.fouille_commentaire;   // SQL-31 pas encore lancé : on enregistre le statut sans commentaire
        chk(await sb.from('signalements').update(u).eq('id',id));
        return;
      }
      chk(r1);
    },
    async remove(id){ chk(await sb.from('signalements').delete().eq('id',id)); },
    async removeChefDay(dayKey){ chk(await sb.from('signalements').delete().eq('day_key',dayKey).eq('source','chef')); }
  };

  // ── MISSIONS ──
  const dk = ()=>{const d=new Date();return `${d.getFullYear()}_${String(d.getMonth()+1).padStart(2,'0')}_${String(d.getDate()).padStart(2,'0')}`;};
  const mis = {
    async list(opts){
      opts=opts||{};
      let q = sb.from('missions').select('*').order('cree_le',{ascending:true});
      if(!opts.withArchived) q=q.eq('archivee',false);
      const rows = chk(await q)||[];
      const ids = rows.map(r=>r.id);
      let vals=[];
      if(ids.length){
        const v = await sb.from('mission_validations').select('*').in('mission_id',ids);
        vals = v.error?[]:(v.data||[]);
      }
      return rows.map(r=>{
        const validations={}, comments={};
        vals.filter(x=>x.mission_id===r.id).forEach(x=>{
          (validations[x.day_key]=validations[x.day_key]||{})[x.agent_nom]=x.heure||'';
          if(x.commentaire) comments[x.agent_nom]=x.commentaire;
        });
        const valList = vals.filter(x=>x.mission_id===r.id).map(x=>({
          agent:x.agent_nom, dayKey:x.day_key, heure:x.heure||'', commentaire:x.commentaire||'',
          photo:x.photo||null, valideLe:x.valide_le||null
        })).sort((a,b)=>String(b.valideLe||b.dayKey+' '+b.heure).localeCompare(String(a.valideLe||a.dayKey+' '+a.heure)));
        return {id:r.id,titre:r.titre,desc:r.description||'',cible:r.cible||'tous',dateFin:r.date_fin||'',
          type:r.type,source:r.source,archivee:r.archivee,creeLe:r.cree_le,validations,comments,valList,
          // mission « unique » : dès qu'un agent la valide, elle est terminée pour tout le monde
          terminee:(r.type!=='perm'&&r.type!=='plan'&&valList.length>0)};
      });
    },
    async add(m){
      const c = await ctx();
      const id = Date.now().toString();
      chk(await sb.from('missions').insert({
        id, org_id:c.org, created_by:c.uid, titre:m.titre, description:m.desc||'',
        cible:m.cible||'tous', date_fin:m.dateFin||null, type:m.type||'unique',
        source:m.source||'chef', archivee:false, photo_requise:false,
        cree_le:new Date().toISOString()
      }));
      notifyPush({type:'mission', titre:m.titre, cible:m.cible||'tous'});
      return id;
    },
    async archive(id){ chk(await sb.from('missions').update({archivee:true}).eq('id',id)); },
    async validate(id, agent, heure, comment, photo){
      const base = {mission_id:String(id), day_key:dk(), agent_nom:agent, heure, commentaire:comment||null};
      const r1 = await sb.from('mission_validations').upsert(
        Object.assign({}, base, {photo:photo||null, valide_le:new Date().toISOString()}),
        {onConflict:'mission_id,day_key,agent_nom'});
      if(r1.error && /column|schema cache/i.test(r1.error.message||'')){
        // SQL-29 pas encore lancé : on valide quand même, sans photo ni horodatage complet
        chk(await sb.from('mission_validations').upsert(base,{onConflict:'mission_id,day_key,agent_nom'}));
        return {sansPhoto:true};
      }
      chk(r1);
      return {};
    }
  };

  // ── CONFIG (planning / horaires) : table config(cle, valeur texte JSON, org_id) ──
  const cfg = {
    async get(cle){
      const r = await sb.from('config').select('valeur').eq('cle',cle).order('updated_at',{ascending:false}).limit(1);
      const rows = chk(r)||[];
      if(!rows.length||!rows[0].valeur) return null;
      try{ return JSON.parse(rows[0].valeur); }catch(e){ return {html:rows[0].valeur}; }
    },
    async set(cle, obj){
      const c = await ctx();
      const valeur = JSON.stringify(obj);
      const ex = chk(await sb.from('config').select('cle').eq('cle',cle).limit(1))||[];
      if(ex.length) chk(await sb.from('config').update({valeur,updated_at:new Date().toISOString()}).eq('cle',cle));
      else chk(await sb.from('config').insert({cle,valeur,org_id:c.org,updated_at:new Date().toISOString()}));
    }
  };

  // ── DÉPÔTS FOUILLÉS (table depots) ──
  const depot = {
    async add(it){
      const c = await ctx();
      const row = {
        org_id:c.org, agent_id:c.uid, agent_nom:it.agentNom, binome_key:it.binome||it.agentNom,
        day_key:dk(), adresse:it.addr, heure:it.heure, envoye:false
      };
      const n = it.sacs||{};
      const sacs = {sacs_c:n.sacsC||0, docs_c:n.docsC||0, sacs_nc:n.sacsNC||0, docs_nc:n.docsNC||0};
      let r = await sb.from('depots').insert({...row, deja_signale:!!it.deja, ...sacs}).select('id').maybeSingle();
      // colonnes des sacs absentes (SQL-52 pas encore lancé) : on enregistre quand même le dépôt
      if(r.error && /sacs_c|docs_c|sacs_nc|docs_nc/.test(r.error.message||'')) r = await sb.from('depots').insert({...row, deja_signale:!!it.deja}).select('id').maybeSingle();
      // colonne deja_signale absente (SQL-33 pas encore lancé)
      if(r.error && /deja_signale/.test(r.error.message||'')) r = await sb.from('depots').insert(row).select('id').maybeSingle();
      return chk(r) && r.data.id;
    },
    // dépôts du jour de mon binôme (et les miens), via la fonction sécurisée appsac_depots_binome
    async binome(){
      const r = await sb.rpc('appsac_depots_binome',{p_day:dk()});
      if(r.error) throw r.error;
      return r.data||[];
    },
    // retirerArchive = true pour une erreur de saisie (le dépôt sort aussi des points noirs) ;
    // « Vider la liste » appelle remove(id) sans ce paramètre : l'archive est conservée
    // vide la liste du jour du binôme (mes dépôts + ceux de mon partenaire), via la fonction sécurisée (SQL-45)
    async viderBinome(ids){
      const r = await sb.rpc('appsac_vider_depots_binome',{p_day:dk(), p_ids:ids.map(String)});
      if(r.error) throw r.error;
      return r.data;
    },
    async remove(id, retirerArchive){
      chk(await sb.from('depots').delete().eq('id',id));
      if(retirerArchive) await sb.from('depots_archive').delete().eq('depot_id',String(id));
    }
  };
  return {ctx, sig, mis, cfg, depot, dayKey:dk};
};

// ── Photos : un appui ouvre la photo en grand (toutes les pages qui chargent ce fichier) ──
(function(){
  if (window.__appsacPhotoGrand) return; window.__appsacPhotoGrand = true;
  let ov = null, img = null, zoom = false;
  function fermer(depuisRetour){
    if (!ov || ov.style.display === 'none') return;
    ov.style.display = 'none'; img.src = ''; document.body.style.overflow = '';
    if (!depuisRetour && history.state && history.state.appsacPhoto) history.back();
  }
  function creer(){
    ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,14,24,.94);display:none;overflow:auto;-webkit-overflow-scrolling:touch;';
    ov.innerHTML = '<button type="button" aria-label="Fermer" style="position:fixed;top:12px;right:12px;z-index:2;width:44px;height:44px;border-radius:50%;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:26px;line-height:44px;cursor:pointer;">×</button>'
      + '<div style="min-height:100%;display:flex;align-items:center;justify-content:center;"><img alt="Photo" style="display:block;max-width:100vw;max-height:100vh;object-fit:contain;cursor:zoom-in;"></div>'
      + '<div style="position:fixed;bottom:12px;left:0;right:0;text-align:center;color:rgba(255,255,255,.6);font:12px sans-serif;pointer-events:none;">Touche la photo pour zoomer · ailleurs pour fermer</div>';
    img = ov.querySelector('img');
    ov.querySelector('button').onclick = e => { e.stopPropagation(); fermer(); };
    ov.addEventListener('click', e => { if (e.target !== img) fermer(); });
    img.addEventListener('click', e => {
      e.stopPropagation(); zoom = !zoom;
      img.style.maxWidth = zoom ? 'none' : '100vw'; img.style.maxHeight = zoom ? 'none' : '100vh';
      img.style.width = zoom ? (img.naturalWidth > innerWidth * 2 ? innerWidth * 2.2 + 'px' : img.naturalWidth * 1.6 + 'px') : '';
      img.style.cursor = zoom ? 'zoom-out' : 'zoom-in';
    });
    document.body.appendChild(ov);
    addEventListener('popstate', () => fermer(true));
    addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  }
  function ouvrir(src){
    if (!ov) creer();
    zoom = false; img.style.cssText = 'display:block;max-width:100vw;max-height:100vh;object-fit:contain;cursor:zoom-in;';
    img.src = src; ov.style.display = 'block'; ov.scrollTop = 0; document.body.style.overflow = 'hidden';
    try { history.pushState({ appsacPhoto: 1 }, ''); } catch(_) {}
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if (!t || t.tagName !== 'IMG' || (ov && ov.contains(t))) return;
    if (t.closest('a, button, .leaflet-container, header, nav, [data-pas-grand]')) return;
    const r = t.getBoundingClientRect();
    if (r.width < 80 || r.height < 50 || !t.currentSrc && !t.src) return;   // logos, icônes
    e.preventDefault(); e.stopPropagation();
    ouvrir(t.currentSrc || t.src);
  }, true);
  const st = document.createElement('style');
  st.textContent = 'img[src^="data:image"],img[src*="/storage/"],img[src^="blob:"]{cursor:zoom-in}';
  (document.head || document.documentElement).appendChild(st);
})();

// ── Galerie de photos d'un signalement (1 grande photo, ou une rangée de vignettes si plusieurs) ──
window.AppPhotos = {
  html(liste, hauteur){
    liste = (liste||[]).filter(Boolean); hauteur = hauteur || 120;
    if (!liste.length) return '';
    if (liste.length === 1) return '<img src="'+liste[0]+'" style="width:100%;border-radius:10px;margin-top:8px;max-height:'+hauteur+'px;object-fit:cover">';
    return '<div style="display:flex;gap:6px;overflow-x:auto;margin-top:8px;padding-bottom:2px;-webkit-overflow-scrolling:touch">'
      + liste.map(src => '<img src="'+src+'" style="flex:0 0 auto;width:'+Math.round(hauteur*1.25)+'px;height:'+hauteur+'px;object-fit:cover;border-radius:10px">').join('')
      + '</div><div style="font-size:11px;color:#9B8E7A;margin-top:3px">📷 '+liste.length+' photos · touche pour agrandir</div>';
  }
};

// ── Liste « suite » : l'équipe a-t-elle déjà envoyé (et vidé) une liste aujourd'hui ? ──
// Vrai si l'archive contient un dépôt d'aujourd'hui d'un des agents, qui n'est plus dans la liste en cours.
window.AppSuite = async function(sb, noms, idsEnCours){
  try {
    const n = x => String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().split(/\s+/)[0];
    const prenoms = new Set((noms||[]).filter(Boolean).map(n));
    if (!prenoms.size) return false;
    const d = new Date(); d.setHours(0,0,0,0);
    const { data, error } = await sb.from('depots_archive').select('depot_id, agent_nom').gte('created_at', d.toISOString()).limit(1000);
    if (error || !data) return false;
    const enCours = new Set((idsEnCours||[]).map(String));
    return data.some(r => prenoms.has(n(r.agent_nom)) && !enCours.has(String(r.depot_id)));
  } catch(e) { return false; }
};
