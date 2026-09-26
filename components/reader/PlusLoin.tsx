"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Nuage } from "@/content/schema";
import { TexteRiche } from "./Glossaire";
import ImageNuage from "./ImageNuage";

export default function PlusLoin({
  sections,
  minutes,
}: {
  sections: Nuage["approfondissement"];
  minutes: number;
}) {
  const [ouvert, setOuvert] = useState(false);

  return (
    <section aria-labelledby="titre-plus-loin">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="verre group flex w-full items-center justify-between gap-4 rounded-[2rem] px-6 py-5 text-left transition hover:brightness-105 sm:px-10"
      >
        <span>
          <span id="titre-plus-loin" className="block font-serif text-2xl">
            Aller plus loin
          </span>
          <span className="text-sm text-[var(--encre-douce)]">
            {sections.length} parties · {minutes} min de lecture
          </span>
        </span>
        <motion.span
          animate={{ rotate: ouvert ? 180 : 0 }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/50 text-lg dark:bg-white/10"
          aria-hidden
        >
          ↓
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {ouvert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-6 pt-6">
              {sections.map((s, i) => (
                <motion.article
                  key={i}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="verre overflow-hidden rounded-[2rem]"
                >
                  {s.image && (
                    <figure>
                      <ImageNuage image={s.image} className="max-h-[26rem] w-full object-cover" />
                      <figcaption className="px-6 pt-2 text-xs text-[var(--encre-douce)] sm:px-10">
                        {s.image.legende ?? s.image.alt} — {s.image.credit}, {s.image.licence}
                      </figcaption>
                    </figure>
                  )}
                  <div className="p-6 sm:p-10">
                    <h3 className="mb-4 font-serif text-2xl leading-snug sm:text-3xl">{s.intertitre}</h3>
                    <div className="lecture">
                      <TexteRiche texte={s.texte} />
                    </div>
                    {s.citation && (
                      <blockquote className="relative mt-8 border-l-2 border-amber-300 pl-6">
                        <p className="font-serif text-2xl leading-snug italic sm:text-[1.7rem]">
                          « {s.citation.texte} »
                        </p>
                        <footer className="mt-3 text-sm text-[var(--encre-douce)]">
                          — {s.citation.auteur}
                          {s.citation.reference && <>, <cite>{s.citation.reference}</cite></>}
                        </footer>
                      </blockquote>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
