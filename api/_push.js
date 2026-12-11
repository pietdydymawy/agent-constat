// Utilitaires communs aux fonctions de notification (fichier interne, pas une page)
const webpush = require('web-push');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://hfwnqtjwqcasqmqicxcy.supabase.co';
const VAPID_PUBLIC = 'BKY_lcRvOjzglyMvwkkWhx527wymRmBawFRlnqPmR3WG_u8L6vxzU2Xp-UiBLCmA9MvRWQLD-tIHRqqjIHHxCOw';

function admin(){
  if(!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY manquante dans Vercel');
  return createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth:{ persistSession:false, autoRefreshToken:false } });
}
function initWebPush(){
  if(!process.env.VAPID_PRIVATE_KEY) throw new Error('VAPID_PRIVATE_KEY manquante dans Vercel');
  webpush.setVapidDetails('mailto:' + (process.env.VAPID_CONTACT || 'contact@appsac.be'), VAPID_PUBLIC, process.env.VAPID_PRIVATE_KEY);
}
const cut = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g,' ').slice(0, n);

// Envoie une notification à une liste d'utilisateurs (ids). Nettoie les abonnements périmés.
async function envoyer(sb, userIds, message){
  if(!userIds.length) return { envoyes:0, abonnements:0 };
  const { data: subs, error } = await sb.from('push_subscriptions').select('id,endpoint,p256dh,auth').in('user_id', userIds);
  if(error) throw error;
  const payload = JSON.stringify(message);
  let ok = 0; const morts = [];
  await Promise.all((subs||[]).map(async s => {
    try{
      await webpush.sendNotification({ endpoint:s.endpoint, keys:{ p256dh:s.p256dh, auth:s.auth } }, payload, { TTL: 60*60*12 });
      ok++;
    }catch(e){
      if(e && (e.statusCode === 404 || e.statusCode === 410)) morts.push(s.id);
      else console.warn('push échec', e && e.statusCode, e && e.body);
    }
  }));
  if(morts.length) await sb.from('push_subscriptions').delete().in('id', morts);
  return { envoyes: ok, abonnements: (subs||[]).length };
}
module.exports = { admin, initWebPush, envoyer, cut, VAPID_PUBLIC };
