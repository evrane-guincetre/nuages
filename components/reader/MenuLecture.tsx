"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNuages } from "@/lib/store";
import { ECHELLES_TEXTE } from "@/lib/ciel";
import { partagerLien } from "@/lib/partage";
import type { Voix } from "@/lib/voix";
import { basculerLu } from "./CaseLu";

// Bouton « ⋯ » de la page de lecture : lu / non lu, partager, taille du texte, écouter, sources
export default function MenuLecture({
  id,
  titre,
  lu,
  voix,
  texteAudio,
}: {
  id: string;
  titre: string;
  lu: boolean;
  voix: Voix;
  texteAudio: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const taille = useNuages((s) => s.reglages.texte);
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const f = (e: PointerEvent) => {
      if (boite.current && !boite.current.contains(e.target as Node)) setOuvert(false);
    };
    const t = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("pointerdown", f);
    window.addEventListener("keydown", t);
    return () => {
      window.removeEventListener("pointerdown", f);
      window.removeEventListener("keydown", t);
    };
  }, [ouvert]);

  const changerTaille = (d: number) => {
    const v = Math.max(0, Math.min(ECHELLES_TEXTE.length - 1, taille + d));
    useNuages.getState().changerReglages({ texte: v });
    window.__ciel?.();
  };

  const item = "flex min-h-[44px] w-full items-center gap-3 rounded-[12px] px-3 text-left text-[14px] hover:bg-[var(--carte)]";

  return (
    <div ref={boite} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-haspopup="menu"
        aria-label="Plus d'options"
        className="bouton-rond bouton-flottant text-lg"
      >
        ⋯
      </button>
      <AnimatePresence>
        {ouvert && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="carte absolute top-12 right-0 z-50 w-64 rounded-[var(--rayon-moyen)] p-1.5"
            style={{ background: "var(--carte-forte)", transformOrigin: "top right" }}
          >
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                basculerLu(id);
                setOuvert(false);
              }}
            >
              <span className="w-4 text-center">{lu ? "○" : "✓"}</span> {lu ? "Marquer comme non lu" : "Marquer comme lu"}
            </button>
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                partagerLien(titre, `/nuage/${id}/`);
                setOuvert(false);
              }}
            >
              <span className="w-4 text-center">⤴</span> Partager le lien
            </button>
            <div className="flex min-h-[44px] items-center gap-3 px-3 text-[14px]">
              <span className="w-4 text-center">Aa</span>
              <span className="flex-1">Taille du texte</span>
              <button type="button" onClick={() => changerTaille(-1)} disabled={taille <= 0} className="bouton-rond !h-9 !w-9 disabled:opacity-40" aria-label="Texte plus petit">
                −
              </button>
              <button
                type="button"
                onClick={() => changerTaille(1)}
                disabled={taille >= ECHELLES_TEXTE.length - 1}
                className="bouton-rond !h-9 !w-9 disabled:opacity-40"
                aria-label="Texte plus grand"
              >
                +
              </button>
            </div>
            {voix.disponible && (
              <button
                type="button"
                role="menuitem"
                className={item}
                onClick={() => {
                  if (voix.parle) voix.arreter();
                  else voix.lire(texteAudio);
                  setOuvert(false);
                }}
              >
                <span className="w-4 text-center">{voix.parle ? "◼" : "♪"}</span>
                {voix.parle ? "Arrêter la lecture" : "Écouter le texte"}
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                document.getElementById("sources")?.scrollIntoView({ behavior: "smooth", block: "start" });
                setOuvert(false);
              }}
            >
              <span className="w-4 text-center">↓</span> Aller aux sources
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
