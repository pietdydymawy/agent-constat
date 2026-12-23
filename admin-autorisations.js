// admin-autorisations.js — onglet « Autorisations » de admin.html (permissions complémentaires, SQL-35).
// Affiché seulement si la base confirme la permission « gestion_autorisations ».
// Toutes les opérations passent par des fonctions SQL qui revérifient les droits :
// cet écran n'est qu'une interface, il ne décide de rien.
(function(){
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let sbRef = null, moiId = null, catalogue = [];

  async function initAutorisations(sb, userId){
    sbRef = sb; moiId = userId;
    try{
      // Lien « Rédaction » dans les interfaces (après Agent terrain)
      if(window.AppSacPerms && await AppSacPerms.accesRedaction(sb)){
        const agentLink = document.querySelector('.sidebar-nav a[href="agent.html"]');
        if(agentLink && !document.querySelector('.sidebar-nav a[href="redaction.html"]')){
          const a = document.createElement('a');
          a.className = 'nav-item'; a.href = 'redaction.html';
          a.innerHTML = '<svg class="nic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5 M9 13h6 M9 17h4"/></svg> Rédaction';
          agentLink.after(a);
        }
      }
      if(!window.AppSacPerms || !(await AppSacPerms.a(sb, 'gestion_autorisations'))) return;
      construire();
    }catch(e){ /* silencieux */ }
  }

  function construire(){
    const params = document.getElementById('nav-params');
    if(!params || document.getElementById('nav-autorisations')) return;
    const nav = document.createElement('button');
    nav.className = 'nav-item'; nav.id = 'nav-autorisations';
    nav.innerHTML = '<svg class="nic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg> Autorisations';
    nav.onclick = () => window.showSection('autorisations');
    params.after(nav);

    const sec = document.createElement('div');
    sec.id = 'section-autorisations';
    sec.style.cssText = 'display:none;padding:32px 24px;';
    sec.innerHTML =
      '<div style="font-size:20px;font-weight:800;color:#1A2332;margin-bottom:4px">Autorisations complémentaires</div>'+
      '<div style="font-size:13px;color:#8A8070;margin-bottom:18px">S\'ajoutent au rôle principal sans le modifier. Gérer les autorisations ne donne accès à aucun constat. Vous ne pouvez pas modifier vos propres autorisations.</div>'+
      '<div id="aut-msg" style="display:none;margin-bottom:14px;padding:10px 14px;border-radius:10px;font-size:13px"></div>'+
      '<div style="background:#fff;border:1px solid #E0DDD5;border-radius:14px;margin-bottom:18px">'+
        '<div style="padding:14px 18px;border-bottom:1px solid #E0DDD5;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#8A8070">Bénéficiaires actuels — Constatateur développeur</div>'+
        '<div id="aut-benef" style="padding:14px 18px;font-size:13px;color:#8A8070">Chargement…</div></div>'+
      '<div style="background:#fff;border:1px solid #E0DDD5;border-radius:14px;margin-bottom:18px;overflow:auto">'+
        '<div style="padding:14px 18px;border-bottom:1px solid #E0DDD5;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#8A8070">Utilisateurs</div>'+
        '<div id="aut-users" style="padding:6px 0">Chargement…</div></div>'+
      '<div style="background:#fff;border:1px solid #E0DDD5;border-radius:14px">'+
        '<div style="padding:14px 18px;border-bottom:1px solid #E0DDD5;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#8A8070">Journal des modifications</div>'+
        '<div id="aut-journal" style="padding:6px 0">Chargement…</div></div>';
    const params2 = document.getElementById('section-params');
    params2.after(sec);

    // Navigation : on enveloppe showSection sans modifier son code
    const orig = window.showSection;
    window.showSection = function(name){
      const content = document.querySelector('main .content');
      if(name === 'autorisations'){
        orig('params');
        document.getElementById('section-params').style.display = 'none';
        document.getElementById('nav-params').classList.remove('active');
        if(content) content.style.display = 'none';
        sec.style.display = 'block';
        nav.classList.add('active');
        charger();
        return;
      }
      sec.style.display = 'none';
      nav.classList.remove('active');
      if(content) content.style.display = '';
      orig(name);
    };
  }

  function message(txt, ok){
    const m = document.getElementById('aut-msg');
    m.style.display = 'block';
    m.style.background = ok ? '#E8F5EC' : '#FDECEA';
    m.style.color = ok ? '#1E6B3A' : '#A12A1E';
    m.textContent = txt;
  }

  async function charger(){
    const sb = sbRef;
    const [c, l, j] = await Promise.all([
      sb.rpc('appsac_catalogue_permissions'),
      sb.rpc('appsac_liste_autorisations'),
      sb.rpc('appsac_journal_autorisations', { limite: 100 })
    ]);
    if(c.error || l.error){ message('Lecture impossible : ' + ((c.error||l.error).message || 'erreur'), false); return; }
    catalogue = c.data || [];
    const lib = code => (catalogue.find(x => x.code === code) || {}).libelle || code;
    const users = l.data || [];

    const benef = users.filter(u => (u.permissions||[]).includes('constatateur_developpeur'));
    document.getElementById('aut-benef').innerHTML = benef.length
      ? benef.map(u => '<span style="display:inline-block;margin:3px 6px 3px 0;padding:5px 10px;border-radius:8px;background:#FBF1DC;color:#6B4C0B;font-weight:600">'+E([u.prenom,u.nom].filter(Boolean).join(' ')||u.email)+'</span>').join('')
      : 'Aucun bénéficiaire.';

    const attribuables = catalogue.filter(x => x.attribuable);
    document.getElementById('aut-users').innerHTML = users.map(u => {
      const perms = u.permissions || [];
      const moi = u.user_id === moiId;
      const chips = perms.length ? perms.map(p => '<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;border-radius:6px;background:#EEF1F6;color:#1A2332;font-size:11.5px;font-weight:600">'+E(lib(p))+'</span>').join('') : '<span style="color:#B0A898;font-size:12px">—</span>';
      const boutons = moi ? '<span style="font-size:12px;color:#8A8070">Vous</span>' : !u.actif ? '<span style="font-size:12px;color:#8A8070">Compte inactif</span>' :
        attribuables.map(x => {
          const a = perms.includes(x.code);
          return '<button data-u="'+E(u.user_id)+'" data-p="'+E(x.code)+'" data-a="'+(a?'retirer':'attribuer')+'" style="margin:2px 4px 2px 0;padding:6px 10px;border-radius:8px;border:1px solid '+(a?'#E3B5AE':'#B9C7DA')+';background:'+(a?'#FDF3F1':'#F3F6FA')+';color:'+(a?'#A12A1E':'#1A2332')+';font:600 12px DM Sans,sans-serif;cursor:pointer">'+(a?'Retirer : ':'Attribuer : ')+E(x.libelle)+'</button>';
        }).join('');
      return '<div style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:10px 18px;border-bottom:1px solid #F0EDE6">'+
        '<div style="min-width:180px;flex:1"><div style="font-weight:700;font-size:13.5px;color:#1A2332">'+E([u.prenom,u.nom].filter(Boolean).join(' ')||'—')+'</div><div style="font-size:12px;color:#8A8070">'+E(u.email||'')+' · '+E(u.role||'')+'</div></div>'+
        '<div style="flex:1;min-width:160px">'+chips+'</div><div>'+boutons+'</div></div>';
    }).join('') || '<div style="padding:12px 18px;color:#8A8070">Aucun utilisateur.</div>';
    document.querySelectorAll('#aut-users button[data-u]').forEach(b => b.onclick = () => basculer(b.dataset.u, b.dataset.p, b.dataset.a));

    const jr = j.error ? [] : (j.data || []);
    document.getElementById('aut-journal').innerHTML = jr.length ? jr.map(r =>
      '<div style="padding:8px 18px;border-bottom:1px solid #F0EDE6;font-size:12.5px;color:#1A2332"><span style="color:#8A8070">'+E(new Date(r.at).toLocaleString('fr-BE'))+'</span> — '+
      E(r.acteur)+' : <b>'+(r.action === 'attribution' ? 'attribution' : 'retrait')+'</b> de « '+E(lib(r.permission))+' » à '+E(r.cible)+'</div>').join('')
      : '<div style="padding:12px 18px;color:#8A8070;font-size:13px">Aucune modification enregistrée.</div>';
  }

  async function basculer(userId, code, action){
    const lib = (catalogue.find(x => x.code === code) || {}).libelle || code;
    if(!confirm((action === 'attribuer' ? 'Attribuer' : 'Retirer') + ' « ' + lib + ' » ?')) return;
    const fn = action === 'attribuer' ? 'appsac_attribuer_permission' : 'appsac_retirer_permission';
    const { error } = await sbRef.rpc(fn, { cible: userId, p: code });
    if(error) message('Refusé : ' + (error.message || 'erreur'), false);
    else message(action === 'attribuer' ? 'Autorisation attribuée.' : 'Autorisation retirée (effet immédiat).', true);
    charger();
  }

  window.initAutorisations = initAutorisations;
})();
