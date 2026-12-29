/*
 * عروض الشرقية — service worker
 *
 * Rules of the road:
 * - A page the visitor opens always comes from the network first, so a new
 *   deploy is visible on the next launch. The cache only answers when the
 *   network fails.
 * - Hashed build assets under /_next/static are immutable, so they are served
 *   from the cache first and refreshed in the background.
 * - Signed-in pages (/admin, /favorites, /login) are never written to the
 *   cache: one device, more than one person.
 */

const VERSION = 'v1';
const SHELL_CACHE = `shell-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;
const ASSET_CACHE = `assets-${VERSION}`;
const KEEP = new Set([SHELL_CACHE, PAGE_CACHE, ASSET_CACHE]);

const OFFLINE_URL = '/offline.html';
const SHELL = [
  '/',
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

/** Pages that carry someone's account and must never be cached. */
const PRIVATE = [/^\/admin(\/|$)/, /^\/login(\/|$)/, /^\/favorites(\/|$)/, /^\/auth(\/|$)/];

function isPrivate(pathname) {
  return PRIVATE.some((re) => re.test(pathname));
}

/** Build output, fonts and images: safe to keep, cheap to refresh later. */
function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/brand-logos/') ||
    pathname.startsWith('/demo/')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(
        SHELL.map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: 'reload' }));
            if (response && response.ok) await cache.put(url, response);
          } catch {
            /* one missing shell entry must not fail the install */
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => !KEEP.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.status === 200 && response.type === 'basic') {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    // A page this device never opened: say the connection is gone and offer the way back.
    return (await caches.match(OFFLINE_URL)) || (await caches.match('/')) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: false });
  if (cached) {
    // Refresh in the background; the visitor never waits for it.
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) cache.put(request, response.clone()).catch(() => {});
      })
      .catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response && response.status === 200) cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch {
    return Response.error();
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.status === 200) cache.put(request, response.clone()).catch(() => {});
      return response;
    })
    .catch(() => null);
  if (cached) return cached;
  const response = await network;
  return response || (await caches.match(OFFLINE_URL)) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;

  const isNavigation =
    request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html');
  const isRsc = request.headers.get('rsc') === '1';

  if (isRsc) {
    // The router's own data requests: keep the last good copy, but never hand
    // back a full HTML page where a payload is expected.
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response && response.status === 200 && !isPrivate(url.pathname)) {
            const cache = await caches.open(PAGE_CACHE);
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch {
          const cached = await caches.match(request);
          return cached || new Response('', { status: 503, statusText: 'offline' });
        }
      })(),
    );
    return;
  }

  if (isNavigation) {
    if (isPrivate(url.pathname)) {
      // Never cached: straight to the network, and a plain offline page if it fails.
      event.respondWith(
        fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) || Response.error()),
      );
      return;
    }
    event.respondWith(networkFirst(request, PAGE_CACHE));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  if (url.pathname.startsWith('/_next/image')) {
    event.respondWith(staleWhileRevalidate(request, ASSET_CACHE));
    return;
  }

  if (isPrivate(url.pathname)) return;

  event.respondWith(staleWhileRevalidate(request, ASSET_CACHE));
});
