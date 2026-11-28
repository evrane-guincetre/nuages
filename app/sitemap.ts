import type { MetadataRoute } from "next";
import { getNuages, getResumes } from "@/lib/content";
import { toutesCategories } from "@/lib/categories";
import { SITE } from "@/lib/site";

// Généré en fichier statique /sitemap.xml au build (output: "export").
// Se met à jour tout seul quand un nuage ou une catégorie est ajouté.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/categories/", "/categories/epoques/", "/ciel-entier/", "/frise/"];
  const nuages = getNuages().map((n) => `/nuage/${n.id}/`);
  const categories = toutesCategories(getResumes()).map((c) => `/categories/${c.slug}/`);

  return [...pages, ...categories, ...nuages].map((p) => ({ url: `${SITE}${p}` }));
}
