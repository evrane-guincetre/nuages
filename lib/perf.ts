"use client";

import { useSyncExternalStore } from "react";
import { useNuages } from "./store";

type Capacites = { webgl: boolean; modeste: boolean };

let cache: Capacites | null = null;

// Mesuré une seule fois par visite : WebGL présent ? appareil modeste ?
function lireCapacites(): Capacites {
  if (cache) return cache;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  // Peu de cœurs ou peu de mémoire (quand le navigateur l'indique)
  const nav = navigator as Navigator & { deviceMemory?: number };
  const modeste = (nav.hardwareConcurrency ?? 8) < 4 || (nav.deviceMemory ?? 8) < 4;
  cache = { webgl, modeste };
  return cache;
}

const rien = () => () => {};

// null pendant le build (pas de navigateur)
export function useCapacites(): Capacites | null {
  return useSyncExternalStore(rien, lireCapacites, () => null);
}

const REQUETE = "(prefers-reduced-motion: reduce)";

function abonnerMouvement(f: () => void) {
  const mq = window.matchMedia(REQUETE);
  mq.addEventListener("change", f);
  return () => mq.removeEventListener("change", f);
}

// Réglage du système OU réglage « animations réduites » de l'appli
export function useMouvementReduit(): boolean {
  const systeme = useSyncExternalStore(
    abonnerMouvement,
    () => window.matchMedia(REQUETE).matches,
    () => false
  );
  const reglage = useNuages((s) => s.reglages.animations === "reduites");
  return systeme || reglage;
}
