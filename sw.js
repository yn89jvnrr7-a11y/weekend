/* Tiene una copia dell'app sul dispositivo: si apre anche senza internet, e si aggiorna da sola quando c'è rete. */
const NOME = 'weekend-04269a4e', FILE = ['./', 'icona.png', 'manifest.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
// si cancellano solo le copie vecchie di questa app: sullo stesso indirizzo GitHub ce ne possono essere altre
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('weekend-') && x !== NOME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, pagina = r.mode === 'navigate'; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const chiave = pagina ? './' : r, rete = (async () => { const x = await fetch(pagina ? new Request('./', { cache: 'no-cache' }) : r); if (x.ok) (await caches.open(NOME)).put(chiave, x.clone()); return x; })();
  e.waitUntil(rete.catch(() => {}));
  e.respondWith((async () => {
    const copia = await (await caches.open(NOME)).match(chiave); if (!copia) return rete;
    return Promise.race([rete.catch(() => copia), new Promise(s => setTimeout(() => s(copia), 2500))]);   // rete lenta: intanto si apre la copia
  })());
});
