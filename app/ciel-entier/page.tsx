import { Suspense } from "react";
import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Archive from "@/components/pages/Archive";

export const metadata: Metadata = { title: "Le ciel entier" };

export default function PageCielEntier() {
  const nuages = getResumes();
  return (
    <PageCadre titre="Tout le ciel" sousTitre="Tous les nuages, à explorer librement." large onglets="categories">
      <Suspense>
        <Archive nuages={nuages} />
      </Suspense>
    </PageCadre>
  );
}
