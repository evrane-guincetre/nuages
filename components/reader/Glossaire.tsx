"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

type Entree = { mot: string; definition: string };

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

type Ctx = {
  trouver: (mot: string) => Entree | undefined;
  ouvert: string | null;
  basculer: (mot: string) => void;
};

const Contexte = createContext<Ctx>({ trouver: () => undefined, ouvert: null, basculer: () => {} });

// Fournit les définitions du glossaire. Un mot-clé cliqué ouvre sa définition
// dans un encadré juste sous le paragraphe (comme sur la maquette).
export function GlossaireProvider({ entrees, children }: { entrees: Entree[]; children: ReactNode }) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  const trouver = (mot: string) => entrees.find((e) => norm(e.mot) === norm(mot));
  return (
    <Contexte.Provider
      value={{ trouver, ouvert, basculer: (mot) => setOuvert((o) => (o && norm(o) === norm(mot) ? null : mot)) }}
    >
      {children}
    </Contexte.Provider>
  );
}

function MotCle({ mot, children }: { mot: string; children: ReactNode }) {
  const { trouver, ouvert, basculer } = useContext(Contexte);
  if (!trouver(mot)) return <>{children}</>;
  const actif = ouvert !== null && norm(ouvert) === norm(mot);
  return (
    <button
      type="button"
      onClick={() => basculer(mot)}
      aria-expanded={actif}
      className="cursor-help font-semibold underline decoration-dotted decoration-[1.5px] underline-offset-[5px]"
      style={{ textDecorationColor: "var(--accent)" }}
    >
      {children}
    </button>
  );
}

// Mots du glossaire présents dans un paragraphe (pour y accrocher la définition)
type Noeud = { type?: string; tagName?: string; properties?: { href?: string }; children?: Noeud[] };
function motsDuParagraphe(n: Noeud | undefined, acc: string[] = []): string[] {
  if (!n) return acc;
  const href = n.properties?.href;
  if (n.tagName === "a" && typeof href === "string" && href.startsWith("#g:")) acc.push(decodeURIComponent(href.slice(3)));
  n.children?.forEach((c) => motsDuParagraphe(c, acc));
  return acc;
}

function Paragraphe({ node, children }: { node?: Noeud; children?: ReactNode }) {
  const { trouver, ouvert } = useContext(Contexte);
  const mots = motsDuParagraphe(node);
  const def = ouvert && mots.some((m) => norm(m) === norm(ouvert)) ? trouver(ouvert) : undefined;
  return (
    <>
      <p>{children}</p>
      <AnimatePresence initial={false}>
        {def && (
          <motion.div
            role="note"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p
              className="mt-3 mb-1 rounded-[var(--rayon-moyen)] px-4 py-3 font-sans text-[14px] leading-relaxed"
              style={{ background: "var(--definition-fond)", color: "var(--definition-texte)", border: "1px solid var(--carte-bord)" }}
            >
              <strong style={{ color: "var(--or)" }}>
                {def.mot}
              </strong>{" "}
              — {def.definition}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Markdown enrichi :
//  • [[mot]] ou [[texte affiché|mot du glossaire]] → mot-clé cliquable
//  • ==phrase clé== → surlignage au feutre (B · Carnet)
export function TexteRiche({ texte }: { texte: string }) {
  const md = texte
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, affiche: string, mot?: string) => `[${affiche}](#g:${encodeURIComponent(mot ?? affiche)})`)
    .replace(/==([^=]+)==/g, (_, phrase: string) => `[${phrase}](#surligne)`);
  return (
    <ReactMarkdown
      components={{
        p: ({ node, children }) => <Paragraphe node={node as Noeud}>{children}</Paragraphe>,
        a: ({ href, children }) => {
          if (href === "#surligne") return <mark className="surligne">{children}</mark>;
          if (href?.startsWith("#g:")) return <MotCle mot={decodeURIComponent(href.slice(3))}>{children}</MotCle>;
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
