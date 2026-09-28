"use client";

import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { dateCourte } from "@/lib/types";
import { aReviser, useHydrate, useNuages } from "@/lib/store";
import TypeNuage from "@/components/ui/TypeNuage";
import { PastilleStatut } from "./Statut";

export function Vide({ children }: { children: React.ReactNode }) {
  return (
    <p className="carte rounded-[var(--rayon-carte)] p-8 text-center font-serif text-[1.2rem] text-[var(--encre-douce)] italic">
      {children}
    </p>
  );
}

// Liste compacte : image, titre, statut (lu / pas lu) et date de dernière lecture
export default function ListeNuages({ nuages, vide }: { nuages: NuageResume[]; vide?: string }) {
  const pret = useHydrate();
  const lus = useNuages((s) => s.lus);
  const revisions = useNuages((s) => s.revisions);

  if (!nuages.length) return <Vide>{vide ?? "Aucun nuage pour l'instant."}</Vide>;

  return (
    <ul className="flex flex-col gap-2">
      {nuages.map((n) => {
        const l = pret ? lus[n.id] : undefined;
        const revoir = pret && aReviser(revisions[n.id]);
        return (
          <li key={n.id}>
            <Link
              href={`/nuage/${n.id}/`}
              className="carte flex min-h-[72px] items-center gap-3 rounded-[var(--rayon-moyen)] p-2 pr-4 transition hover:-translate-y-0.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={n.vignette} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-[12px] object-cover" />
              <span className="min-w-0 flex-1">
                <TypeNuage type={n.type} suffixe={n.epoque} />
                <span className="block truncate font-serif text-[1.2rem] leading-tight font-semibold">{n.titre}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1 text-right text-[11.5px] text-[var(--encre-douce)]">
                {revoir || l ? <PastilleStatut revoir={revoir} lu={!!l} /> : <span>pas lu</span>}
                {l && <span>le {dateCourte(l)}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
