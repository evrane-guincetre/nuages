"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useNuages } from "@/lib/store";
import { dateCourte } from "@/lib/types";

// Zone « Ce que j'ai retenu » : sauvegarde automatique pendant la frappe
export default function NotesLecture({ id }: { id: string }) {
  const note = useNuages((s) => s.notes[id]);
  const ecrireNote = useNuages((s) => s.ecrireNote);
  const [texte, setTexte] = useState(note?.texte ?? "");
  const [etat, setEtat] = useState<"" | "…" | "✓">("");
  const minuteur = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Enregistre ce qui reste en attente si on quitte la page
  const enAttente = useRef<string | null>(null);
  useEffect(
    () => () => {
      clearTimeout(minuteur.current);
      if (enAttente.current !== null) useNuages.getState().ecrireNote(id, enAttente.current);
    },
    [id]
  );

  const changer = (v: string) => {
    setTexte(v);
    setEtat("…");
    enAttente.current = v;
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => {
      ecrireNote(id, v);
      enAttente.current = null;
      setEtat("✓");
    }, 500);
  };

  return (
    <section id="notes" aria-labelledby="titre-notes" className="verre scroll-mt-20 rounded-[2rem] p-6 sm:p-10">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="titre-notes" className="font-serif text-2xl">
          Ce que j&apos;ai retenu
        </h2>
        <Link href="/notes/" className="text-xs text-[var(--encre-douce)] underline underline-offset-4">
          Toutes mes notes
        </Link>
      </div>
      <textarea
        value={texte}
        onChange={(e) => changer(e.target.value)}
        rows={4}
        placeholder="Une idée, une question, un lien avec autre chose…"
        className="lecture mt-4 w-full resize-y rounded-2xl border border-white/60 bg-white/40 p-4 text-[var(--encre)] placeholder:text-[var(--encre-douce)] focus:outline-none focus:ring-2 focus:ring-sky-400/60 dark:border-white/10 dark:bg-white/5"
      />
      <p className="mt-2 text-xs text-[var(--encre-douce)]" aria-live="polite">
        {etat === "…"
          ? "Enregistrement…"
          : note
            ? `${etat === "✓" ? "Enregistré ✓ · " : ""}Modifié le ${dateCourte(note.modifie)} à ${new Date(note.modifie).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
            : "Enregistré automatiquement sur cet appareil."}
      </p>
    </section>
  );
}
