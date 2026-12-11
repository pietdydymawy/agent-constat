// GET /api/rappels — lancé chaque matin par Vercel (cron) : rappelle les encombrants (J+1) et vélos (J+30) à vérifier
const { admin, initWebPush, envoyer } = require('./_push');

const jourBxl = d => new Date(d).toLocaleDateString('sv-SE', { timeZone:'Europe/Brussels' }); // AAAA-MM-JJ

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  if(!secret || (req.headers.authorization || '') !== 'Bearer ' + secret) return res.status(401).json({ erreur:'Non autorisé' });
  try{
    initWebPush();
    const sb = admin();
    const aujourdhui = jourBxl(Date.now());
    const parAgent = {}; // agent_id -> { enc, velo }

    for(const [table, type, cle] of [['encombrants','enc','enc'], ['velos_abandonnes','velo','velo']]){
      const { data: items } = await sb.from(table).select('id,agent_id,date_rappel').eq('statut','actif').not('date_rappel','is',null);
      const echus = (items||[]).filter(x => x.agent_id && jourBxl(x.date_rappel) <= aujourdhui);
      if(!echus.length) continue;
      const { data: verifs } = await sb.from('suivi_verifications').select('objet_id,created_at').eq('type', type).in('objet_id', echus.map(x => x.id));
      for(const o of echus){
        const rap = jourBxl(o.date_rappel);
        const faite = (verifs||[]).some(v => String(v.objet_id) === String(o.id) && jourBxl(v.created_at) >= rap);
        if(faite) continue;
        (parAgent[o.agent_id] = parAgent[o.agent_id] || { enc:0, velo:0 })[cle]++;
      }
    }
    let total = 0;
    for(const [agent, n] of Object.entries(parAgent)){
      const morceaux = [];
      if(n.enc) morceaux.push(n.enc + ' encombrant' + (n.enc > 1 ? 's' : ''));
      if(n.velo) morceaux.push(n.velo + ' vélo' + (n.velo > 1 ? 's' : ''));
      const r = await envoyer(sb, [agent], { title:'Rappel de vérification', body: morceaux.join(' et ') + ' à vérifier aujourd\'hui', url:'agent.html', tag:'rappel-suivi' });
      total += r.envoyes;
    }
    return res.status(200).json({ ok:true, agents:Object.keys(parAgent).length, notifications:total });
  }catch(e){
    console.error('rappels', e);
    return res.status(500).json({ erreur: String(e && e.message || e) });
  }
};
