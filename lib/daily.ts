import type { NuageResume } from "@/content/schema";

// Jour 0 du calendrier des nuages
const DEBUT = Date.UTC(2026, 9, 1);

// Nombre de jours depuis le début, selon la date locale de l'appareil
export function indexDuJour(d = new Date()): number {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DEBUT) / 86400000);
}

// Générateur pseudo-aléatoire reproductible (mulberry32)
export function aleatoire(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function melanger<T>(liste: T[], rand: () => number): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Le nuage du jour suit l'ordre fixé dans les JSON (champ "ordre")
export function nuageDuJour(nuages: NuageResume[], jour: number): NuageResume {
  const tries = [...nuages].sort((a, b) => a.ordre - b.ordre);
  const n = tries.length;
  return tries[((jour % n) + n) % n];
}

// Suggestions : pas encore lus d'abord, types variés, un seul nuage « culture » au plus
export function suggestions(
  nuages: NuageResume[],
  exclure: string,
  lus: Set<string>,
  graine: number,
  nombre = 6
): NuageResume[] {
  const rand = aleatoire(graine);
  const candidats = melanger(
    nuages.filter((n) => n.id !== exclure),
    rand
  ).sort((a, b) => Number(lus.has(a.id)) - Number(lus.has(b.id)));

  const choisis: NuageResume[] = [];
  const types = new Set<string>();
  for (const n of candidats) {
    if (choisis.length >= nombre) break;
    if (types.has(n.type)) continue;
    choisis.push(n);
    types.add(n.type);
  }
  for (const n of candidats) {
    if (choisis.length >= nombre) break;
    if (choisis.includes(n)) continue;
    if (n.type === "culture" && choisis.some((c) => c.type === "culture")) continue;
    choisis.push(n);
  }
  return choisis;
}
