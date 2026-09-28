"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";

// Hors ligne : les pages (textes, quiz, sources, glossaire) et les vignettes sont
// mises en cache par le service worker dès la première visite. Ici, on télécharge
// en plus les grandes images de chaque nuage, et on mesure ce qui est disponible.

const CACHE_IMAGES = "nuages-images";

type NuageHorsLigne = { id: string; page: string; images: string[] };
type Liste = { version: string; nuages: NuageHorsLigne[] };

export type EtatHorsLigne = {
  disponibles: number | null; // nuages lisibles hors ligne (null : pas encore mesuré)
  total: number;
  octets: number | null; // place utilisée par le site sur l'appareil
  enCours: boolean;
  faits: number;
  aFaire: number;
};

export const useHorsLigne = create<EtatHorsLigne>()(() => ({
  disponibles: null,
  total: 0,
  octets: null,
  enCours: false,
  faits: 0,
  aFaire: 0,
}));

const cachePossible = () => typeof window !== "undefined" && "caches" in window;

async function liste(): Promise<Liste | null> {
  try {
    const rep = (await caches.match("/hors-ligne.json")) ?? (await fetch("/hors-ligne.json"));
    return rep.ok ? ((await rep.json()) as Liste) : null;
  } catch {
    return null;
  }
}

const present = async (url: string) => !!(await caches.match(url, { ignoreSearch: true }));

// Un nuage est disponible si sa page est en cache (et ses grandes images, sauf en « textes seulement »)
export async function mesurer(textesSeulement: boolean): Promise<void> {
  if (!cachePossible()) return;
  const l = await liste();
  if (!l) return;
  let n = 0;
  for (const x of l.nuages) {
    if (!(await present(x.page))) continue;
    if (!textesSeulement && !(await Promise.all(x.images.map(present))).every(Boolean)) continue;
    n++;
  }
  let octets: number | null = null;
  try {
    octets = (await navigator.storage?.estimate?.())?.usage ?? null;
  } catch {}
  useHorsLigne.setState({ disponibles: n, total: l.nuages.length, octets });
}

// Télécharge tout ce qui manque (pages, puis grandes images si demandé), 4 à la fois
export async function toutTelecharger(textesSeulement: boolean): Promise<boolean> {
  if (!cachePossible() || useHorsLigne.getState().enCours) return false;
  const l = await liste();
  if (!l) return false;
  const site = (await caches.keys()).find((k) => k.startsWith("nuages-") && k !== CACHE_IMAGES);
  const manquants: { url: string; cache: string }[] = [];
  for (const x of l.nuages) {
    if (site && !(await present(x.page))) manquants.push({ url: x.page, cache: site });
    if (!textesSeulement) for (const i of x.images) if (!(await present(i))) manquants.push({ url: i, cache: CACHE_IMAGES });
  }
  useHorsLigne.setState({ enCours: true, faits: 0, aFaire: manquants.length });
  let ok = true;
  for (let i = 0; i < manquants.length; i += 4) {
    if (!navigator.onLine) {
      ok = false;
      break;
    }
    await Promise.all(
      manquants.slice(i, i + 4).map(async ({ url, cache }) => {
        try {
          const rep = await fetch(url);
          if (rep.ok) await (await caches.open(cache)).put(url, rep);
          else ok = false;
        } catch {
          ok = false;
        }
        useHorsLigne.setState((s) => ({ faits: s.faits + 1 }));
      })
    );
  }
  useHorsLigne.setState({ enCours: false });
  await mesurer(textesSeulement);
  return ok;
}

// Supprime les grandes images téléchargées (les textes restent disponibles)
export async function libererEspace(textesSeulement: boolean): Promise<void> {
  if (!cachePossible()) return;
  await caches.delete(CACHE_IMAGES);
  await mesurer(textesSeulement);
}

export function formatOctets(o: number): string {
  if (o < 1024 * 1024) return `${Math.max(1, Math.round(o / 1024))} Ko`;
  return `${(o / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

// Connexion au réseau (vrai pendant le rendu du serveur)
function abonner(f: () => void) {
  window.addEventListener("online", f);
  window.addEventListener("offline", f);
  return () => {
    window.removeEventListener("online", f);
    window.removeEventListener("offline", f);
  };
}

export function useEnLigne(): boolean {
  return useSyncExternalStore(abonner, () => navigator.onLine, () => true);
}
