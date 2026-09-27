import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Frise from "@/components/pages/Frise";

export const metadata: Metadata = { title: "Frise" };

export default function PageFrise() {
  return (
    <PageCadre titre="Frise" sousTitre="Les penseurs et les œuvres, de l'Antiquité à aujourd'hui. Touche un point pour ouvrir son nuage." large onglets="categories">
      <Frise nuages={getResumes()} />
    </PageCadre>
  );
}
