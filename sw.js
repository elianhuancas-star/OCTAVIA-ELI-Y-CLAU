/* Octavia sin conexión: guarda la app (no los datos; esos van en IndexedDB) para que abra sin internet.
   La página y la configuración se piden primero a la red, así una versión nueva se ve enseguida;
   si no hay señal o tarda más de 3,5 s, se usa la copia guardada. Supabase no pasa por aquí. */
const CACHE = 'octavia-app-1';
const BASE = ['./', 'config.js', 'manifest.webmanifest', 'data/fundamentos.json', 'vendor/supabase/supabase.js',
  'vendor/fonts/fuentes.css', 'vendor/fonts/jakarta-latin.woff2', 'vendor/fonts/jakarta-latin-ext.woff2',
  'vendor/pdfjs/pdf.min.js', 'vendor/pdfjs/pdf.worker.min.js', 'vendor/icono/icono-180.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('octavia-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function redPrimero(e, pedido, clave) {
  const c = await caches.open(CACHE), copia = await c.match(clave);
  const red = fetch(pedido).then(async r => { if (r.ok && !r.redirected) await c.put(clave, r.clone()); return r; });
  e.waitUntil(red.catch(() => {}));
  if (!copia) return red;
  const tope = new Promise(res => setTimeout(() => res(null), 3500));
  const r = await Promise.race([red.catch(() => null), tope]);
  return r && r.status < 500 ? r : copia;
}
async function copiaPrimero(pedido) {
  const c = await caches.open(CACHE), copia = await c.match(pedido, { ignoreSearch: true });
  if (copia) return copia;
  const r = await fetch(pedido); if (r.ok) await c.put(pedido, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/descargas/')) return;
  const raiz = new URL('./', location.href).pathname, ruta = u.pathname.slice(raiz.length);
  if (q.mode === 'navigate') { if (ruta === '' || ruta === 'index.html') e.respondWith(redPrimero(e, q, './')); return; }
  if (ruta.startsWith('vendor/')) return e.respondWith(copiaPrimero(q));
  if (ruta === 'config.js' || ruta === 'manifest.webmanifest' || /^(data|biblioteca)\/.+\.json$/.test(ruta)) e.respondWith(redPrimero(e, q, ruta));
});
