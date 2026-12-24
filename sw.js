const P='estudos-jacutinga-',C=P+'b8bb664b',F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
/* apaga só os caches antigos deste app: o endereço é dividido com seus outros apps */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
/* lembretes das datas do edital */
let fila=Promise.resolve();
const avisar=()=>fila=fila.then(async()=>{const c=await caches.open('jacutinga-lembretes'),r=await c.match('lista');if(!r)return;
 const d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const hoje=(await r.json()).find(x=>x[0]===k);if(!hoje||await c.match('enviado-'+k))return;
 let i=0;for(const t of hoje[1])await self.registration.showNotification('Concurso Jacutinga',{body:t,icon:'icon-192.png',tag:k+'-'+i++});
 await c.put('enviado-'+k,new Response('1'))}).catch(()=>{});
self.addEventListener('message',e=>{if(e.data==='avisar')e.waitUntil(avisar())});
self.addEventListener('periodicsync',e=>{if(e.tag==='lembretes')e.waitUntil(avisar())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{const a=l.find(w=>w.url.startsWith(self.registration.scope));return a?a.focus():clients.openWindow('./')}))});
