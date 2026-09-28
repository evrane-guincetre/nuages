"use client";

import { useEffect, useRef, useState } from "react";
import { TexteRiche } from "./Glossaire";

const DUREE = 60;

const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Chronomètre indicatif de 60 secondes : il avance seulement quand le texte est
// visible à l'écran. Il ne change pas le statut « lu ».
export function useMinuteur() {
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

  return { bloc, secondes };
}

// Barre de 60 s : simple repère. À la fin elle s'illumine et propose de marquer
// le nuage comme lu, sans jamais le cocher à la place du lecteur.
export function BarreMinute({ secondes, lu, onMarquer }: { secondes: number; lu: boolean; onMarquer: () => void }) {
  const fini = secondes >= DUREE;
  return (
    <div className="mt-4">
      <div
        className={`h-[5px] overflow-hidden rounded-full ${fini && !lu ? "minute-finie" : ""}`}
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
      <div className="mt-1 flex min-h-[18px] items-center justify-between text-[11px] tabular-nums text-[var(--encre-douce)]">
        <span>{minutes(secondes)}</span>
        {fini && lu ? (
          <span>✓ lu</span>
        ) : fini ? (
          <button type="button" onClick={onMarquer} className="minute-proposition font-semibold text-[var(--encre)] underline underline-offset-2">
            Marquer comme lu ?
          </button>
        ) : (
          <span>{minutes(DUREE)}</span>
        )}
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
