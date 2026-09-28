"use client";

import { useState } from "react";
import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { dateCourte, pourRecherche } from "@/lib/types";
import TypeNuage from "@/components/ui/TypeNuage";
import { aReviser, useHydrate, useNuages } from "@/lib/store";
import { PastilleStatut } from "./Statut";

type Filtre = "tous" | "lus" | "non-lus";

// Tous les nuages ouverts (ou marqués comme lus), du plus récent au plus ancien
export default function Historique({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const ouverts = useNuages((s) => s.ouverts);
  const lus = useNuages((s) => s.lus);
  const quiz = useNuages((s) => s.quiz);
  const revisions = useNuages((s) => s.revisions);
  const [texte, setTexte] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  if (!pret) return null;

  // Moment le plus récent : dernière ouverture, ou date de coche « lu »
  const recent = (id: string) => {
    const o = ouverts[id]?.dates.at(-1) ?? "";
    const l = lus[id] ?? "";
    return o > l ? o : l;
  };

  const q = pourRecherche(texte.trim());
  const vus = nuages.filter((n) => ouverts[n.id] || lus[n.id]);
  const liste = vus
    .filter((n) => filtre === "tous" || (filtre === "lus") === !!lus[n.id])
    .filter((n) => !q || pourRecherche(`${n.titre} ${n.tags.join(" ")}`).includes(q))
    .sort((a, b) => recent(b.id).localeCompare(recent(a.id)));

  const filtres: { v: Filtre; label: string }[] = [
    { v: "tous", label: "Tous" },
    { v: "lus", label: "Lus" },
    { v: "non-lus", label: "Ouverts, pas encore lus" },
  ];

  return (
    <>
      <input
        type="search"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Rechercher dans mon historique…"
        aria-label="Rechercher dans l'historique"
        className="champ mb-3 w-full text-[15px]"
      />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtrer l'historique">
        {filtres.map((f) => (
          <button
            key={f.v}
            type="button"
            onClick={() => setFiltre(f.v)}
            aria-pressed={filtre === f.v}
            className={`carte rounded-full px-3.5 py-1.5 text-sm ${filtre === f.v ? "!border-[var(--accent)] font-semibold" : "text-[var(--encre-douce)]"}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {!liste.length ? (
        <p className="carte rounded-[var(--rayon-carte)] p-8 text-center text-[var(--encre-douce)]">
          {vus.length ? "Aucun résultat." : "Tu n'as encore ouvert aucun nuage. Ouvre celui du jour !"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {liste.map((n) => {
            const o = ouverts[n.id];
            const lu = lus[n.id];
            const qz = quiz[n.id];
            // Jours d'ouverture distincts, du plus récent au plus ancien
            const jours = [...new Set((o?.dates ?? []).map((d) => dateCourte(d)).reverse())];
            return (
              <li key={n.id}>
                <Link href={`/nuage/${n.id}/`} className="carte flex min-h-[72px] items-center gap-3 rounded-[var(--rayon-moyen)] p-2 pr-4 transition hover:-translate-y-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.vignette} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-[12px] object-cover" />
                  <span className="min-w-0 flex-1">
                    <TypeNuage type={n.type} />
                    <span className="block truncate font-serif text-[1.2rem] leading-tight font-semibold">{n.titre}</span>
                    <span className="block text-xs text-[var(--encre-douce)]">
                      {o ? `Ouvert ${o.fois} fois` : "Jamais ouvert"}
                      {jours.length > 0 && ` · ${jours.slice(0, 4).join(", ")}${jours.length > 4 ? "…" : ""}`}
                      {qz && ` · quiz ${qz.score}/${qz.total}`}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 text-right text-xs text-[var(--encre-douce)]">
                    {lu ? (
                      <>
                        <PastilleStatut lu revoir={aReviser(revisions[n.id])} />
                        <span>lu le {dateCourte(lu)}</span>
                      </>
                    ) : (
                      <span>pas encore lu</span>
                    )}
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
