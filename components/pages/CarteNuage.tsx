"use client";

import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { dateCourte } from "@/lib/types";
import { aReviser, useNuages } from "@/lib/store";
import TypeNuage from "@/components/ui/TypeNuage";
import { PastilleStatut } from "./Statut";

// Carte d'un nuage dans les grilles (image, type, titre et statut de lecture)
export default function CarteNuage({ nuage, pret }: { nuage: NuageResume; pret: boolean }) {
  const lu = useNuages((s) => s.lus[nuage.id]);
  const revision = useNuages((s) => s.revisions[nuage.id]);
  const favori = useNuages((s) => s.favoris.includes(nuage.id));
  const revoir = pret && aReviser(revision);

  return (
    <Link
      href={`/nuage/${nuage.id}/`}
      className="carte group flex flex-col overflow-hidden rounded-[var(--rayon-carte)] transition hover:-translate-y-1"
    >
      <span className="relative block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={nuage.vignette} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        {pret && favori && (
          <span className="absolute top-2 left-2 grid h-7 w-7 place-items-center rounded-full bg-black/45 text-[13px] text-white">
            ♥
          </span>
        )}
        {pret && (
          <span className="absolute top-2 right-2">
            <PastilleStatut revoir={revoir} lu={!!lu} />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5 p-3">
        <TypeNuage type={nuage.type} court />
        <span className="font-serif text-[1.2rem] leading-tight font-semibold">{nuage.titre}</span>
        <span className="mt-auto pt-1 text-[11.5px] text-[var(--encre-douce)]">
          {pret && lu ? `Lu le ${dateCourte(lu)}` : nuage.epoque}
        </span>
      </span>
    </Link>
  );
}
