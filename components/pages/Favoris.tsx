"use client";

import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { useHydrate, useNuages } from "@/lib/store";
import CarteNuage from "./CarteNuage";

export default function Favoris({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const favoris = useNuages((s) => s.favoris);
  const liste = pret ? favoris.map((id) => nuages.find((n) => n.id === id)).filter((n): n is NuageResume => !!n) : [];

  if (pret && !liste.length) {
    return (
      <p className="carte rounded-[var(--rayon-carte)] p-8 text-center text-[var(--encre-douce)]">
        Aucun favori pour l&apos;instant. Ajoute un nuage avec le bouton ★ de sa page, ou par un clic droit (appui long sur
        téléphone) dans le <Link href="/" className="underline underline-offset-4">ciel</Link>.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {liste.map((n) => (
        <CarteNuage key={n.id} nuage={n} pret={pret} />
      ))}
    </div>
  );
}
