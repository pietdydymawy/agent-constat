// Service worker AppSac : rend l'appli installable et affiche les notifications.
// Ne met rien en cache (les données restent toujours à jour).
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});

self.addEventListener('push',e=>{
  let d={};
  try{ d=e.data?e.data.json():{}; }catch(_){ d={title:'AppSac',body:e.data?e.data.text():''}; }
  e.waitUntil(self.registration.showNotification(d.title||'AppSac',{
    body:d.body||'',
    icon:'icon-192.png',
    badge:'icon-192.png',
    tag:d.tag||undefined,
    renotify:!!d.tag,
    data:{url:d.url||'agent.html'}
  }));
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'agent.html';
  const page=url.split('?')[0];
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){
      // rappel du second passage (Rédaction) : on revient sur la page Rédaction déjà ouverte
      if(c.url.indexOf(page)>-1&&'focus' in c) return (page!==url&&'navigate' in c?c.navigate(url):Promise.resolve(c)).then(w=>(w||c).focus());
    }
    return self.clients.openWindow(url);
  }));
});
