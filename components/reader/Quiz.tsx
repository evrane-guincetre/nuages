"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Nuage } from "@/content/schema";

const LETTRES = ["A", "B", "C", "D"];

// Mini-quiz : une question à la fois (« 1 / 3 »), bonne réponse mise en valeur
export default function Quiz({
  questions,
  onTermine,
}: {
  questions: Nuage["quiz"];
  onTermine: (score: number, total: number) => void;
}) {
  const [etape, setEtape] = useState(0);
  const [reponses, setReponses] = useState<(number | null)[]>(() => questions.map(() => null));
  const fini = etape >= questions.length;
  const score = reponses.filter((r, i) => r === questions[i].reponse).length;

  const repondre = (c: number) => {
    if (reponses[etape] !== null) return;
    const suite = reponses.map((r, i) => (i === etape ? c : r));
    setReponses(suite);
    if (suite.every((r) => r !== null)) {
      onTermine(suite.filter((r, i) => r === questions[i].reponse).length, questions.length);
    }
  };

  const q = questions[Math.min(etape, questions.length - 1)];
  const choisi = reponses[etape];

  return (
    <section aria-labelledby="titre-quiz" className="carte rounded-[var(--rayon-carte)] p-5 sm:p-7">
      <div className="flex items-center justify-between">
        <h2 id="titre-quiz" className="surtitre" style={{ color: "var(--or)" }}>
          Mini-quiz
        </h2>
        <span className="surtitre tabular-nums" style={{ color: "var(--or)" }}>
          {Math.min(etape + 1, questions.length)} / {questions.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!fini ? (
          <motion.div
            key={etape}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
          >
            <p className="mt-3 font-serif text-[1.45rem] leading-snug font-semibold">{q.question}</p>
            <div className="mt-4 flex flex-col gap-2">
              {q.choix.map((c, ci) => {
                const bon = ci === q.reponse;
                const etat = choisi === null ? "neutre" : bon ? "bon" : ci === choisi ? "faux" : "eteint";
                return (
                  <motion.button
                    key={ci}
                    type="button"
                    disabled={choisi !== null}
                    onClick={() => repondre(ci)}
                    animate={etat === "faux" ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                    transition={{ duration: 0.35 }}
                    className="flex min-h-[48px] items-center justify-between gap-3 rounded-[var(--rayon-moyen)] px-4 py-2.5 text-left text-[15px] transition"
                    style={{
                      background:
                        etat === "bon" ? "var(--succes-fond)" : etat === "faux" ? "var(--erreur-fond)" : "var(--champ-fond)",
                      border: `1.5px solid ${
                        etat === "bon" ? "var(--succes)" : etat === "faux" ? "var(--erreur)" : "var(--champ-bord)"
                      }`,
                      opacity: etat === "eteint" ? 0.55 : 1,
                    }}
                  >
                    <span>
                      <span className="mr-2 text-[var(--encre-douce)]">{LETTRES[ci]} ·</span>
                      {c}
                    </span>
                    {etat === "bon" && <span style={{ color: "var(--succes)" }}>✓</span>}
                    {etat === "faux" && <span style={{ color: "var(--erreur)" }}>✕</span>}
                  </motion.button>
                );
              })}
            </div>
            {choisi !== null && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                <p className="mt-4 text-[14.5px] leading-relaxed">
                  <strong style={{ color: choisi === q.reponse ? "var(--succes)" : "var(--erreur)" }}>
                    {choisi === q.reponse ? "Bonne réponse ! " : "Pas tout à fait. "}
                  </strong>
                  <span className="text-[var(--encre-douce)]">{q.explication}</span>
                </p>
                <button type="button" onClick={() => setEtape((e) => e + 1)} className="bouton bouton-secondaire mt-4">
                  {etape + 1 < questions.length ? "Question suivante →" : "Voir mon score"}
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="fin" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-4 text-center">
            <p className="font-serif text-[2.4rem] font-semibold">
              {score} / {questions.length}
            </p>
            <p className="text-[15px] text-[var(--encre-douce)]">
              {score === questions.length ? "Parfait, tout est juste !" : score > 0 ? "Pas mal ! Relis le texte pour la suite." : "Relis le texte et retente ta chance."}
            </p>
            <button
              type="button"
              onClick={() => {
                setReponses(questions.map(() => null));
                setEtape(0);
              }}
              className="bouton bouton-secondaire mt-4"
            >
              Recommencer
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
