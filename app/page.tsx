import type { Metadata } from "next";
import Accueil from "@/components/sky/Accueil";
import { getResumes } from "@/lib/content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Fiche d'identité du site pour Google (données structurées)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Nuages",
  url: `${SITE}/`,
  inLanguage: "fr-FR",
  description: "Chaque jour, un nuage de culture générale et de philosophie à explorer.",
  author: { "@type": "Person", name: "Evrane Guincetre" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Accueil nuages={getResumes()} />
    </>
  );
}
