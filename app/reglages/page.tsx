import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Reglages from "@/components/pages/Reglages";

export const metadata: Metadata = { title: "Réglages" };

export default function PageReglages() {
  return (
    <PageCadre titre="Réglages" sousTitre="Tout est enregistré sur cet appareil.">
      <Reglages nuages={getResumes()} />
    </PageCadre>
  );
}
