"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Nuage } from "@/content/schema";

export default function Quiz({
  questions,
  onTermine,
}: {
  questions: Nuage["quiz"];
  onTermine: (score: number, total: number) => void;
}) {
  const [reponses, setReponses] = useState<(number | null)[]>(() => questions.map(() => null));
  const [signale, setSignale] = useState(false);

  const repondre = (q: number, c: number) => {
    if (reponses[q] !== null) return;
    const suite = reponses.map((r, i) => (i === q ? c : r));
    setReponses(suite);
    if (!signale && suite.every((r) => r !== null)) {
      setSignale(true);
      const score = suite.filter((r, i) => r === questions[i].reponse).length;
      onTermine(score, questions.length);
    }
  };

  const score = reponses.filter((r, i) => r === questions[i].reponse).length;
  const fini = reponses.every((r) => r !== null);

  return (
    <section aria-labelledby="titre-quiz" className="verre rounded-[2rem] p-6 sm:p-10">
      <h2 id="titre-quiz" className="font-serif text-2xl">
        Mini-quiz
      </h2>
      <p className="mt-1 text-sm text-[var(--encre-douce)]">Les réponses sont dans le texte.</p>

      <ol className="mt-6 flex flex-col gap-8">
        {questions.map((q, qi) => {
          const choisi = reponses[qi];
          return (
            <li key={qi}>
              <p className="font-serif text-xl leading-snug">
                <span className="mr-2 text-[var(--encre-douce)]">{qi + 1}.</span>
                {q.question}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.choix.map((c, ci) => {
                  const bon = ci === q.reponse;
                  const etat =
                    choisi === null ? "neutre" : bon ? "bon" : ci === choisi ? "faux" : "eteint";
                  return (
                    <motion.button
                      key={ci}
                      type="button"
                      disabled={choisi !== null}
                      onClick={() => repondre(qi, ci)}
                      animate={etat === "faux" ? { x: [0, -6, 6, -4, 4, 0] } : etat === "bon" && ci === choisi ? { scale: [1, 1.04, 1] } : {}}
                      transition={{ duration: 0.4 }}
                      className={`rounded-2xl border px-4 py-3 text-left text-[15px] transition ${
                        etat === "neutre"
                          ? "border-white/60 bg-white/40 hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                          : etat === "bon"
                            ? "border-emerald-400 bg-emerald-100/80 text-emerald-950 dark:bg-emerald-400/20 dark:text-emerald-100"
                            : etat === "faux"
                              ? "border-rose-400 bg-rose-100/80 text-rose-950 dark:bg-rose-400/20 dark:text-rose-100"
                              : "border-transparent bg-white/20 opacity-60 dark:bg-white/5"
                      }`}
                    >
                      {c}
                    </motion.button>
                  );
                })}
              </div>
              <AnimatePresence>
                {choisi !== null && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-3 overflow-hidden text-[15px] leading-relaxed text-[var(--encre-douce)]"
                  >
                    <strong className="text-[var(--encre)]">
                      {choisi === q.reponse ? "Bonne réponse. " : "Pas tout à fait. "}
                    </strong>
                    {q.explication}
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>

      {fini && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-2xl bg-white/40 p-4 text-center font-serif text-xl dark:bg-white/5"
        >
          {score === questions.length ? "Parfait ! " : ""}
          {score} / {questions.length} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""}
        </motion.p>
      )}
    </section>
  );
}
