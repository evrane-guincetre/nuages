import type { NuageType } from "@/content/schema";
import { aujourdhui } from "./jour";

// La couleur de chaque type vient du thème (theme/theme.ts → TEINTES) et change
// entre le jour et la nuit : on passe donc par une variable CSS.
export const TYPE_INFO: Record<NuageType, { label: string; court: string; pluriel: string; teinte: string }> = {
  philosophe: { court: "Philosophe", label: "Philosophe", pluriel: "Philosophes", teinte: "var(--type-philosophe)" },
  concept: { court: "Concept", label: "Concept", pluriel: "Concepts", teinte: "var(--type-concept)" },
  question: { court: "Question", label: "Question", pluriel: "Grandes questions", teinte: "var(--type-question)" },
  livre: { court: "Livre", label: "Livre", pluriel: "Livres", teinte: "var(--type-livre)" },
  courant: { court: "Courant", label: "Courant", pluriel: "Courants de pensée", teinte: "var(--type-courant)" },
  experience: { court: "Expérience", label: "Expérience de pensée", pluriel: "Expériences de pensée", teinte: "var(--type-experience)" },
  citation: { court: "Citation", label: "Citation", pluriel: "Citations expliquées", teinte: "var(--type-citation)" },
  culture: { court: "Culture", label: "Culture générale", pluriel: "Culture générale", teinte: "var(--type-culture)" },
};

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const MOIS_COURTS = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

// Accepte "2026-09-26" ou une date-heure ISO (convertie en date de Paris)
function jourIso(iso: string): [number, number, number] {
  const d = iso.includes("T") ? aujourdhui(new Date(iso)) : iso;
  const [a, m, j] = d.split("-").map(Number);
  return [a, m, j];
}

// "26 septembre 2026"
export function dateFr(iso: string): string {
  const [a, m, j] = jourIso(iso);
  return `${j === 1 ? "1er" : j} ${MOIS[m - 1]} ${a}`;
}

// "26 sept." (l'année n'est ajoutée que si ce n'est pas l'année en cours)
export function dateCourte(iso: string): string {
  const [a, m, j] = jourIso(iso);
  const annee = a !== Number(aujourdhui().slice(0, 4)) ? ` ${a}` : "";
  return `${j === 1 ? "1er" : j} ${MOIS_COURTS[m - 1]}${annee}`;
}

export function compterMots(texte: string): number {
  return texte.split(/\s+/).filter(Boolean).length;
}

// Retire la syntaxe [[mot]] du glossaire pour compter ou afficher du texte brut
export function texteBrut(texte: string): string {
  return texte.replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1");
}

// "Moyen Âge" -> "moyen-age"
export function slug(texte: string): string {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Normalise pour la recherche : minuscules, sans accents
export function pourRecherche(texte: string): string {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}
