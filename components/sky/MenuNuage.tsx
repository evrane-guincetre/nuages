"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import type { NuageResume } from "@/content/schema";
import { useNuages } from "@/lib/store";
import { annoncer } from "@/components/ui/Annonce";
import { partagerLien } from "@/lib/partage";
import { basculerLu } from "@/components/reader/CaseLu";

// Menu d'un nuage de l'accueil (clic droit sur PC, appui long sur mobile)
export default function MenuNuage({
  nuage,
  x,
  y,
  onOuvrir,
  onFermer,
}: {
  nuage: NuageResume;
  x: number;
  y: number;
  onOuvrir: () => void;
  onFermer: () => void;
}) {
  const favori = useNuages((s) => s.favoris.includes(nuage.id));
  const lu = useNuages((s) => !!s.lus[nuage.id]);
  const { basculerFavori, masquer } = useNuages.getState();
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    boite.current?.querySelector("button")?.focus();
    const touche = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onFermer]);

  // Garde le menu dans l'écran
  const largeur = 250;
  const gauche = Math.max(12, Math.min(x, (typeof window !== "undefined" ? innerWidth : 400) - largeur - 12));
  const haut = Math.max(12, Math.min(y, (typeof window !== "undefined" ? innerHeight : 800) - 300));

  const action = (f: () => void) => () => {
    f();
    onFermer();
  };

  const items: { label: string; icone: string; f: () => void }[] = [
    { label: "Ouvrir", icone: "↗", f: onOuvrir },
    {
      label: favori ? "Retirer des favoris" : "Ajouter aux favoris",
      icone: favori ? "★" : "☆",
      f: () => {
        basculerFavori(nuage.id);
        annoncer(favori ? "Retiré des favoris" : "Ajouté aux favoris ★");
      },
    },
    {
      label: lu ? "Marquer comme non lu" : "Marquer comme lu",
      icone: lu ? "○" : "✓",
      f: () => basculerLu(nuage.id),
    },
    { label: "Partager le lien", icone: "⤴", f: () => partagerLien(nuage.titre, `/nuage/${nuage.id}/`) },
    {
      label: "Ne plus proposer ce sujet",
      icone: "⊘",
      f: () => {
        masquer(nuage.id);
        annoncer("Sujet masqué (à rétablir dans Réglages)");
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-[55]" onPointerDown={onFermer} onContextMenu={(e) => e.preventDefault()}>
      <motion.div
        ref={boite}
        role="menu"
        aria-label={`Actions pour ${nuage.titre}`}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.14 }}
        onPointerDown={(e) => e.stopPropagation()}
        className="carte absolute overflow-hidden rounded-[var(--rayon-moyen)] p-1.5"
        style={{ left: gauche, top: haut, width: largeur, background: "var(--carte-forte)", transformOrigin: "top left" }}
      >
        <p className="truncate px-3 pt-2 pb-1.5 font-serif text-[1.2rem] font-semibold">{nuage.titre}</p>
        {items.map((it) => (
          <button
            key={it.label}
            type="button"
            role="menuitem"
            onClick={action(it.f)}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-[12px] px-3 text-left text-[14px] text-[var(--encre)] hover:bg-[var(--carte)] focus:bg-[var(--carte)] focus:outline-none"
          >
            <span className="w-4 text-center opacity-70" aria-hidden>
              {it.icone}
            </span>
            {it.label}
          </button>
        ))}
      </motion.div>
    </div>
  );
}
