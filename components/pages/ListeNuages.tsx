"use client";

import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte } from "@/lib/types";
import { aReviser, useHydrate, useNuages } from "@/lib/store";

// Liste compacte : image, titre, statut (lu / pas lu) et date de dernière lecture
export default function ListeNuages({ nuages, vide }: { nuages: NuageResume[]; vide?: string }) {
  const pret = useHydrate();
  const lectures = useNuages((s) => s.lectures);
  const revisions = useNuages((s) => s.revisions);

  if (!nuages.length) {
    return <p className="verre rounded-3xl p-8 text-center text-[var(--encre-douce)]">{vide ?? "Aucun nuage pour l'instant."}</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {nuages.map((n) => {
        const l = pret ? lectures[n.id] : undefined;
        const revoir = pret && aReviser(revisions[n.id]);
        return (
          <li key={n.id}>
            <Link
              href={`/nuage/${n.id}/`}
              className="verre flex items-center gap-3 rounded-2xl p-2 pr-4 transition hover:brightness-105"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={n.vignette} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1">
                <span className="teinte-texte block text-[10px] font-semibold tracking-wider uppercase" style={{ color: TYPE_INFO[n.type].teinte }}>
                  {TYPE_INFO[n.type].label} · {n.epoque}
                </span>
                <span className="block truncate font-serif text-lg leading-tight">{n.titre}</span>
              </span>
              <span className="shrink-0 text-right text-xs">
                {revoir ? (
                  <span className="rounded-full bg-violet-200 px-2 py-0.5 font-semibold text-violet-900">↻ à revoir</span>
                ) : l ? (
                  <span className="rounded-full bg-amber-200 px-2 py-0.5 font-semibold text-amber-900">✓ lu</span>
                ) : (
                  <span className="text-[var(--encre-douce)]">pas lu</span>
                )}
                {l && <span className="mt-1 block text-[var(--encre-douce)]">le {dateCourte(l.derniere)}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
