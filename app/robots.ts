import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Généré en fichier statique /robots.txt au build (output: "export")
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Pages propres à chaque lecteur (stockées sur son appareil) : rien à indexer
      disallow: ["/favoris/", "/historique/", "/notes/", "/progression/", "/reglages/"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
