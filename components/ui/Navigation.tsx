"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconeCategories,
  IconeCiel,
  IconeEtoile,
  IconeFrise,
  IconeGrille,
  IconeHistorique,
  IconeNotes,
  IconePlus,
  IconeProgression,
  IconeReglages,
} from "./Icones";

type Rubrique = { href: string; label: string; court?: string; Icone: (p: { className?: string }) => React.ReactElement };

export const RUBRIQUES: Rubrique[] = [
  { href: "/", label: "Ciel", Icone: IconeCiel },
  { href: "/ciel-entier/", label: "Le ciel entier", court: "Tout", Icone: IconeGrille },
  { href: "/categories/", label: "Catégories", Icone: IconeCategories },
  { href: "/frise/", label: "Frise", Icone: IconeFrise },
  { href: "/favoris/", label: "Favoris", Icone: IconeEtoile },
  { href: "/progression/", label: "Progression", court: "Progrès", Icone: IconeProgression },
  { href: "/historique/", label: "Mon historique", court: "Historique", Icone: IconeHistorique },
  { href: "/notes/", label: "Mes notes", court: "Notes", Icone: IconeNotes },
  { href: "/reglages/", label: "Réglages", Icone: IconeReglages },
];

// Onglets visibles en bas sur téléphone ; les autres sont dans « Plus »
const ONGLETS = ["/", "/ciel-entier/", "/categories/", "/progression/"];

function estActif(href: string, chemin: string) {
  if (href === "/") return chemin === "/";
  return chemin.startsWith(href.replace(/\/$/, ""));
}

// Menu principal : barre en verre dépoli en haut à droite (PC), onglets en bas (téléphone)
export default function Navigation() {
  const chemin = usePathname() ?? "/";
  const [plus, setPlus] = useState(false);
  const dansPlus = RUBRIQUES.filter((r) => !ONGLETS.includes(r.href));
  const plusActif = dansPlus.some((r) => estActif(r.href, chemin));

  return (
    <>
      {/* PC et tablette */}
      <nav
        aria-label="Menu principal"
        className="verre fixed top-4 right-4 z-40 hidden items-center gap-0.5 rounded-full p-1 md:flex"
      >
        {RUBRIQUES.map(({ href, label, Icone }) => {
          const actif = estActif(href, chemin);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              aria-current={actif ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-medium transition ${
                actif
                  ? "bg-white/80 text-slate-900 shadow-sm dark:bg-white/20 dark:text-white"
                  : "text-[var(--encre-douce)] hover:bg-white/40 hover:text-[var(--encre)] dark:hover:bg-white/10"
              }`}
            >
              <Icone className="h-[18px] w-[18px]" />
              <span className="hidden xl:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Téléphone : barre d'onglets */}
      <nav
        aria-label="Menu principal"
        className="verre fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around rounded-none border-x-0 border-b-0 px-1 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] md:hidden"
        style={{ background: "var(--verre-fort)" }}
      >
        {RUBRIQUES.filter((r) => ONGLETS.includes(r.href)).map(({ href, label, court, Icone }) => {
          const actif = estActif(href, chemin);
          return (
            <Link
              key={href}
              href={href}
              aria-current={actif ? "page" : undefined}
              onClick={() => setPlus(false)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-medium ${
                actif ? "text-sky-700 dark:text-sky-300" : "text-[var(--encre-douce)]"
              }`}
            >
              <Icone className="h-[22px] w-[22px]" />
              <span className="truncate">{court ?? label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setPlus((p) => !p)}
          aria-expanded={plus}
          className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-medium ${
            plus || plusActif ? "text-sky-700 dark:text-sky-300" : "text-[var(--encre-douce)]"
          }`}
        >
          <IconePlus className="h-[22px] w-[22px]" />
          <span>Plus</span>
        </button>
      </nav>

      <AnimatePresence>
        {plus && (
          <>
            <motion.div
              className="fixed inset-0 z-30 bg-black/10 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPlus(false)}
            />
            <motion.div
              className="verre fixed inset-x-3 z-40 rounded-3xl p-2 md:hidden"
              style={{ bottom: "calc(var(--barre-bas) + 0.5rem)", background: "var(--verre-fort)" }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.18 }}
            >
              {dansPlus.map(({ href, label, Icone }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setPlus(false)}
                  aria-current={estActif(href, chemin) ? "page" : undefined}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-[var(--encre)] hover:bg-white/50 dark:hover:bg-white/10"
                >
                  <Icone className="h-5 w-5 opacity-80" />
                  {label}
                </Link>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
