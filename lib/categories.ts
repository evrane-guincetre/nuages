import { EPOQUES, THEMES, TYPES, type NuageResume } from "@/content/schema";
import { TYPE_INFO, slug } from "./types";

export type Categorie = { slug: string; label: string; teinte?: string; ids: string[] };
export type GroupeCategories = { titre: string; items: Categorie[] };

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Toutes les catégories : types de sujets, époques et grands thèmes
export function categories(nuages: NuageResume[]): GroupeCategories[] {
  return [
    {
      titre: "Types de sujets",
      items: TYPES.map((t) => ({
        slug: `type-${t}`,
        label: TYPE_INFO[t].pluriel,
        teinte: TYPE_INFO[t].teinte,
        ids: nuages.filter((n) => n.type === t).map((n) => n.id),
      })),
    },
    {
      titre: "Époques",
      items: EPOQUES.map((e) => ({
        slug: `epoque-${slug(e)}`,
        label: e,
        ids: nuages.filter((n) => n.epoque === e).map((n) => n.id),
      })),
    },
    {
      titre: "Grands thèmes",
      items: THEMES.map((th) => ({
        slug: `theme-${slug(th)}`,
        label: majuscule(th),
        ids: nuages.filter((n) => n.themes.includes(th)).map((n) => n.id),
      })),
    },
  ];
}

export function toutesCategories(nuages: NuageResume[]): Categorie[] {
  return categories(nuages).flatMap((g) => g.items);
}
