/* global self, caches, Response */

const CACHE_PREFIX = 'tour-estacio-';
const BUILD_VERSION = 'dev';
const CACHE_NAME = `${CACHE_PREFIX}${BUILD_VERSION}`;
const FALLBACK_URLS = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon.svg'];

async function carregarUrlsPrecache() {
  try {
    const resp = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && Array.isArray(data.urls) && data.urls.length > 0) {
        return data.urls;
      }
    }
  } catch {
    // Fallback silencioso caso o manifest ainda não exista (ex.: ambiente dev)
  }
  return FALLBACK_URLS;
}

async function salvarEmCache(request, resposta) {
  if (resposta && resposta.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, resposta.clone());
  }
  return resposta;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const urls = await carregarUrlsPrecache();
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        urls.map(async (url) => {
          const resposta = await fetch(url, { cache: 'reload' });
          if (!resposta.ok) {
            throw new Error(`Falha ao pré-cachear ${url} (status ${resposta.status})`);
          }
          await cache.put(url, resposta);
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const chaves = await caches.keys();
      await Promise.all(
        chaves
          .filter((chave) => chave.startsWith(CACHE_PREFIX) && chave !== CACHE_NAME)
          .map((chave) => caches.delete(chave))
      );
      await self.clients.claim();
    })()
  );
});

async function estrategiaNavegacao(request) {
  try {
    const respostaRede = await fetch(request);
    if (respostaRede && respostaRede.ok) {
      return respostaRede;
    }
  } catch {
    // Offline: segue para fallback do shell em cache
  }
  const cacheIndex = await caches.match('/index.html');
  if (cacheIndex) {
    return cacheIndex;
  }
  const cacheRaiz = await caches.match('/');
  if (cacheRaiz) {
    return cacheRaiz;
  }
  return new Response('Aplicação indisponível offline sem cache prévio.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function estrategiaStaleWhileRevalidate(request, event) {
  const cached = await caches.match(request);
  const fetchPromise = fetch(request)
    .then((respostaRede) => salvarEmCache(request, respostaRede))
    .catch(() => null);

  if (cached) {
    event.waitUntil(fetchPromise);
    return cached;
  }
  const rede = await fetchPromise;
  return (
    rede ||
    new Response(JSON.stringify({ erro: 'Dados indisponíveis offline', status: 503 }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  );
}

async function estrategiaCacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  const respostaRede = await fetch(request);
  return salvarEmCache(request, respostaRede);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname === '/sw.js' || url.pathname === '/precache-manifest.json') {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(estrategiaNavegacao(request));
    return;
  }

  if (url.pathname.startsWith('/data/')) {
    event.respondWith(estrategiaStaleWhileRevalidate(request, event));
    return;
  }

  event.respondWith(estrategiaCacheFirst(request));
});
