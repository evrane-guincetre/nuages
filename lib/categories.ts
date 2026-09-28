import { EPOQUES, THEMES, TYPES, type NuageResume } from "@/content/schema";
import { TYPE_INFO, slug } from "./types";
import { LIBELLE_EPOQUE, ancreEpoque } from "./frise";

export type Categorie = {
  slug: string;
  label: string;
  teinte?: string;
  ids: string[];
  href?: string; // lien à la place de la liste /categories/<slug>/
  page?: false; // pas de page de liste propre
};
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
      // Chaque époque ouvre la frise directement à sa place
      items: [
        { slug: "epoques", label: "Toutes les époques", ids: nuages.map((n) => n.id), href: "/categories/epoques/", page: false as const },
        ...[...EPOQUES, "Intemporel" as const].map((e) => ({
          slug: `epoque-${slug(e === "Intemporel" ? "Intemporels" : e)}`,
          label: LIBELLE_EPOQUE[e],
          ids: nuages.filter((n) => n.epoque === e).map((n) => n.id),
          href: `/categories/epoques/#${ancreEpoque(e)}`,
        })),
      ],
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

// Catégories qui ont leur propre page de liste
export function toutesCategories(nuages: NuageResume[]): Categorie[] {
  return categories(nuages)
    .flatMap((g) => g.items)
    .filter((c) => c.page !== false);
}
