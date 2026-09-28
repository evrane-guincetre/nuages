"use client";

import Link from "next/link";
import type { GroupeCategories } from "@/lib/categories";
import { useHydrate, useNuages } from "@/lib/store";

export function Barre({ valeur, total, teinte }: { valeur: number; total: number; teinte?: string }) {
  const pct = total ? Math.round((valeur / total) * 100) : 0;
  return (
    <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--champ-bord)" }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${pct}%`, background: teinte ?? "var(--accent)" }}
      />
    </div>
  );
}

// Toutes les catégories avec le nombre de nuages, le nombre de lus et une barre
export default function ListeCategories({ groupes, tous }: { groupes: GroupeCategories[]; tous: string[] }) {
  const pret = useHydrate();
  const lusStock = useNuages((s) => s.lus);
  const tousLus = pret ? tous.filter((id) => lusStock[id]).length : 0;

  return (
    <div className="flex flex-col gap-10">
      {/* Accès direct à la liste complète, avant les catégories */}
      <Link
        href="/ciel-entier/"
        className="carte flex flex-col gap-2 rounded-[var(--rayon-carte)] p-5 transition hover:-translate-y-0.5"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-serif text-[1.55rem] font-semibold">Tous les sujets</span>
          <span className="shrink-0 text-xs text-[var(--encre-douce)] tabular-nums">
            {tousLus} / {tous.length} lu{tousLus > 1 ? "s" : ""}
          </span>
        </span>
        <Barre valeur={tousLus} total={tous.length} />
        <span className="text-xs text-[var(--encre-douce)]">
          {tous.length} nuages, à parcourir, trier et rechercher librement →
        </span>
      </Link>
      {groupes.map((g) => (
        <section key={g.titre}>
          <h2 className="mb-3 font-serif text-[1.7rem] font-semibold">{g.titre}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((c) => {
              const lus = pret ? c.ids.filter((id) => lusStock[id]).length : 0;
              const vide = c.ids.length === 0;
              return (
                <Link
                  key={c.slug}
                  href={c.href ?? `/categories/${c.slug}/`}
                  className={`carte flex flex-col gap-2 rounded-[var(--rayon-carte)] p-4 transition hover:-translate-y-0.5 ${vide ? "opacity-55" : ""}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="flex items-center gap-2 font-serif text-[1.2rem] font-semibold">
                      {c.teinte && <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.teinte }} />}
                      {c.label}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--encre-douce)] tabular-nums">
                      {lus} / {c.ids.length} lu{lus > 1 ? "s" : ""}
                    </span>
                  </span>
                  <Barre valeur={lus} total={c.ids.length} teinte={c.teinte} />
                  <span className="text-xs text-[var(--encre-douce)]">
                    {vide ? "Bientôt" : `${c.ids.length} nuage${c.ids.length > 1 ? "s" : ""}`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
