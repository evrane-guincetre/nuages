import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Favoris from "@/components/pages/Favoris";

export const metadata: Metadata = { title: "Favoris" };

export default function PageFavoris() {
  return (
    <PageCadre titre="Favoris" sousTitre="Les nuages que tu as mis de côté." large onglets="categories">
      <Favoris nuages={getResumes()} />
    </PageCadre>
  );
}
