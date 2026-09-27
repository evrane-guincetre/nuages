"use client";

import { useEffect, useState } from "react";

// Lecture à voix haute avec la synthèse vocale du navigateur, en français.
// Le texte est découpé en phrases : certains navigateurs coupent les longs passages.

function morceaux(texte: string): string[] {
  const phrases = texte.replace(/\s+/g, " ").match(/[^.!?…]+[.!?…»"]*\s*/g) ?? [texte];
  const blocs: string[] = [];
  let cours = "";
  for (const p of phrases) {
    if ((cours + p).length > 220 && cours) {
      blocs.push(cours.trim());
      cours = "";
    }
    cours += p;
  }
  if (cours.trim()) blocs.push(cours.trim());
  return blocs;
}

// Markdown et [[mots du glossaire]] -> texte simple
export function texteParle(md: string): string {
  return md
    .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1")
    .replace(/==/g, "")
    .replace(/[*_#>`]/g, "")
    .replace(/\n+/g, ". ")
    .replace(/\.\s*\./g, ".");
}

export type Voix = { disponible: boolean; parle: boolean; lire: (texte: string) => void; arreter: () => void };

export function useVoix(): Voix {
  const [parle, setParle] = useState(false);
  const disponible = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const arreter = () => {
    window.speechSynthesis.cancel();
    setParle(false);
  };

  const lire = (texte: string) => {
    if (!disponible) return;
    const s = window.speechSynthesis;
    s.cancel();
    const voix = s.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
    const choisie = voix.find((v) => v.lang === "fr-FR" && v.localService) ?? voix.find((v) => v.lang === "fr-FR") ?? voix[0];
    const liste = morceaux(texte);
    liste.forEach((m, i) => {
      const u = new SpeechSynthesisUtterance(m);
      u.lang = "fr-FR";
      if (choisie) u.voice = choisie;
      u.rate = 1;
      if (i === liste.length - 1) u.onend = () => setParle(false);
      u.onerror = () => setParle(false);
      s.speak(u);
    });
    setParle(true);
  };

  return { disponible, parle, lire, arreter };
}
