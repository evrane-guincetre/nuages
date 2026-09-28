// Service worker de Nuages (généré par scripts/sw.ts, ne pas modifier public/sw.js à la main)
const VERSION = "__VERSION__";
const PAGES = __PAGES__;
const FICHIERS = __FICHIERS__;
const NUAGES = __NUAGES__; // nombre de nuages de cette version
const CACHE = `nuages-${VERSION}`;
// Grandes images téléchargées pour le hors ligne : gardées d'une version à l'autre
const CACHE_IMAGES = "nuages-images";

// Installation : met en cache toutes les pages (textes, quiz, sources, glossaire),
// leurs scripts, les vignettes et la liste du hors ligne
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
      await Promise.all(FICHIERS.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => undefined)));
      await self.skipWaiting();
    })()
  );
});

// Activation : supprime les anciennes versions du site (jamais les images
// téléchargées ni les données de l'utilisateur, qui restent dans le navigateur)
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      let miseAJour = false;
      for (const cle of await caches.keys()) {
        if (cle.startsWith("nuages-") && cle !== CACHE && cle !== CACHE_IMAGES) {
          await caches.delete(cle);
          miseAJour = true;
        }
      }
      await self.clients.claim();
      // Prévient les pages ouvertes qu'une nouvelle version est prête
      if (miseAJour) {
        for (const c of await self.clients.matchAll({ type: "window" })) c.postMessage({ type: "mise-a-jour", nuages: NUAGES });
      }
    })()
  );
});

// Cherche dans tous les caches de Nuages (site + images téléchargées)
async function depuisCache(requete) {
  return (await caches.match(requete, { ignoreSearch: true })) || undefined;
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

// Cache d'abord (fichiers qui ne changent jamais : scripts versionnés, icônes)
async function cacheDabord(requete, nomCache = CACHE) {
  const trouve = await depuisCache(requete);
  if (trouve) return trouve;
  const rep = await fetch(requete);
  if (rep.ok) {
    const cache = await caches.open(nomCache);
    cache.put(requete, rep.clone());
  }
  return rep;
}

// Images : cache d'abord ; hors ligne, une autre taille déjà enregistrée
// de la même image (1600 → 960 → 480) plutôt qu'une image cassée
async function image(requete) {
  const url = new URL(requete.url);
  try {
    return await cacheDabord(requete, CACHE_IMAGES);
  } catch {
    const m = url.pathname.match(/^(.*)-(480|960|1600)\.webp$/);
    if (m) {
      for (const t of ["1600", "960", "480"]) {
        const autre = await depuisCache(`${m[1]}-${t}.webp`);
        if (autre) return autre;
      }
    }
    return Response.error();
  }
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
  if (url.pathname.startsWith("/images/")) {
    event.respondWith(image(req));
    return;
  }
  if (/^\/(_next\/static|textures|icons)\//.test(url.pathname)) {
    event.respondWith(cacheDabord(req));
    return;
  }
  event.respondWith(reseauDabord(req));
});
