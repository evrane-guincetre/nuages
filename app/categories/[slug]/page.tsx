import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getResumes } from "@/lib/content";
import { toutesCategories } from "@/lib/categories";
import PageCadre from "@/components/pages/PageCadre";
import ListeNuages from "@/components/pages/ListeNuages";

export const dynamicParams = false;

export function generateStaticParams() {
  return toutesCategories(getResumes()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = toutesCategories(getResumes()).find((x) => x.slug === slug);
  return {
    title: c?.label ?? "Catégorie",
    description: c ? `Tous les nuages de la catégorie « ${c.label} » : culture générale et philosophie, expliquées simplement.` : undefined,
    alternates: { canonical: `/categories/${slug}/` },
  };
}

export default async function PageCategorie({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const nuages = getResumes();
  const c = toutesCategories(nuages).find((x) => x.slug === slug);
  if (!c) notFound();
  const liste = nuages.filter((n) => c.ids.includes(n.id));

  return (
    <PageCadre
      onglets="categories"
      titre={c.label}
      sousTitre={
        <>
          <Link href="/categories/" className="underline underline-offset-4">
            ← Catégories
          </Link>{" "}
          · {liste.length} nuage{liste.length > 1 ? "s" : ""}
          {c.href && (
            <>
              {" · "}
              <Link href={c.href} className="underline underline-offset-4">
                Voir sur la frise
              </Link>
            </>
          )}
        </>
      }
    >
      <ListeNuages nuages={liste} vide="Pas encore de nuage dans cette catégorie : il en arrivera avec les prochains lots." />
    </PageCadre>
  );
}
