"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { NuageResume } from "@/content/schema";
import { dateCourte, pourRecherche } from "@/lib/types";
import { useHydrate, useNuages } from "@/lib/store";
import { lireNotes, notesEnMarkdown, telecharger } from "@/lib/fichier";
import { aujourdhui } from "@/lib/jour";
import { annoncer } from "@/components/ui/Annonce";

export const boutonCls =
  "verre rounded-full px-4 py-2.5 text-sm font-medium text-[var(--encre)] transition hover:brightness-105 active:scale-95";

export default function MesNotes({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const notes = useNuages((s) => s.notes);
  const importerNotes = useNuages((s) => s.importerNotes);
  const [texte, setTexte] = useState("");
  const fichier = useRef<HTMLInputElement>(null);
  if (!pret) return null;

  const titres = Object.fromEntries(nuages.map((n) => [n.id, n.titre]));
  const q = pourRecherche(texte.trim());
  const liste = Object.entries(notes)
    .filter(([id, n]) => !q || pourRecherche(`${titres[id] ?? id} ${n.texte}`).includes(q))
    .sort((a, b) => b[1].modifie.localeCompare(a[1].modifie));

  const exporter = () => {
    telecharger(`nuages-notes-${aujourdhui()}.md`, notesEnMarkdown(notes, titres), "text/markdown;charset=utf-8");
  };

  const importer = async (f: File) => {
    try {
      const n = importerNotes(lireNotes(await f.text()));
      annoncer(n ? `${n} note${n > 1 ? "s" : ""} importée${n > 1 ? "s" : ""} ✓` : "Tes notes étaient déjà à jour");
    } catch (e) {
      annoncer(e instanceof Error ? e.message : "Fichier illisible");
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        <button type="button" onClick={exporter} disabled={!liste.length && !Object.keys(notes).length} className={`${boutonCls} disabled:opacity-50`}>
          ⤓ Exporter (Markdown)
        </button>
        <button type="button" onClick={() => fichier.current?.click()} className={boutonCls}>
          ⤒ Importer
        </button>
        <input
          ref={fichier}
          type="file"
          accept=".md,.txt,.json,text/markdown,text/plain,application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importer(f);
            e.target.value = "";
          }}
        />
      </div>
      <input
        type="search"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Rechercher dans mes notes…"
        aria-label="Rechercher dans mes notes"
        className="verre mb-5 w-full rounded-full px-5 py-3 text-[15px] placeholder:text-[var(--encre-douce)] focus:outline-none focus:ring-2 focus:ring-sky-400/60"
      />
      {!liste.length ? (
        <p className="verre rounded-3xl p-8 text-center text-[var(--encre-douce)]">
          {Object.keys(notes).length
            ? "Aucun résultat."
            : "Pas encore de note. Dans chaque nuage, la zone « Ce que j'ai retenu » t'attend."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {liste.map(([id, n]) => (
            <li key={id}>
              <Link href={`/nuage/${id}/#notes`} className="verre block rounded-3xl p-5 transition hover:brightness-105">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-serif text-xl">{titres[id] ?? id}</span>
                  <span className="shrink-0 text-xs text-[var(--encre-douce)]">{dateCourte(n.modifie)}</span>
                </span>
                <span className="mt-2 line-clamp-4 block font-serif text-[17px] leading-relaxed whitespace-pre-line text-[var(--encre)]">
                  {n.texte}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
