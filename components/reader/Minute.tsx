"use client";

import { useEffect, useRef, useState } from "react";
import { TexteRiche } from "./Glossaire";

const DUREE = 60;

const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Barre de progression indicative de 60 secondes : elle avance seulement quand le
// texte est visible à l'écran.
export function useMinuteur(onFini: () => void) {
  const bloc = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [secondes, setSecondes] = useState(0);
  const fini = secondes >= DUREE;

  useEffect(() => {
    const el = bloc.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || fini) return;
    const t = setInterval(() => setSecondes((s) => Math.min(DUREE, s + 0.25)), 250);
    return () => clearInterval(t);
  }, [visible, fini]);

  const signale = useRef(false);
  useEffect(() => {
    if (fini && !signale.current) {
      signale.current = true;
      onFini();
    }
  }, [fini, onFini]);

  return { bloc, secondes };
}

export function BarreMinute({ secondes }: { secondes: number }) {
  return (
    <div className="mt-4">
      <div
        className="h-[5px] overflow-hidden rounded-full"
        style={{ background: "var(--champ-bord)" }}
        role="progressbar"
        aria-label="Progression indicative de la lecture d'une minute"
        aria-valuemin={0}
        aria-valuemax={DUREE}
        aria-valuenow={Math.round(secondes)}
      >
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-linear"
          style={{
            width: `${(secondes / DUREE) * 100}%`,
            background: "var(--accent)",
            boxShadow: "0 0 10px var(--accent)",
          }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--encre-douce)]">
        <span>{minutes(secondes)}</span>
        <span>{secondes >= DUREE ? "✓ lu" : minutes(DUREE)}</span>
      </div>
    </div>
  );
}

export function TexteMinute({ texte }: { texte: string }) {
  return (
    <div className="lecture mt-5">
      <TexteRiche texte={texte} />
    </div>
  );
}
