import type { NuageResume, NuageType } from "@/content/schema";

export { indexDuJour } from "./jour";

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

// Le nuage du jour suit l'ordre fixé dans les JSON (champ "ordre") : le jour n affiche
// le nuage n° n+1, puis la liste recommence au début. Un sujet masqué est sauté.
export function nuageDuJour(nuages: NuageResume[], jour: number, masques = new Set<string>()): NuageResume {
  const tries = [...nuages].sort((a, b) => a.ordre - b.ordre);
  const n = tries.length;
  const depart = ((jour % n) + n) % n;
  for (let k = 0; k < n; k++) {
    const candidat = tries[(depart + k) % n];
    if (!masques.has(candidat.id)) return candidat;
  }
  return tries[depart];
}

export type Tirage = {
  exclure: Set<string>; // nuage du jour et sujets masqués
  lus: Set<string>;
  aReviser: string[]; // nuages dont la révision est due
  types: Set<NuageType>; // types préférés
  eviter?: Set<string>; // nuages du ciel précédent (pour « Nouveau ciel »)
  graine: number;
  nombre: number;
};

// Suggestions : 1 ou 2 révisions au plus, puis des nuages pas encore lus en priorité,
// avec des types et des époques variés, et au plus 20 % de culture générale.
export function suggestions(nuages: NuageResume[], t: Tirage): { liste: NuageResume[]; revisions: Set<string> } {
  const rand = aleatoire(t.graine);
  const parId = new Map(nuages.map((n) => [n.id, n]));

  const maxRevisions = Math.min(2, Math.floor(t.nombre / 3));
  const revisions = melanger(
    t.aReviser.filter((id) => parId.has(id) && !t.exclure.has(id)),
    rand
  ).slice(0, maxRevisions);

  const pris = new Set([...t.exclure, ...revisions]);
  let candidats = nuages.filter((n) => !pris.has(n.id));
  const preferes = candidats.filter((n) => t.types.has(n.type));
  if (preferes.length >= t.nombre - revisions.length) candidats = preferes;

  const rang = (n: NuageResume) =>
    (t.eviter?.has(n.id) ? 2 : 0) + (t.lus.has(n.id) ? 1 : 0) + (t.types.has(n.type) ? 0 : 4);
  const ordonnes = melanger(candidats, rand).sort((a, b) => rang(a) - rang(b));

  const liste: NuageResume[] = revisions.map((id) => parId.get(id)!);
  const maxCulture = Math.max(1, Math.floor(t.nombre * 0.2));
  const culture = () => liste.filter((n) => n.type === "culture").length;
  const passes: ((n: NuageResume) => boolean)[] = [
    (n) => !liste.some((c) => c.type === n.type || c.epoque === n.epoque),
    (n) => !liste.some((c) => c.type === n.type),
    () => true,
  ];
  for (const accepte of passes) {
    for (const n of ordonnes) {
      if (liste.length >= t.nombre) break;
      if (liste.includes(n)) continue;
      if (n.type === "culture" && culture() >= maxCulture) continue;
      // Les nuages déjà lus ne passent qu'en dernier recours
      if (accepte !== passes[2] && t.lus.has(n.id) && ordonnes.some((o) => !t.lus.has(o.id) && !liste.includes(o))) continue;
      if (accepte(n)) liste.push(n);
    }
  }
  // Base trop petite : on complète sans limite de culture générale
  for (const n of ordonnes) {
    if (liste.length >= t.nombre) break;
    if (!liste.includes(n)) liste.push(n);
  }
  return { liste, revisions: new Set(revisions) };
}
