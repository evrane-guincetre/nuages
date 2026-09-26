"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { EPOQUES, THEMES, TYPES, type NuageResume } from "@/content/schema";
import { TYPE_INFO, pourRecherche } from "@/lib/types";
import { aReviser, useHydrate, useNuages } from "@/lib/store";
import CarteNuage from "./CarteNuage";

type Statut = "tous" | "non-lus" | "lus" | "a-revoir" | "favoris";

const selectCls =
  "verre rounded-full px-3.5 py-2 text-sm text-[var(--encre)] focus:outline-none focus:ring-2 focus:ring-sky-400/60";

// « Le ciel entier » : tous les nuages, avec recherche et filtres
export default function Archive({ nuages }: { nuages: NuageResume[] }) {
  const params = useSearchParams();
  const pret = useHydrate();
  const lectures = useNuages((s) => s.lectures);
  const revisions = useNuages((s) => s.revisions);
  const favoris = useNuages((s) => s.favoris);

  const [texte, setTexte] = useState(params.get("q") ?? "");
  const [type, setType] = useState(params.get("type") ?? "");
  const [epoque, setEpoque] = useState(params.get("epoque") ?? "");
  const [theme, setTheme] = useState(params.get("theme") ?? "");
  const [statut, setStatut] = useState<Statut>((params.get("statut") as Statut) ?? "tous");

  const q = pourRecherche(texte.trim());
  const liste = nuages.filter((n) => {
    if (type && n.type !== type) return false;
    if (epoque && n.epoque !== epoque) return false;
    if (theme && !n.themes.includes(theme as (typeof THEMES)[number]) && !n.tags.includes(theme)) return false;
    if (pret && statut !== "tous") {
      const lu = !!lectures[n.id];
      if (statut === "lus" && !lu) return false;
      if (statut === "non-lus" && lu) return false;
      if (statut === "a-revoir" && !aReviser(revisions[n.id])) return false;
      if (statut === "favoris" && !favoris.includes(n.id)) return false;
    }
    if (q) {
      const champ = pourRecherche([n.titre, n.accroche, n.region, ...n.tags, ...n.themes].join(" "));
      if (!q.split(/\s+/).every((mot) => champ.includes(mot))) return false;
    }
    return true;
  });

  const filtres = [type, epoque, theme, statut !== "tous" ? statut : "", texte].filter(Boolean).length;

  return (
    <>
      <div className="mb-6 flex flex-col gap-3">
        <input
          type="search"
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Rechercher un philosophe, une idée, un mot…"
          aria-label="Rechercher"
          className="verre w-full rounded-full px-5 py-3 text-[15px] text-[var(--encre)] placeholder:text-[var(--encre-douce)] focus:outline-none focus:ring-2 focus:ring-sky-400/60"
        />
        <div className="flex flex-wrap gap-2">
          <select value={type} onChange={(e) => setType(e.target.value)} className={selectCls} aria-label="Type">
            <option value="">Tous les types</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {TYPE_INFO[t].pluriel}
              </option>
            ))}
          </select>
          <select value={epoque} onChange={(e) => setEpoque(e.target.value)} className={selectCls} aria-label="Époque">
            <option value="">Toutes les époques</option>
            {EPOQUES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={selectCls} aria-label="Thème">
            <option value="">Tous les thèmes</option>
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={statut}
            onChange={(e) => setStatut(e.target.value as Statut)}
            className={selectCls}
            aria-label="Statut"
          >
            <option value="tous">Lus et pas lus</option>
            <option value="non-lus">Pas encore lus</option>
            <option value="lus">Déjà lus</option>
            <option value="a-revoir">À revoir</option>
            <option value="favoris">Favoris</option>
          </select>
          {filtres > 0 && (
            <button
              type="button"
              onClick={() => {
                setTexte("");
                setType("");
                setEpoque("");
                setTheme("");
                setStatut("tous");
              }}
              className="rounded-full px-3 py-2 text-sm text-[var(--encre-douce)] underline underline-offset-4"
            >
              Tout effacer
            </button>
          )}
        </div>
        <p className="text-sm text-[var(--encre-douce)]">
          {liste.length} nuage{liste.length > 1 ? "s" : ""} sur {nuages.length}
        </p>
      </div>

      {liste.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {liste.map((n) => (
            <CarteNuage key={n.id} nuage={n} pret={pret} />
          ))}
        </div>
      ) : (
        <p className="verre rounded-3xl p-8 text-center text-[var(--encre-douce)]">Aucun nuage ne correspond.</p>
      )}
    </>
  );
}
