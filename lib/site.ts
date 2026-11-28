// Adresse publique du site, utilisée pour les URL absolues (métadonnées,
// plan du site, robots.txt). Sur Vercel, l'adresse de production est fournie
// au moment du build ; ailleurs on retombe sur l'adresse connue du site
// plutôt que sur localhost, pour que le sitemap reste valable.
export const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://nuages-six.vercel.app";
