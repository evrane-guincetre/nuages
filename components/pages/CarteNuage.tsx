"use client";

import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte } from "@/lib/types";
import { aReviser, useNuages } from "@/lib/store";

// Carte d'un nuage dans les grilles (image, type, titre et statut de lecture)
export default function CarteNuage({ nuage, pret }: { nuage: NuageResume; pret: boolean }) {
  const lecture = useNuages((s) => s.lectures[nuage.id]);
  const revision = useNuages((s) => s.revisions[nuage.id]);
  const favori = useNuages((s) => s.favoris.includes(nuage.id));
  const info = TYPE_INFO[nuage.type];
  const revoir = pret && aReviser(revision);

  return (
    <Link
      href={`/nuage/${nuage.id}/`}
      className="verre group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1"
    >
      <span className="relative block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={nuage.vignette} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        {pret && favori && <span className="absolute top-2 left-2 text-lg drop-shadow">★</span>}
        {pret && (lecture || revoir) && (
          <span
            className={`absolute top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              revoir ? "bg-violet-200 text-violet-900" : "bg-amber-200 text-amber-900"
            }`}
          >
            {revoir ? "↻ à revoir" : "✓ lu"}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col p-3">
        <span className="teinte-texte text-[10px] font-semibold tracking-wider uppercase" style={{ color: info.teinte }}>
          {info.label}
        </span>
        <span className="font-serif text-lg leading-tight">{nuage.titre}</span>
        <span className="mt-auto pt-1.5 text-[11px] text-[var(--encre-douce)]">
          {pret && lecture ? `Lu le ${dateCourte(lecture.derniere)}` : nuage.epoque}
        </span>
      </span>
    </Link>
  );
}
