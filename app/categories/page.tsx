import type { Metadata } from "next";
import { getResumes } from "@/lib/content";
import { categories } from "@/lib/categories";
import PageCadre from "@/components/pages/PageCadre";
import ListeCategories from "@/components/pages/ListeCategories";

export const metadata: Metadata = { title: "Catégories" };

export default function PageCategories() {
  const nuages = getResumes();
  return (
    <PageCadre titre="Catégories" sousTitre="Types de sujets, époques et grands thèmes : où en es-tu ?" large onglets="categories">
      <ListeCategories groupes={categories(nuages)} tous={nuages.map((n) => n.id)} />
    </PageCadre>
  );
}
