const CACHE_NAME = 'multiloja-catalogo-v125';

// Páginas do app que ficam guardadas no aparelho assim que o Gestor/vitrine abre com internet,
// para o PDV (e o resto) abrirem mesmo se a internet cair.
const PRECACHE_PAGES = ['./pdv.html', './index.html'];

// Programas auxiliares de fora (visual e conexão com o banco). Sem eles a página abre sem funcionar.
const PRECACHE_EXTERNAL = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/dist/umd/supabase.min.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => Promise.all([
      ...PRECACHE_PAGES.map((u) =>
        fetch(new Request(u, { cache: 'reload' })).then((r) => (r && r.ok ? cache.put(u, r) : null)).catch(() => {})
      ),
      ...PRECACHE_EXTERNAL.map((u) =>
        fetch(new Request(u, { mode: 'no-cors' })).then((r) => cache.put(u, r)).catch(() => {})
      )
    ])).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Procura a cópia guardada: primeiro o endereço exato; se não houver, a mesma página sem olhar o ?loja=...
// (a página lê a loja do endereço do navegador, então a mesma cópia serve para todas as lojas).
async function guardada(request) {
  const exata = await caches.match(request);
  if (exata) return exata;
  const url = new URL(request.url);
  if (url.origin === self.location.origin && (request.mode === 'navigate' || url.pathname.endsWith('.html'))) {
    const sem = await caches.match(request, { ignoreSearch: true });
    if (sem) return sem;
  }
  return Response.error();
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (PRECACHE_EXTERNAL.includes(url.href)) {
    event.respondWith(
      caches.match(event.request).then((c) => c || fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cc) => cc.put(event.request, copy)).catch(() => {});
        return res;
      }))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  const isAppShell =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json');

  if (isAppShell) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => guardada(event.request))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => guardada(event.request))
  );
});
