// Tous les « jours » de l'appli suivent l'heure de Paris : le nuage du jour change
// à minuit (heure de Paris), quel que soit le fuseau réglé sur l'appareil.

const FORMAT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function partiesParis(d: Date) {
  const p: Record<string, number> = {};
  for (const x of FORMAT.formatToParts(d)) {
    if (x.type !== "literal") p[x.type] = Number(x.value);
  }
  return { a: p.year, m: p.month, j: p.day, h: p.hour, min: p.minute, s: p.second };
}

const pad = (n: number) => String(n).padStart(2, "0");

// "2026-09-27" (date à Paris)
export function aujourdhui(d = new Date()): string {
  const { a, m, j } = partiesParis(d);
  return `${a}-${pad(m)}-${pad(j)}`;
}

// Jour 0 du calendrier des nuages : 1er octobre 2026
const DEBUT = Date.UTC(2026, 9, 1);

export function indexDuJour(d = new Date()): number {
  const { a, m, j } = partiesParis(d);
  return Math.round((Date.UTC(a, m - 1, j) - DEBUT) / 86400000);
}

// Millisecondes avant le prochain minuit à Paris
export function msAvantMinuit(d = new Date()): number {
  const { h, min, s } = partiesParis(d);
  return (24 * 3600 - (h * 3600 + min * 60 + s)) * 1000 - d.getMilliseconds();
}

// "2026-09-27" + 3 -> "2026-09-30"
export function ajouterJours(iso: string, n: number): string {
  const [a, m, j] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j + n));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function ecartJours(de: string, a: string): number {
  const f = (iso: string) => {
    const [x, y, z] = iso.split("-").map(Number);
    return Date.UTC(x, y - 1, z);
  };
  return Math.round((f(a) - f(de)) / 86400000);
}
