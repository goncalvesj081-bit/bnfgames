/* Rede primeiro: com internet abre sempre a versão publicada; sem internet, a última guardada. */
const C='app2027-1',BASE=['./','./app.webmanifest','./icone-192.png','./icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('app2027-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.pathname.endsWith('/baixar.html'))return; /* outra página: não pode ocupar o lugar do app guardado */
  const fonte=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!fonte&&!u.href.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),chave=r.mode==='navigate'?'./':r,velho=await c.match(chave);
    if(fonte&&velho)return velho;
    const rede=fetch(fonte?r:new Request(u.href.split('#')[0],{cache:'no-cache'})).then(async x=>{if(x.ok)await c.put(chave,x.clone());return x});
    if(!velho)return rede;
    /* Rede lenta não segura o app: depois de 3 s abre a guardada e a nova fica para a próxima. */
    e.waitUntil(rede.catch(()=>{}));
    return Promise.race([rede.then(x=>x.ok?x:velho).catch(()=>velho),new Promise(ok=>setTimeout(()=>ok(velho),3000))]);
  })());
});
