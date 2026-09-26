"use client";

import type { Note } from "./store";
import { dateFr } from "./types";
import { aujourdhui } from "./jour";

export function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Markdown lisible, avec un repère caché par note pour pouvoir le réimporter
export function notesEnMarkdown(notes: Record<string, Note>, titres: Record<string, string>): string {
  const blocs = Object.entries(notes)
    .sort((a, b) => b[1].modifie.localeCompare(a[1].modifie))
    .map(
      ([id, n]) =>
        `## ${titres[id] ?? id}\n<!-- nuage: ${id} | modifie: ${n.modifie} -->\n\n${n.texte.trim()}\n\n---\n`
    );
  return `# Mes notes — Nuages\n\nExporté le ${dateFr(aujourdhui())}.\n\n${blocs.join("\n")}`;
}

// Lit un fichier exporté (Markdown des notes ou sauvegarde complète JSON)
export function lireNotes(contenu: string): Record<string, Note> {
  const trim = contenu.trim();
  if (trim.startsWith("{")) {
    const data = JSON.parse(trim);
    const notes = data?.state?.notes ?? data?.notes;
    if (!notes || typeof notes !== "object") throw new Error("Aucune note dans ce fichier.");
    return notes as Record<string, Note>;
  }
  const notes: Record<string, Note> = {};
  const re = /<!-- nuage: ([a-z0-9-]+) \| modifie: ([^ ]+) -->\n\n([\s\S]*?)\n\n---\n/g;
  for (const m of contenu.replace(/\r\n/g, "\n").matchAll(re)) {
    notes[m[1]] = { texte: m[3], modifie: m[2] };
  }
  if (!Object.keys(notes).length) throw new Error("Aucune note reconnue dans ce fichier.");
  return notes;
}
