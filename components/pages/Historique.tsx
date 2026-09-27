"use client";

import { useState } from "react";
import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { dateCourte, pourRecherche } from "@/lib/types";
import TypeNuage from "@/components/ui/TypeNuage";
import { useHydrate, useNuages } from "@/lib/store";

// Tous les nuages lus, du plus récent au plus ancien
export default function Historique({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const lectures = useNuages((s) => s.lectures);
  const [texte, setTexte] = useState("");
  if (!pret) return null;

  const q = pourRecherche(texte.trim());
  const liste = nuages
    .filter((n) => lectures[n.id])
    .filter((n) => !q || pourRecherche(`${n.titre} ${n.tags.join(" ")}`).includes(q))
    .sort((a, b) => lectures[b.id].derniere.localeCompare(lectures[a.id].derniere));

  return (
    <>
      <input
        type="search"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Rechercher dans mon historique…"
        aria-label="Rechercher dans l'historique"
        className="champ mb-5 w-full text-[15px]"
      />
      {!liste.length ? (
        <p className="carte rounded-[var(--rayon-carte)] p-8 text-center text-[var(--encre-douce)]">
          {Object.keys(lectures).length ? "Aucun résultat." : "Tu n'as encore lu aucun nuage. Ouvre celui du jour !"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {liste.map((n) => {
            const l = lectures[n.id];
            return (
              <li key={n.id}>
                <Link href={`/nuage/${n.id}/`} className="carte flex min-h-[72px] items-center gap-3 rounded-[var(--rayon-moyen)] p-2 pr-4 transition hover:-translate-y-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.vignette} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-[12px] object-cover" />
                  <span className="min-w-0 flex-1">
                    <TypeNuage type={n.type} />
                    <span className="block truncate font-serif text-[1.2rem] leading-tight font-semibold">{n.titre}</span>
                    <span className="block text-xs text-[var(--encre-douce)]">
                      {l.fois} lecture{l.fois > 1 ? "s" : ""} · 1re le {dateCourte(l.premiere)}
                      {l.quiz && ` · quiz ${l.quiz.score}/${l.quiz.total}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-[var(--encre-douce)]">
                    Lu le
                    <span className="block font-medium text-[var(--encre)]">{dateCourte(l.derniere)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
