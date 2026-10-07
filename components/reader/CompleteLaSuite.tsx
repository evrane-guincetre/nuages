"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Nuage } from "@/content/schema";
import { useHydrate } from "@/lib/store";

type Phrase = Nuage["complete"][number];

// Mélange reproductible à partir d'une graine (nouvelle graine à chaque partie)
function melanger(n: number, graine: number): number[] {
  let a = graine | 0;
  const alea = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ordre = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
  }
  return ordre;
}

const morceaux = (choix: string) => choix.split("|").map((m) => m.trim());

/** La phrase avec ses trous : vides (« ______ »), ou complétée avec la bonne réponse (en vert). */
function PhraseATrous({ phrase, remplissage }: { phrase: string; remplissage?: string }) {
  const parties = phrase.split("___");
  const mots = remplissage ? morceaux(remplissage) : [];
  return (
    <p className="font-serif text-[1.45rem] leading-snug font-semibold">
      {parties.map((p, i) => (
        <span key={i}>
          {p}
          {i < parties.length - 1 &&
            (mots[i] ? (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-md px-1.5"
                style={{ color: "var(--succes)", background: "var(--succes-fond)" }}
              >
                {mots[i]}
              </motion.span>
            ) : (
              <span className="inline-block min-w-[5.5rem] border-b-2 border-dashed align-baseline" style={{ borderColor: "var(--or)" }} aria-label="mot manquant">
                &nbsp;
              </span>
            ))}
        </span>
      ))}
    </p>
  );
}

// Mini-jeu « Complète la suite » : 2 ou 3 phrases à trou tirées du texte, une à la fois,
// propositions mélangées, réponse et explication tout de suite, score à la fin.
export default function CompleteLaSuite({ phrases }: { phrases: Phrase[] }) {
  const pret = useHydrate();
  const [graine, setGraine] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [etape, setEtape] = useState(0);
  const [reponses, setReponses] = useState<(number | null)[]>(() => phrases.map(() => null));
  const ordres = useMemo(() => phrases.map((p, i) => melanger(p.choix.length, graine + i * 7919)), [phrases, graine]);

  const fini = etape >= phrases.length;
  const score = reponses.filter((r, i) => r === phrases[i].reponse).length;
  const p = phrases[Math.min(etape, phrases.length - 1)];
  const choisi = reponses[etape] ?? null;

  const repondre = (c: number) => {
    if (choisi !== null) return;
    setReponses((rs) => rs.map((r, i) => (i === etape ? c : r)));
  };

  const rejouer = () => {
    setGraine((g) => (g * 48271 + 11) % 2147483647);
    setReponses(phrases.map(() => null));
    setEtape(0);
  };

  const passer = () => document.getElementById("sources")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section aria-labelledby="titre-complete" className="carte rounded-[var(--rayon-carte)] p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h2 id="titre-complete" className="surtitre" style={{ color: "var(--or)" }}>
          Complète la suite
        </h2>
        <div className="flex items-center gap-3">
          {!fini && (
            <span className="surtitre tabular-nums" style={{ color: "var(--or)" }}>
              {etape + 1} / {phrases.length}
            </span>
          )}
          <button type="button" onClick={passer} className="bouton min-h-[44px] !px-3 !text-[13px] text-[var(--encre-douce)] underline underline-offset-4">
            Passer
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!fini ? (
          <motion.div
            key={`${graine}-${etape}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="mt-3"
          >
            <PhraseATrous phrase={p.phrase} remplissage={choisi === null ? undefined : p.choix[p.reponse]} />

            {/* Les propositions ne s'affichent qu'une fois la page prête : leur ordre est tiré au hasard */}
            <div className="mt-4 grid gap-2 sm:grid-cols-2" style={{ minHeight: pret ? undefined : 104 }}>
              {pret &&
                ordres[etape].map((ci) => {
                  const bon = ci === p.reponse;
                  const etat = choisi === null ? "neutre" : bon ? "bon" : ci === choisi ? "faux" : "eteint";
                  return (
                    <motion.button
                      key={ci}
                      type="button"
                      disabled={choisi !== null}
                      onClick={() => repondre(ci)}
                      animate={etat === "faux" ? { x: [0, -6, 6, -4, 4, 0] } : etat === "bon" ? { scale: [1, 1.04, 1] } : {}}
                      transition={{ duration: 0.4 }}
                      className="flex min-h-[52px] items-center justify-between gap-3 rounded-[var(--rayon-moyen)] px-4 py-2.5 text-left text-[15.5px] transition"
                      style={{
                        background: etat === "bon" ? "var(--succes-fond)" : etat === "faux" ? "var(--erreur-fond)" : "var(--champ-fond)",
                        border: `1.5px solid ${etat === "bon" ? "var(--succes)" : etat === "faux" ? "var(--erreur)" : "var(--champ-bord)"}`,
                        opacity: etat === "eteint" ? 0.5 : 1,
                      }}
                    >
                      <span>{morceaux(p.choix[ci]).join(" … ")}</span>
                      {etat === "bon" && <span style={{ color: "var(--succes)" }}>✓</span>}
                      {etat === "faux" && <span style={{ color: "var(--erreur)" }}>✕</span>}
                    </motion.button>
                  );
                })}
            </div>

            {choisi !== null && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <p className="mt-4 text-[14.5px] leading-relaxed">
                  <strong style={{ color: choisi === p.reponse ? "var(--succes)" : "var(--erreur)" }}>
                    {choisi === p.reponse ? "Exactement ! " : `C'était « ${morceaux(p.choix[p.reponse]).join(" … ")} ». `}
                  </strong>
                  <span className="text-[var(--encre-douce)]">{p.explication}</span>
                </p>
                <button type="button" onClick={() => setEtape((e) => e + 1)} className="bouton bouton-secondaire mt-4">
                  {etape + 1 < phrases.length ? "Phrase suivante →" : "Voir mon score"}
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="fin" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-4 text-center">
            <p className="font-serif text-[2.4rem] font-semibold tabular-nums">
              {score}/{phrases.length}
            </p>
            <p className="text-[15px] text-[var(--encre-douce)]">
              {score === phrases.length ? "Tout juste, tu as bien retenu !" : score > 0 ? "Pas mal ! Une autre partie ?" : "Relis le texte et retente ta chance."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={rejouer} className="bouton bouton-secondaire">
                Rejouer
              </button>
              <button type="button" onClick={passer} className="bouton text-[var(--encre-douce)] underline underline-offset-4">
                Aller aux sources
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
