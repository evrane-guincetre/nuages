"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNuages } from "@/lib/store";
import { ECHELLES_TEXTE } from "@/lib/ciel";
import { partagerLien } from "@/lib/partage";
import { annoncer } from "@/components/ui/Annonce";
import { useVoix } from "@/lib/voix";

// Bouton « ⋯ » de la page de lecture
export default function MenuLecture({ id, titre, texteAudio }: { id: string; titre: string; texteAudio: string }) {
  const [ouvert, setOuvert] = useState(false);
  const favori = useNuages((s) => s.favoris.includes(id));
  const taille = useNuages((s) => s.reglages.texte);
  const { basculerFavori, changerReglages } = useNuages.getState();
  const voix = useVoix();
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
    changerReglages({ texte: v });
    window.__ciel?.();
  };

  const item =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--encre)] hover:bg-white/50 dark:hover:bg-white/10";

  return (
    <div ref={boite} className="relative">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-haspopup="menu"
        aria-label="Plus d'options"
        className="verre grid h-10 w-10 place-items-center rounded-full text-lg text-[var(--encre)] transition hover:brightness-105"
      >
        ⋯
      </button>
      {voix.parle && (
        <button
          type="button"
          onClick={voix.arreter}
          className="verre absolute top-0 left-12 flex h-10 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap"
        >
          <span className="animate-pulse">◼</span> Arrêter la lecture
        </button>
      )}
      <AnimatePresence>
        {ouvert && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="verre absolute top-12 left-0 z-50 w-64 rounded-2xl p-1.5"
            style={{ background: "var(--verre-fort)", transformOrigin: "top left" }}
          >
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                basculerFavori(id);
                annoncer(favori ? "Retiré des favoris" : "Ajouté aux favoris ★");
                setOuvert(false);
              }}
            >
              <span className="w-4 text-center">{favori ? "★" : "☆"}</span>
              {favori ? "Retirer des favoris" : "Ajouter aux favoris"}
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
              <span className="w-4 text-center">⤴</span> Partager
            </button>
            <div className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="w-4 text-center">Aa</span>
              <span className="flex-1">Taille du texte</span>
              <button type="button" onClick={() => changerTaille(-1)} disabled={taille <= 0} className="h-8 w-8 rounded-full bg-white/60 disabled:opacity-40 dark:bg-white/10" aria-label="Texte plus petit">
                −
              </button>
              <button type="button" onClick={() => changerTaille(1)} disabled={taille >= ECHELLES_TEXTE.length - 1} className="h-8 w-8 rounded-full bg-white/60 disabled:opacity-40 dark:bg-white/10" aria-label="Texte plus grand">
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
