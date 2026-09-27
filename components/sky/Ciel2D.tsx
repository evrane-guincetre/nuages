"use client";

import type { MutableRefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Etiquette from "./Etiquette";
import type { ElementCiel, Glisse } from "./Scene3D";

// Version de secours sans 3D : les mêmes nuages (étiquettes en forme de nuage),
// rangés comme sur la maquette et qui flottent doucement.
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
  const haut = autres.slice(0, 2);
  const bas = autres.slice(2);

  const nuage = (el: ElementCiel, i: number, grand = false) => (
    <motion.div
      key={el.n.id}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: i % 2 ? 90 : -90, scale: 0.9 }}
      transition={{ duration: 0.6, delay: i * 0.05 }}
      className={`flotte ${grand ? "" : i % 2 ? "sm:translate-y-4" : ""}`}
      style={{ animationDelay: `${-i * 0.9}s` }}
    >
      <Etiquette
        nuage={el.n}
        grand={grand}
        statut={el.statut}
        actif={false}
        onChoisir={() => !glisseRef.current.bouge && onChoisir(el.n.id)}
        onSurvol={() => {}}
        onMenu={(x, y) => onMenu(el.n.id, x, y)}
        onAppui={(e) => e.pointerType !== "mouse" && onAppui(el.n.id, e.clientX, e.clientY)}
      />
    </motion.div>
  );

  return (
    <div
      data-defilement
      className="absolute inset-0 overflow-y-auto overscroll-contain px-2 pt-28 sm:pt-32"
      style={{ paddingBottom: "calc(var(--barre-bas) + 6rem)" }}
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 sm:gap-6">
        <div className="grid w-full grid-cols-2 justify-items-center gap-y-2 sm:flex sm:justify-center sm:gap-10">
          <AnimatePresence mode="popLayout">{haut.map((el, i) => nuage(el, i + 1))}</AnimatePresence>
        </div>
        {nuage(jour, 0, true)}
        <div className="grid w-full grid-cols-2 justify-items-center gap-y-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-10">
          <AnimatePresence mode="popLayout">
            {bas.map((el, i) => (
              <div key={el.n.id} className={bas.length % 2 === 1 && i === bas.length - 1 ? "col-span-2" : ""}>
                {nuage(el, i + 3)}
              </div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
