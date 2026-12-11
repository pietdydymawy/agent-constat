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
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){
      if(c.url.indexOf('agent.html')>-1&&'focus' in c) return c.focus();
    }
    return self.clients.openWindow(url);
  }));
});
