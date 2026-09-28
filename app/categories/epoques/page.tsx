import type { Metadata } from "next";
import Link from "next/link";
import { getReperes, getResumes } from "@/lib/content";
import PageCadre from "@/components/pages/PageCadre";
import Frise from "@/components/pages/Frise";

export const metadata: Metadata = { title: "Époques" };

// La frise de toutes les époques : /categories/epoques/#antiquite ouvre directement l'Antiquité
export default function PageEpoques() {
  return (
    <PageCadre
      titre="Époques"
      sousTitre={
        <>
          <Link href="/categories/" className="underline underline-offset-4">
            ← Catégories
          </Link>{" "}
          · Tous les nuages sur une seule frise, de l&apos;Antiquité à aujourd&apos;hui.
        </>
      }
      large
      onglets="categories"
    >
      <Frise nuages={getResumes()} reperes={getReperes()} />
    </PageCadre>
  );
}
