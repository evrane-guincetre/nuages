"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

type Entree = { mot: string; definition: string };

const Ctx = createContext<{ ouvrir: (mot: string) => void; connu: (mot: string) => boolean }>({
  ouvrir: () => {},
  connu: () => false,
});

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

// Fournit les définitions et affiche une fiche en bas de l'écran
export function GlossaireProvider({ entrees, children }: { entrees: Entree[]; children: ReactNode }) {
  const [ouvert, setOuvert] = useState<Entree | null>(null);
  const trouver = (mot: string) => entrees.find((e) => norm(e.mot) === norm(mot));

  useEffect(() => {
    if (!ouvert) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(null);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [ouvert]);

  return (
    <Ctx.Provider
      value={{ ouvrir: (mot) => setOuvert(trouver(mot) ?? null), connu: (mot) => !!trouver(mot) }}
    >
      {children}
      <AnimatePresence>
        {ouvert && (
          <motion.div
            role="dialog"
            aria-label={`Définition : ${ouvert.mot}`}
            className="verre fixed inset-x-3 bottom-3 z-50 mx-auto max-w-lg rounded-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            style={{ background: "var(--verre-fort)" }}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-medium tracking-wider text-[var(--encre-douce)] uppercase">
                Définition
              </p>
              <button
                type="button"
                onClick={() => setOuvert(null)}
                className="-mt-1 -mr-1 rounded-full px-2 text-lg text-[var(--encre-douce)]"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>
            <p className="mt-1 font-serif text-2xl">{ouvert.mot}</p>
            <p className="mt-2 font-serif text-lg leading-relaxed text-[var(--encre)]">
              {ouvert.definition}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

function MotCle({ mot, children }: { mot: string; children: ReactNode }) {
  const { ouvrir, connu } = useContext(Ctx);
  if (!connu(mot)) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => ouvrir(mot)}
      className="cursor-help underline decoration-sky-500/60 decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid"
    >
      {children}
    </button>
  );
}

// Markdown où [[mot]] ou [[texte affiché|mot du glossaire]] devient un mot-clé cliquable
export function TexteRiche({ texte }: { texte: string }) {
  const md = texte.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, affiche: string, mot?: string) => {
    return `[${affiche}](#g:${encodeURIComponent(mot ?? affiche)})`;
  });
  return (
    <ReactMarkdown
      components={{
        a: ({ href, children }) => {
          if (href?.startsWith("#g:")) {
            return <MotCle mot={decodeURIComponent(href.slice(3))}>{children}</MotCle>;
          }
          return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              {children}
            </a>
          );
        },
      }}
    >
      {md}
    </ReactMarkdown>
  );
}
