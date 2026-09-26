"use client";

import type { MutableRefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { NuageResume } from "@/content/schema";
import Etiquette, { type StatutNuage } from "./Etiquette";
import type { ElementCiel, Glisse } from "./Scene3D";

// Version de secours sans 3D : nuages en CSS qui flottent doucement
export default function Ciel2D({
  elements,
  glisseRef,
  onChoisir,
  onMenu,
  onAppui,
}: {
  elements: ElementCiel[];
  graine: number;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onMenu: (id: string, x: number, y: number) => void;
  onAppui: (id: string, x: number, y: number) => void;
}) {
  const [jour, ...autres] = elements;
  const props = { glisseRef, onChoisir, onMenu, onAppui };
  return (
    <div
      data-defilement
      className="absolute inset-0 overflow-y-auto overscroll-contain px-4 pt-28"
      style={{ paddingBottom: "calc(var(--barre-bas) + 9rem)" }}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-10">
        <NuageCss nuage={jour.n} statut={jour.statut} grand delai={0} {...props} />
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
          <AnimatePresence mode="popLayout">
            {autres.map((el, i) => (
              <motion.div
                key={el.n.id}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: i % 2 ? 80 : -80, scale: 0.9 }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
              >
                <NuageCss nuage={el.n} statut={el.statut} grand={false} delai={i * 0.7} {...props} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function NuageCss({
  nuage,
  statut,
  grand,
  delai,
  glisseRef,
  onChoisir,
  onMenu,
  onAppui,
}: {
  nuage: NuageResume;
  statut: StatutNuage;
  grand: boolean;
  delai: number;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onMenu: (id: string, x: number, y: number) => void;
  onAppui: (id: string, x: number, y: number) => void;
}) {
  const w = grand ? 320 : 220;
  const remplissage = statut.revoir
    ? "color-mix(in srgb, var(--ciel-nuage) 75%, #c4b5fd)"
    : statut.lu
      ? "color-mix(in srgb, var(--ciel-nuage) 80%, #ffd97a)"
      : "var(--ciel-nuage)";
  return (
    <div
      className="flotte relative flex items-center justify-center"
      style={{ width: w, height: w * 0.55, animationDelay: `${-delai}s` }}
    >
      <svg viewBox="0 0 200 110" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <filter id="flou-nuage">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <g filter="url(#flou-nuage)" fill={remplissage} opacity={0.92}>
          <ellipse cx="100" cy="72" rx="88" ry="28" />
          <circle cx="70" cy="55" r="32" />
          <circle cx="112" cy="44" r="40" />
          <circle cx="148" cy="62" r="26" />
        </g>
      </svg>
      <div className="relative translate-y-3">
        <Etiquette
          nuage={nuage}
          grand={grand}
          statut={statut}
          actif={false}
          onChoisir={() => !glisseRef.current.bouge && onChoisir(nuage.id)}
          onSurvol={() => {}}
          onMenu={(x, y) => onMenu(nuage.id, x, y)}
          onAppui={(e) => e.pointerType !== "mouse" && onAppui(nuage.id, e.clientX, e.clientY)}
        />
      </div>
    </div>
  );
}
