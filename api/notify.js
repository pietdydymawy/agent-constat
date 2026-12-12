// POST /api/notify — envoie une notification aux agents (nouveau dépôt à fouiller, nouvelle mission)
// Appelée par l'appli (avec le jeton de connexion de la personne). Rien n'est envoyé sans connexion valide.
const { admin, initWebPush, envoyer, cut } = require('./_push');
const SUPABASE_URL_UTILISEE = (process.env.SUPABASE_URL || 'https://hfwnqtjwqcasqmqicxcy.supabase.co').replace(/^https:\/\//,'');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if(req.method !== 'POST') return res.status(405).json({ erreur:'POST uniquement' });
  try{
    initWebPush();
    const sb = admin();
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if(!token) return res.status(401).json({ erreur:'Connexion requise' });
    const { data: u, error: eu } = await sb.auth.getUser(token);
    if(eu || !u || !u.user) return res.status(401).json({ erreur:'Connexion invalide' });
    const { data: moi, error: ep } = await sb.from('profiles').select('id,actif,role,prenom,nom').eq('id', u.user.id).maybeSingle();
    if(!moi || !moi.actif || !['agent','chef','admin','pool'].includes(moi.role)){
      // diagnostic : raison du refus et type de clé (jamais la clé elle-même)
      const k = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
      const typeCle = k.startsWith('sb_secret_') ? 'secrète (sb_secret)' : k.startsWith('sb_publishable_') ? 'PUBLIQUE (sb_publishable) — mauvaise clé'
        : k.startsWith('eyJ') ? 'JWT (eyJ…)' : 'inconnue';
      const raison = ep ? 'lecture du profil impossible : ' + (ep.message || ep.code)
        : !moi ? 'profil introuvable (la clé ne permet pas de lire la table profiles)'
        : !moi.actif ? 'compte inactif' : 'rôle non autorisé : ' + moi.role;
      return res.status(403).json({ erreur:'Accès refusé', raison, cle: typeCle, url: SUPABASE_URL_UTILISEE });
    }

    let body = req.body;
    if(typeof body === 'string'){ try{ body = JSON.parse(body); }catch(e){ body = {}; } }
    body = body || {};
    const type = body.type;

    const { data: profils } = await sb.from('profiles').select('id,prenom,nom,role,actif').eq('actif', true).in('role', ['agent','chef','admin']);
    let dest = (profils||[]).filter(p => p.id !== moi.id);
    let message;

    if(type === 'signalement'){
      message = { title:'Dépôt à fouiller', body: cut(body.adresse || 'Nouveau signalement', 120), url:'agent.html', tag:'signalement' };
    }else if(type === 'mission'){
      const cible = String(body.cible || 'tous').trim().toLowerCase();
      if(cible && cible !== 'tous'){
        const noms = cible.split(',').map(x => x.trim()).filter(Boolean);
        dest = dest.filter(p => noms.includes([p.prenom, p.nom].filter(Boolean).join(' ').trim().toLowerCase()));
      }
      message = { title:'Nouvelle mission', body: cut(body.titre || 'Une mission t\'attend', 120), url:'agent.html', tag:'mission' };
    }else if(type === 'test'){
      dest = [moi];
      message = { title:'Notifications activées', body:'AppSac peut maintenant te prévenir sur ce téléphone.', url:'agent.html', tag:'test' };
    }else{
      return res.status(400).json({ erreur:'Type inconnu' });
    }
    const r = await envoyer(sb, dest.map(p => p.id), message);
    return res.status(200).json({ ok:true, destinataires: dest.length, ...r });
  }catch(e){
    console.error('notify', e);
    return res.status(500).json({ erreur: String(e && e.message || e) });
  }
};
