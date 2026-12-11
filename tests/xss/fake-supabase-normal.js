(function(){
  const cfg = window.__CFG || {};
  const role = cfg.role||'agent';
  const X = cfg.normal ? 'Rue de l\'Église 12 & Fils' : '<img src=x onerror="window.__xss=(window.__xss||0)+1">';
  const XU = cfg.normal ? 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' : 'javascript:window.__xss=(window.__xss||0)+1';
  const today = new Date(); const dk = 'signalements_'+today.getFullYear()+'_'+String(today.getMonth()+1).padStart(2,'0')+'_'+String(today.getDate()).padStart(2,'0');
  const iso = today.toISOString().slice(0,10);
  const row = {id:1001, adresse:X, description:X, agent_nom:X, fouille_par:X, fouille_heure:X, fouille_commentaire:X,
    photo_url:XU, photo:XU, heure:'10:00', date_label:X, statut:'fouille', day_key:dk, source:'agent',
    titre:X, desc:X, cible:'tous', type:'unique', date_fin:null, cree_le:today.toISOString(), archivee:false,
    agent:X, commentaire:X, valide_le:today.toISOString(), mission_id:1001, jour:iso,
    date_etiquette:iso, date_rappel:iso, date_courrier:iso, rappel:iso, resultat:'present', created_at:today.toISOString(),
    nom:X, prenom:X, lie:X, auteur:X, date:iso, sacs_c:1, docs_c:1, sacs_nc:0, docs_nc:0, value:null, key:'x'};
  const prof = {id:'u1',role,actif:true,prenom:'Test',nom:'Fictif',org_id:null,email:'test@exemple.invalid'};
  function chain(table){
    const val = () => table==='profiles' ? [prof, {id:'u2',role:'agent',actif:true,prenom:X,nom:X,email:'x@exemple.invalid'}] : table==='config' ? [] : [Object.assign({},row)];
    const p = new Proxy(function(){}, {
      get(t,k){
        if(k==='then') return (ok,ko)=>Promise.resolve({data:val(),error:null,count:1}).then(ok,ko);
        if(k==='maybeSingle'||k==='single') return ()=>Promise.resolve({data: table==='profiles'?prof: (table==='config'?null:row), error:null});
        return ()=>p;
      },
      apply(){ return p; }
    });
    return p;
  }
  window.supabase = { createClient(){ return {
    auth:{ getSession:async()=>({data:{session:{user:{id:'u1',email:'test@exemple.invalid'},access_token:'x'}}}), getUser:async()=>({data:{user:{id:'u1'}}}), signOut:async()=>({}), onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}};} },
    from:(t)=>chain(t),
    rpc:async(n)=>({data: n==='appsac_partenaires'?[X]:[], error:null}),
    channel(){ const c={on(){return c;},subscribe(){return c;}}; return c; }, removeChannel(){},
    storage:{from(){return {upload:async()=>({}),getPublicUrl(){return {data:{publicUrl:''}};}};}}
  };}};
})();
