// Pogoda.kg service worker: "add to home screen" and a readable last copy offline
// (audit 8.7).
// - Pages: network first, so the forecast is always fresh when online; the last copy
//   of a page is shown when offline, or a list of the saved pages.
// - /css, /js and /assets: versioned files (?v=) come from the cache; the rest are
//   served from the cache and refreshed in the background.
// - Requests to other origins (Open-Meteo, analytics) are never touched.
const STATIC = 'static-v1';
const PAGES = 'pages-v1';
const LIMITS = { [STATIC]: 120, [PAGES]: 40 };

const OFFLINE = {
  ky: ['Интернет жок', 'Бул барак азырынча сакталган эмес. Байланыш калыбына келгенде кайра ачыңыз.', 'Сакталган барактар:'],
  ru: ['Нет соединения', 'Эта страница ещё не сохранена. Откройте её снова, когда появится интернет.', 'Сохранённые страницы:'],
  en: ['You are offline', 'This page has not been saved yet. Open it again when you are back online.', 'Saved pages:']
};

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => !(key in LIMITS)).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(page(request, url, event));
  } else if (/^\/(?:css|js|assets)\//.test(url.pathname)) {
    event.respondWith(asset(request, url, event));
  }
});

async function trim(name) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - LIMITS[name])).map(key => cache.delete(key)));
}

async function page(request, url, event) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    // Redirects come back as "opaqueredirect" and are passed through, not cached.
    if (response.ok && response.type === 'basic') {
      event.waitUntil(cache.put(url.pathname, response.clone()).then(() => trim(PAGES)));
    }
    return response;
  } catch (error) {
    const saved = await cache.match(url.pathname);
    if (saved) return saved;
    // Never another page in its place: the scripts would relabel it with this URL's
    // place name over the wrong data. List the pages that are saved instead.
    const lang = /^\/ru(?:\/|$)/.test(url.pathname) ? 'ru' : /^\/en(?:\/|$)/.test(url.pathname) ? 'en' : 'ky';
    const [title, text, savedLabel] = OFFLINE[lang];
    const keys = (await cache.keys()).reverse().slice(0, 12);
    const links = await Promise.all(keys.map(async key => {
      const html = await (await cache.match(key)).text();
      const name = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || new URL(key.url).pathname).replace(/ \| Pogoda\.kg$/, '');
      return `<li style="margin:8px 0"><a href="${new URL(key.url).pathname}" style="color:#0f172a">${name}</a></li>`;
    }));
    return new Response(
      `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Pogoda.kg</title></head>` +
      `<body style="font-family:system-ui,sans-serif;margin:0;padding:48px 20px;background:#F4F7FA;color:#1e293b"><main style="max-width:560px;margin:0 auto"><h1 style="font-size:22px">${title}</h1><p>${text}</p>` +
      (links.length ? `<p style="margin-top:24px;font-weight:600">${savedLabel}</p><ul style="padding-left:20px">${links.join('')}</ul>` : '') +
      `</main></body></html>`,
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function asset(request, url, event) {
  const cache = await caches.open(STATIC);
  const cached = await cache.match(request);
  if (cached && url.searchParams.has('v')) return cached;
  const refresh = fetch(request).then(response => {
    if (response.ok) event.waitUntil(cache.put(request, response.clone()).then(() => trim(STATIC)));
    return response;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh;
}
