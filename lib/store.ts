"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NuageType } from "@/content/schema";
import { TYPES } from "@/content/schema";
import { ajouterJours, aujourdhui } from "./jour";

export { aujourdhui };

// Délais de révision après chaque lecture réussie : 3 j, 1 semaine, 1 mois, 3 mois
export const INTERVALLES = [3, 7, 30, 90];

// Ouvertures d'un nuage (enregistrées toutes seules, pour l'historique)
export type Ouverture = {
  fois: number;
  dates: string[]; // dates et heures ISO, les plus récentes en dernier (30 au plus)
};

export type ScoreQuiz = { score: number; total: number; date: string; meilleur: number };

const MAX_DATES = 30;

export type Revision = { etape: number; prochaine: string };

export type Note = { texte: string; modifie: string };

export type PhaseCiel = "aube" | "jour" | "couchant" | "nuit";

export type Reglages = {
  ciel: "auto" | PhaseCiel;
  affichage: "auto" | "3d" | "2d";
  animations: "systeme" | "reduites";
  texte: number; // 0 à 4 (taille du texte de lecture)
  nombre: number; // nuages sur l'accueil, nuage du jour compris (4 à 10)
  types: NuageType[]; // types de sujets proposés
  revisions: boolean;
  horsLigne: "complet" | "textes"; // hors ligne : avec les grandes images ou textes seulement
};

export const REGLAGES_DEFAUT: Reglages = {
  ciel: "auto",
  affichage: "auto",
  animations: "systeme",
  texte: 1,
  nombre: 6,
  types: [...TYPES],
  revisions: true,
  horsLigne: "complet",
};

export type Donnees = {
  ouverts: Record<string, Ouverture>;
  lus: Record<string, string>; // date et heure ISO où la case « J'ai lu ce nuage » a été cochée
  quiz: Record<string, ScoreQuiz>;
  revisions: Record<string, Revision>;
  favoris: string[];
  masques: string[]; // sujets à ne plus proposer
  notes: Record<string, Note>;
  jours: string[]; // jours (heure de Paris) où au moins un nuage a été marqué comme lu
  reglages: Reglages;
};

type Actions = {
  enregistrerOuverture: (id: string) => void;
  // Coche « lu » ; sur un nuage déjà lu et à revoir, compte comme une relecture
  marquerLu: (id: string) => { nouveauJour: boolean };
  marquerNonLu: (id: string) => void;
  enregistrerQuiz: (id: string, score: number, total: number) => void;
  basculerFavori: (id: string) => void;
  masquer: (id: string) => void;
  demasquer: (id: string) => void;
  ecrireNote: (id: string, texte: string) => void;
  importerNotes: (notes: Record<string, Note>) => number;
  changerReglages: (r: Partial<Reglages>) => void;
  reinitialiserProgression: () => void;
  restaurer: (d: Partial<Donnees>) => void;
};

const VIDE: Omit<Donnees, "reglages"> = {
  ouverts: {},
  lus: {},
  quiz: {},
  revisions: {},
  favoris: [],
  masques: [],
  notes: {},
  jours: [],
};

type LectureV2 = { premiere: string; derniere: string; fois: number; quiz?: ScoreQuiz };

// Version 1 : { lus: {id: jour}, quiz: {id: {...}}, favoris, jours, affichage }
function depuisV1(a: Record<string, unknown>): Record<string, unknown> {
  const lus = (a.lus ?? {}) as Record<string, string>;
  const quiz = (a.quiz ?? {}) as Record<string, { score: number; total: number; date: string }>;
  const lectures: Record<string, LectureV2> = {};
  const revisions: Record<string, Revision> = {};
  for (const [id, jour] of Object.entries(lus)) {
    const q = quiz[id];
    lectures[id] = {
      premiere: `${jour}T12:00:00.000Z`,
      derniere: `${jour}T12:00:00.000Z`,
      fois: 1,
      quiz: q ? { ...q, meilleur: q.score } : undefined,
    };
    revisions[id] = { etape: 0, prochaine: ajouterJours(jour, INTERVALLES[0]) };
  }
  return {
    lectures,
    revisions,
    favoris: (a.favoris as string[]) ?? [],
    jours: (a.jours as string[]) ?? [],
    reglages: { ...REGLAGES_DEFAUT, affichage: (a.affichage as Reglages["affichage"]) ?? "auto" },
  };
}

// Version 2 : une seule fiche « lectures » par nuage, remplie automatiquement.
// Tout nuage qui y figure était considéré comme lu : il reste lu, à la date
// de sa première lecture, et ses révisions sont gardées telles quelles.
function versV3(a: Record<string, unknown>): Partial<Donnees> {
  if (!a.lectures) return a as Partial<Donnees>;
  const { lectures, ...reste } = a as { lectures: Record<string, LectureV2> } & Record<string, unknown>;
  const ouverts: Record<string, Ouverture> = {};
  const lus: Record<string, string> = {};
  const quiz: Record<string, ScoreQuiz> = {};
  for (const [id, l] of Object.entries(lectures)) {
    ouverts[id] = { fois: l.fois, dates: [...new Set([l.premiere, l.derniere])] };
    lus[id] = l.premiere;
    if (l.quiz) quiz[id] = l.quiz;
  }
  return { ...(reste as Partial<Donnees>), ouverts, lus, quiz };
}

export const useNuages = create<Donnees & Actions>()(
  persist(
    (set, get) => ({
      ...VIDE,
      reglages: REGLAGES_DEFAUT,

      enregistrerOuverture: (id) =>
        set(({ ouverts }) => {
          const o = ouverts[id];
          const dates = [...(o?.dates ?? []), new Date().toISOString()].slice(-MAX_DATES);
          return { ouverts: { ...ouverts, [id]: { fois: (o?.fois ?? 0) + 1, dates } } };
        }),

      marquerLu: (id) => {
        const jour = aujourdhui();
        const { lus, revisions, jours } = get();
        const nouveauJour = !jours.includes(jour);

        // Révision espacée : elle part de la date où la case est cochée.
        // Déjà lu et arrivé à l'échéance : la relecture fait passer à l'étape suivante.
        const r = revisions[id];
        let revision = r;
        if (!lus[id] || !r) revision = { etape: 0, prochaine: ajouterJours(jour, INTERVALLES[0]) };
        else if (jour >= r.prochaine) {
          const etape = Math.min(r.etape + 1, INTERVALLES.length - 1);
          revision = { etape, prochaine: ajouterJours(jour, INTERVALLES[etape]) };
        }

        set({
          lus: lus[id] ? lus : { ...lus, [id]: new Date().toISOString() },
          revisions: { ...revisions, [id]: revision },
          jours: nouveauJour ? [...jours, jour] : jours,
        });
        return { nouveauJour };
      },

      marquerNonLu: (id) =>
        set(({ lus, revisions }) => {
          const l = { ...lus };
          const r = { ...revisions };
          delete l[id];
          delete r[id];
          return { lus: l, revisions: r };
        }),

      enregistrerQuiz: (id, score, total) => {
        const { quiz, lus, revisions } = get();
        const jour = aujourdhui();
        const meilleur = Math.max(score, quiz[id]?.meilleur ?? 0);
        // Quiz raté (moins des deux tiers) sur un nuage lu : la révision recommence au délai le plus court
        const rate = !!lus[id] && score < (total * 2) / 3;
        set({
          quiz: { ...quiz, [id]: { score, total, date: jour, meilleur } },
          revisions: rate
            ? { ...revisions, [id]: { etape: 0, prochaine: ajouterJours(jour, INTERVALLES[0]) } }
            : revisions,
        });
      },

      basculerFavori: (id) =>
        set(({ favoris }) => ({
          favoris: favoris.includes(id) ? favoris.filter((f) => f !== id) : [...favoris, id],
        })),

      masquer: (id) => set(({ masques }) => ({ masques: masques.includes(id) ? masques : [...masques, id] })),
      demasquer: (id) => set(({ masques }) => ({ masques: masques.filter((m) => m !== id) })),

      ecrireNote: (id, texte) =>
        set(({ notes }) => {
          const suite = { ...notes };
          if (texte.trim()) suite[id] = { texte, modifie: new Date().toISOString() };
          else delete suite[id];
          return { notes: suite };
        }),

      // Fusionne : garde la version la plus récente de chaque note
      importerNotes: (arrivees) => {
        let n = 0;
        set(({ notes }) => {
          const suite = { ...notes };
          for (const [id, note] of Object.entries(arrivees)) {
            if (!suite[id] || suite[id].modifie < note.modifie) {
              suite[id] = note;
              n++;
            }
          }
          return { notes: suite };
        });
        return n;
      },

      changerReglages: (r) => set(({ reglages }) => ({ reglages: { ...reglages, ...r } })),

      reinitialiserProgression: () => set({ ouverts: {}, lus: {}, quiz: {}, revisions: {}, jours: [] }),

      // Accepte aussi les sauvegardes des versions précédentes
      restaurer: (d) => {
        const v3 = versV3(d as Record<string, unknown>);
        set({ ...VIDE, ...v3, reglages: { ...REGLAGES_DEFAUT, ...(v3.reglages ?? {}) } });
      },
    }),
    {
      name: "nuages-v1",
      version: 3,
      migrate: (ancien, version) => {
        let a = (ancien ?? {}) as Record<string, unknown>;
        if (version < 2) a = depuisV1(a);
        return versV3(a) as Donnees & Actions;
      },
      // Complète les réglages ajoutés dans une version plus récente
      merge: (persiste, actuel) => {
        const p = (persiste ?? {}) as Partial<Donnees>;
        return { ...actuel, ...p, reglages: { ...REGLAGES_DEFAUT, ...(p.reglages ?? {}) } };
      },
    }
  )
);

// Nuage à réviser aujourd'hui ?
export function aReviser(r: Revision | undefined, jour = aujourdhui()): boolean {
  return !!r && r.prochaine <= jour;
}

// Série de jours consécutifs, en comptant aujourd'hui ou hier comme point de départ
export function serie(jours: string[]): number {
  const ensemble = new Set(jours);
  let jour = aujourdhui();
  if (!ensemble.has(jour)) jour = ajouterJours(jour, -1);
  let n = 0;
  while (ensemble.has(jour)) {
    n++;
    jour = ajouterJours(jour, -1);
  }
  return n;
}

const rien = () => () => {};

// Le localStorage n'existe pas pendant le build : vrai seulement dans le navigateur
export function useHydrate(): boolean {
  return useSyncExternalStore(rien, () => true, () => false);
}

// Mémoire de la session (non sauvegardée) : ciel en cours, ciels précédents et
// tirages déjà faits. Revenir à l'accueil après une lecture retrouve le même ciel.
export type TirageMemo = { ids: string[]; revisions: string[] };

type Session = {
  graine: number | null; // null = ciel du jour
  precedents: (number | null)[];
  memo: Record<string, TirageMemo>;
  dernier: string[]; // suggestions affichées en dernier (à éviter dans le ciel suivant)
  nouveauCiel: () => void;
  cielPrecedent: () => void;
  memoriser: (cle: string, t: TirageMemo) => void;
};

export const useSession = create<Session>()((set, get) => ({
  graine: null,
  precedents: [],
  memo: {},
  dernier: [],
  nouveauCiel: () =>
    set(({ graine, precedents }) => ({
      graine: Math.floor(Math.random() * 1e9) + 1,
      precedents: [...precedents, graine].slice(-10),
    })),
  cielPrecedent: () => {
    const { precedents } = get();
    if (!precedents.length) return;
    set({ graine: precedents[precedents.length - 1], precedents: precedents.slice(0, -1) });
  },
  memoriser: (cle, t) => set(({ memo }) => ({ memo: { ...memo, [cle]: t }, dernier: t.ids })),
}));
