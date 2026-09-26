"use client";

import { useState } from "react";
import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte, pourRecherche } from "@/lib/types";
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
        className="verre mb-5 w-full rounded-full px-5 py-3 text-[15px] placeholder:text-[var(--encre-douce)] focus:outline-none focus:ring-2 focus:ring-sky-400/60"
      />
      {!liste.length ? (
        <p className="verre rounded-3xl p-8 text-center text-[var(--encre-douce)]">
          {Object.keys(lectures).length ? "Aucun résultat." : "Tu n'as encore lu aucun nuage. Ouvre celui du jour !"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {liste.map((n) => {
            const l = lectures[n.id];
            return (
              <li key={n.id}>
                <Link href={`/nuage/${n.id}/`} className="verre flex items-center gap-3 rounded-2xl p-2 pr-4 transition hover:brightness-105">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.vignette} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="teinte-texte block text-[10px] font-semibold tracking-wider uppercase" style={{ color: TYPE_INFO[n.type].teinte }}>
                      {TYPE_INFO[n.type].label}
                    </span>
                    <span className="block truncate font-serif text-lg leading-tight">{n.titre}</span>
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
