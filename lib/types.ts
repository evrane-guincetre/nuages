import type { NuageType } from "@/content/schema";

export const TYPE_INFO: Record<NuageType, { label: string; teinte: string }> = {
  philosophe: { label: "Philosophe", teinte: "#e0b64a" },
  concept: { label: "Concept", teinte: "#6fb3e8" },
  question: { label: "Grande question", teinte: "#a38be0" },
  livre: { label: "Livre", teinte: "#f08a7a" },
  courant: { label: "Courant de pensée", teinte: "#5fc4a8" },
  experience: { label: "Expérience de pensée", teinte: "#4cc3c9" },
  citation: { label: "Citation expliquée", teinte: "#e889b5" },
  culture: { label: "Culture générale", teinte: "#d9b98a" },
};

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

// "2026-09-26" -> "26 septembre 2026"
export function dateFr(iso: string): string {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}`;
}

export function compterMots(texte: string): number {
  return texte.split(/\s+/).filter(Boolean).length;
}

// Retire la syntaxe [[mot]] du glossaire pour compter ou afficher du texte brut
export function texteBrut(texte: string): string {
  return texte.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1");
}
