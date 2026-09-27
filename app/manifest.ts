import type { MetadataRoute } from "next";
import { CIELS } from "@/theme/theme";

export const dynamic = "force-static";

// Application installable (PWA). Android affiche un écran de démarrage avec
// background_color, l'icône et le nom.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nuages",
    short_name: "Nuages",
    description: "Chaque jour, un nuage de culture générale et de philosophie à explorer.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: CIELS.nuit.haut,
    theme_color: CIELS.nuit.haut,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
