// Service worker de Nuages (généré par scripts/sw.ts, ne pas modifier public/sw.js à la main)
const VERSION = "__VERSION__";
const PAGES = __PAGES__;
const FICHIERS = __FICHIERS__;
const CACHE = `nuages-${VERSION}`;

// Installation : met en cache toutes les pages, leurs scripts et les vignettes
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const scripts = new Set();
      for (let i = 0; i < PAGES.length; i += 6) {
        await Promise.all(
          PAGES.slice(i, i + 6).map(async (url) => {
            try {
              const rep = await fetch(url, { cache: "reload" });
              if (!rep.ok) return;
              const html = await rep.clone().text();
              for (const m of html.matchAll(/\/_next\/static\/[^"'\s)]+/g)) scripts.add(m[0]);
              await cache.put(url, rep);
            } catch {
              // page ignorée si le réseau coupe pendant l'installation
            }
          })
        );
      }
      // Les scripts chargés à la demande (scène 3D…) sont cités dans d'autres scripts :
      // on les suit de proche en proche pour tout avoir hors ligne.
      const vus = new Set();
      let aTraiter = [...scripts];
      while (aTraiter.length) {
        const suivants = [];
        await Promise.all(
          aTraiter.map(async (url) => {
            if (vus.has(url)) return;
            vus.add(url);
            try {
              const rep = await fetch(url);
              if (!rep.ok) return;
              if (url.endsWith(".js")) {
                const code = await rep.clone().text();
                for (const m of code.matchAll(/static\/(?:chunks|media)\/[\w.-]+\.(?:js|css|woff2)/g)) {
                  const u = `/_next/${m[0]}`;
                  if (!vus.has(u)) suivants.push(u);
                }
              }
              await cache.put(url, rep);
            } catch {
              // fichier ignoré
            }
          })
        );
        aTraiter = suivants;
      }
      await Promise.all(FICHIERS.map((url) => cache.add(url).catch(() => undefined)));
      await self.skipWaiting();
    })()
  );
});

// Activation : supprime les anciennes versions du cache
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const cle of await caches.keys()) {
        if (cle.startsWith("nuages-") && cle !== CACHE) await caches.delete(cle);
      }
      await self.clients.claim();
    })()
  );
});

async function depuisCache(requete) {
  const cache = await caches.open(CACHE);
  return (await cache.match(requete, { ignoreSearch: true })) || undefined;
}

// Réseau d'abord (contenu à jour), cache si hors ligne
async function reseauDabord(requete, secours) {
  try {
    const rep = await fetch(requete);
    if (rep.ok) {
      const cache = await caches.open(CACHE);
      cache.put(requete, rep.clone());
    }
    return rep;
  } catch {
    return (await depuisCache(requete)) || (secours ? await depuisCache(secours) : undefined) || Response.error();
  }
}

// Cache d'abord (fichiers qui ne changent jamais : scripts versionnés, images)
async function cacheDabord(requete) {
  const trouve = await depuisCache(requete);
  if (trouve) return trouve;
  const rep = await fetch(requete);
  if (rep.ok) {
    const cache = await caches.open(CACHE);
    cache.put(requete, rep.clone());
  }
  return rep;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Les vidéos YouTube et autres sites externes ne passent pas par le cache
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    const page = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
    event.respondWith(reseauDabord(new Request(page), "/"));
    return;
  }
  if (/^\/(_next\/static|images|textures|icons)\//.test(url.pathname)) {
    event.respondWith(cacheDabord(req));
    return;
  }
  event.respondWith(reseauDabord(req));
});
