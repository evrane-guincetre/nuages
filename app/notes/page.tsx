import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import MesNotes from "@/components/pages/MesNotes";

export const metadata: Metadata = { title: "Mes notes" };

export default function PageNotes() {
  return (
    <PageCadre
      titre="Mes notes"
      sousTitre="Tout ce que tu as retenu. Exporte-les de temps en temps : elles ne sont gardées que sur cet appareil."
    >
      <MesNotes nuages={getResumes()} />
    </PageCadre>
  );
}
