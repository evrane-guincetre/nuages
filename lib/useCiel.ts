"use client";

import { useEffect, useState } from "react";
import { lireCiel, type EtatCiel } from "./ciel";

declare global {
  interface Window {
    __ciel?: () => void;
  }
}

// Suit les couleurs du ciel posées par le script de lib/ciel.ts
export function useCiel(): EtatCiel {
  const [etat, setEtat] = useState<EtatCiel>({ phase: "jour", nuit: false, nuage: "#ffffff" });
  useEffect(() => {
    const maj = () => setEtat(lireCiel());
    maj();
    window.addEventListener("ciel", maj);
    return () => window.removeEventListener("ciel", maj);
  }, []);
  return etat;
}

// À monter une seule fois : recalcule le ciel chaque minute
export function useHorlogeCiel() {
  useEffect(() => {
    const t = setInterval(() => window.__ciel?.(), 60_000);
    return () => clearInterval(t);
  }, []);
}
