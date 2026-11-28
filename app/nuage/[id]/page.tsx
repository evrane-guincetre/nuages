import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNuage, getNuages, toResume } from "@/lib/content";
import { compterMots, texteBrut } from "@/lib/types";
import Lecture from "@/components/reader/Lecture";
import Sources from "@/components/reader/Sources";

export const dynamicParams = false;

export function generateStaticParams() {
  return getNuages().map((n) => ({ id: n.id }));
}

export async function generateMetadata({ params }: PageProps<"/nuage/[id]">): Promise<Metadata> {
  const { id } = await params;
  const n = getNuage(id);
  if (!n) return {};
  return {
    title: n.titre,
    description: n.accroche,
    alternates: { canonical: `/nuage/${n.id}/` },
    openGraph: { title: n.titre, description: n.accroche, images: [`${n.image.src}-960.webp`] },
  };
}

export default async function PageNuage({ params }: PageProps<"/nuage/[id]">) {
  const { id } = await params;
  const nuage = getNuage(id);
  if (!nuage) notFound();

  const lies = nuage.lies.flatMap((l) => {
    const n = getNuage(l);
    return n ? [toResume(n)] : [];
  });
  const mots = nuage.approfondissement.reduce((t, s) => t + compterMots(texteBrut(s.texte)), 0);

  return (
    <Lecture
      nuage={nuage}
      lies={lies}
      minutesPlusLoin={Math.max(1, Math.round(mots / 200))}
      sources={<Sources nuage={nuage} />}
    />
  );
}
