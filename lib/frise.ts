import { EPOQUES, type EpoqueNuage, type NuageResume, type Repere } from "@/content/schema";
import { slug } from "./types";

// Sections de la frise, de la plus ancienne à la plus récente, puis les nuages sans date
export const SECTIONS_FRISE: EpoqueNuage[] = [...EPOQUES, "Intemporel"];

export const LIBELLE_EPOQUE: Record<EpoqueNuage, string> = {
  Antiquité: "Antiquité",
  "Moyen Âge": "Moyen Âge",
  Renaissance: "Renaissance",
  "XVIIe siècle": "XVIIe siècle",
  Lumières: "Lumières",
  "XIXe siècle": "XIXe siècle",
  "XXe siècle": "XXe siècle",
  Contemporain: "Époque contemporaine",
  Intemporel: "Intemporels",
};

export const PLAGE_EPOQUE: Record<EpoqueNuage, string> = {
  Antiquité: "v. 800 av. J.-C. – 476",
  "Moyen Âge": "476 – 1492",
  Renaissance: "XVe – XVIe s.",
  "XVIIe siècle": "1600 – 1700",
  Lumières: "XVIIIe s.",
  "XIXe siècle": "1800 – 1900",
  "XXe siècle": "1900 – 2000",
  Contemporain: "depuis 2000",
  Intemporel: "sans date précise",
};

// Adresse de chaque époque sur la frise : /categories/epoques/#antiquite
export const ancreEpoque = (e: EpoqueNuage) => (e === "Intemporel" ? "intemporels" : slug(e));

const ROMAINS: [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

function romain(n: number): string {
  let r = "";
  for (const [v, s] of ROMAINS)
    while (n >= v) {
      r += s;
      n -= v;
    }
  return r;
}

// Siècle d'une année (pas d'année 0) : -470 → « Ve s. av. J.-C. », 1843 → « XIXe s. »
export function siecle(annee: number): string {
  const n = Math.ceil(Math.abs(annee) / 100);
  const r = `${romain(n)}${n === 1 ? "er" : "e"} s.`;
  return annee < 0 ? `${r} av. J.-C.` : r;
}

export type EntreeFrise =
  | { k: "siecle"; label: string }
  | { k: "repere"; r: Repere }
  | { k: "nuage"; n: NuageResume }
  | { k: "sans-date" };

// Contenu d'une époque dans l'ordre du temps : nuages datés et repères mêlés,
// avec un repère de siècle à chaque changement, puis les nuages sans date.
export function entreesEpoque(nuages: NuageResume[], reperes: Repere[]): EntreeFrise[] {
  const dates: { annee: number; e: EntreeFrise }[] = [
    ...nuages
      .filter((n) => n.date_debut !== undefined)
      .map((n) => ({ annee: n.date_debut!, e: { k: "nuage", n } as EntreeFrise })),
    ...reperes.map((r) => ({ annee: r.annee, e: { k: "repere", r } as EntreeFrise })),
  ].sort((a, b) => a.annee - b.annee || (a.e.k === "nuage" ? -1 : 1));

  const sortie: EntreeFrise[] = [];
  let dernier = "";
  for (const { annee, e } of dates) {
    const s = siecle(annee);
    if (s !== dernier) sortie.push({ k: "siecle", label: s });
    dernier = s;
    sortie.push(e);
  }
  const sansDate = nuages.filter((n) => n.date_debut === undefined).sort((a, b) => a.titre.localeCompare(b.titre, "fr"));
  if (sansDate.length && sortie.length) sortie.push({ k: "sans-date" });
  for (const n of sansDate) sortie.push({ k: "nuage", n });
  return sortie;
}
