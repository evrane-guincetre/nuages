import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Historique from "@/components/pages/Historique";

export const metadata: Metadata = { title: "Mon historique" };

export default function PageHistorique() {
  return (
    <PageCadre titre="Mon historique" sousTitre="Les nuages que tu as ouverts ou lus, du plus récent au plus ancien." onglets="progres">
      <Historique nuages={getResumes()} />
    </PageCadre>
  );
}
