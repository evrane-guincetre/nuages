import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Progression from "@/components/pages/Progression";

export const metadata: Metadata = { title: "Progression" };

export default function PageProgression() {
  return (
    <PageCadre titre="Progression" sousTitre="Ta série, tes lectures, tes quiz et les époques explorées." large onglets="progres">
      <Progression nuages={getResumes()} />
    </PageCadre>
  );
}
