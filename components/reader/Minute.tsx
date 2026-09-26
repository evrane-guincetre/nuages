"use client";

import { useEffect, useRef, useState } from "react";
import { TexteRiche } from "./Glossaire";

const DUREE = 60;

// Lecture 1 minute avec une barre de progression indicative de 60 secondes.
// Elle avance seulement quand le texte est visible à l'écran.
export default function Minute({ texte, onFini }: { texte: string; onFini: () => void }) {
  const bloc = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [secondes, setSecondes] = useState(0);
  const fini = secondes >= DUREE;

  useEffect(() => {
    const el = bloc.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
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

  return (
    <section ref={bloc} aria-labelledby="titre-minute" className="verre rounded-[2rem] p-6 sm:p-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id="titre-minute" className="text-xs font-medium tracking-[0.18em] text-[var(--encre-douce)] uppercase">
          Lecture 1 minute
        </h2>
        <span className="text-xs tabular-nums text-[var(--encre-douce)]">
          {fini ? "✓ lu" : `${Math.ceil(DUREE - secondes)} s`}
        </span>
      </div>
      <div
        className="mb-6 h-1 overflow-hidden rounded-full bg-black/5 dark:bg-white/10"
        role="progressbar"
        aria-label="Progression indicative de la lecture"
        aria-valuemin={0}
        aria-valuemax={DUREE}
        aria-valuenow={Math.round(secondes)}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-300 via-sky-400 to-amber-300 transition-[width] duration-300 ease-linear"
          style={{ width: `${(secondes / DUREE) * 100}%` }}
        />
      </div>
      <div className="lecture">
        <TexteRiche texte={texte} />
      </div>
    </section>
  );
}
