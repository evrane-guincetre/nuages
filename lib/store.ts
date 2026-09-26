"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export function aujourdhui(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

type ResultatQuiz = { score: number; total: number; date: string };

type Etat = {
  lus: Record<string, string>; // id -> date de lecture
  favoris: string[];
  quiz: Record<string, ResultatQuiz>;
  jours: string[]; // jours où au moins un nuage a été lu
  affichage: "auto" | "3d" | "2d";
  marquerLu: (id: string) => { nouveauJour: boolean };
  basculerFavori: (id: string) => void;
  enregistrerQuiz: (id: string, score: number, total: number) => void;
  choisirAffichage: (a: Etat["affichage"]) => void;
};

export const useNuages = create<Etat>()(
  persist(
    (set, get) => ({
      lus: {},
      favoris: [],
      quiz: {},
      jours: [],
      affichage: "auto",
      marquerLu: (id) => {
        const jour = aujourdhui();
        const { lus, jours } = get();
        const nouveauJour = !jours.includes(jour);
        set({
          lus: lus[id] ? lus : { ...lus, [id]: jour },
          jours: nouveauJour ? [...jours, jour] : jours,
        });
        return { nouveauJour };
      },
      basculerFavori: (id) =>
        set(({ favoris }) => ({
          favoris: favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id],
        })),
      enregistrerQuiz: (id, score, total) => {
        const ancien = get().quiz[id];
        if (ancien && ancien.score >= score) return;
        set(({ quiz }) => ({ quiz: { ...quiz, [id]: { score, total, date: aujourdhui() } } }));
      },
      choisirAffichage: (affichage) => set({ affichage }),
    }),
    { name: "nuages-v1" }
  )
);

// Série de jours consécutifs, en comptant aujourd'hui ou hier comme point de départ
export function serie(jours: string[]): number {
  const ensemble = new Set(jours);
  const d = new Date();
  if (!ensemble.has(aujourdhui(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (ensemble.has(aujourdhui(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const rien = () => () => {};

// Le localStorage n'existe pas pendant le build : vrai seulement dans le navigateur
export function useHydrate(): boolean {
  return useSyncExternalStore(rien, () => true, () => false);
}
