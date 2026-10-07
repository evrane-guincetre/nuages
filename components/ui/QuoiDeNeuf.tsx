"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CLE_VERSION_VUE, MISES_A_JOUR, VERSION_ACTUELLE, type MiseAJour } from "@/lib/changelog";
import { dateFr } from "@/lib/types";

/** Contenu d'une mise à jour : version, date, titre et changements (pop-up et Réglages). */
export function CarteMiseAJour({ maj, actuelle = false, titreId }: { maj: MiseAJour; actuelle?: boolean; titreId?: string }) {
  return (
    <article>
      <div className="flex flex-wrap items-center gap-2">
        <span className="surtitre tabular-nums" style={{ color: "var(--or)" }}>
          Version {maj.version}
        </span>
        <span className="text-[12px] text-[var(--encre-douce)]">· {dateFr(maj.date)}</span>
        {actuelle && (
          <span className="badge !py-0.5" style={{ borderColor: "var(--or)", color: "var(--or)" }}>
            Actuelle
          </span>
        )}
      </div>
      <h3 id={titreId} className="mt-1 font-serif text-[1.65rem] leading-tight font-semibold">
        {maj.titre}
      </h3>
      <ul className="mt-3 flex flex-col gap-2">
        {maj.changements.map((c) => (
          <li key={c} className="flex gap-2.5 text-[15px] leading-relaxed">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--or)" }} aria-hidden />
            <span>{c}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

// Petit nuage dessiné au-dessus du panneau
function NuageDecor() {
  return (
    <svg viewBox="0 0 120 56" className="pointer-events-none absolute -top-9 left-1/2 h-16 w-36 -translate-x-1/2 drop-shadow-lg" aria-hidden>
      <path
        d="M24 50c-11 0-19-7-19-16s8-15 18-15c3-10 12-16 23-16 12 0 21 7 24 17 2-1 5-2 8-2 10 0 18 7 19 16 9 1 15 7 15 14 0 1 0 2-1 2H24z"
        style={{ fill: "var(--carte-forte, var(--carte))", stroke: "var(--carte-bord)" }}
        strokeWidth="1.2"
      />
      <circle cx="98" cy="14" r="2.2" style={{ fill: "var(--or)" }} />
      <circle cx="14" cy="10" r="1.4" style={{ fill: "var(--or)" }} opacity="0.7" />
    </svg>
  );
}

function memoriserVue() {
  try {
    localStorage.setItem(CLE_VERSION_VUE, VERSION_ACTUELLE);
  } catch {
    // stockage indisponible (navigation privée) : la pop-up reviendra à la prochaine visite
  }
}

// Pop-up « Quoi de neuf ? » : une seule fois par version (mémorisée dans le navigateur),
// aussi pour une première visite. Se ferme avec « J'ai compris », un clic à côté ou Échap.
export default function QuoiDeNeuf() {
  const [ouvert, setOuvert] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let vue: string | null = null;
    try {
      vue = localStorage.getItem(CLE_VERSION_VUE);
    } catch {
      return; // pas de stockage : on ne peut pas éviter de la remontrer, donc on ne l'affiche pas
    }
    if (vue === VERSION_ACTUELLE) return;
    // Laisse passer l'écran de démarrage avant d'ouvrir
    const t = setTimeout(() => setOuvert(true), 1400);
    return () => clearTimeout(t);
  }, []);

  const fermer = () => {
    memoriserVue();
    setOuvert(false);
  };

  useEffect(() => {
    if (!ouvert) return;
    bouton.current?.focus();
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        memoriserVue();
        setOuvert(false);
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert]);

  const maj = MISES_A_JOUR[0];

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div
          key="quoi-de-neuf"
          className="fixed inset-0 z-[80] flex items-end justify-center px-4 pt-16 sm:items-center"
          style={{ paddingBottom: "calc(var(--barre-bas) + 1rem)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={fermer}
        >
          {/* Voile doux derrière le panneau */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[3px]" aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-quoi-de-neuf"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="carte relative mt-10 w-full max-w-[460px] rounded-[2rem]"
          >
            {/* Le nuage dépasse du panneau : le défilement se fait à l'intérieur */}
            <NuageDecor />
            <div className="max-h-[78dvh] overflow-y-auto px-6 pt-9 pb-6 sm:px-8">
              <p className="surtitre text-center" style={{ color: "var(--or)" }}>
                Quoi de neuf ?
              </p>
              <div className="mt-3">
                <CarteMiseAJour maj={maj} titreId="titre-quoi-de-neuf" />
              </div>
              <button ref={bouton} type="button" onClick={fermer} className="bouton bouton-principal mt-6 w-full">
                J&apos;ai compris
              </button>
              <p className="mt-3 text-center text-[12px] text-[var(--encre-douce)]">Tout l&apos;historique est dans Réglages.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
