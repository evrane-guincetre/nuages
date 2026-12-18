"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Nuage } from "@/content/schema";
import { TexteRiche } from "./Glossaire";
import ImageAgrandissable from "./ImageAgrandissable";

// « Aller plus loin » : intertitres, encadré « Le saviez-vous ? », images, citations
export default function PlusLoin({ sections, ouvert }: { sections: Nuage["approfondissement"]; ouvert: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {ouvert && (
        <motion.section
          id="plus-loin"
          aria-labelledby="titre-plus-loin"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-24 overflow-hidden"
        >
          <div className="mt-8 border-t pt-6" style={{ borderColor: "var(--carte-bord)" }}>
            <h2 id="titre-plus-loin" className="font-serif text-[2rem] font-semibold italic" style={{ color: "var(--titre-section)" }}>
              Aller plus loin
            </h2>
            <div className="mt-2 flex flex-col gap-7">
              {sections.map((s, i) => (
                <motion.article
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="mb-2 text-[17px] font-semibold">{s.intertitre}</h3>
                  <div className="texte-detail">
                    <TexteRiche texte={s.texte} />
                  </div>
                  {s.saviez_vous && (
                    <aside
                      className="mt-5 rounded-[var(--rayon-carte)] px-5 py-4"
                      style={{ background: "var(--saviez-fond)", border: "1px solid var(--carte-bord)" }}
                    >
                      <p className="surtitre !text-[10.5px]" style={{ color: "var(--saviez-titre)" }}>
                        Le saviez-vous ?
                      </p>
                      <div className="mt-1.5 font-serif text-[1.2rem] leading-snug font-semibold [&_em]:italic">
                        <TexteRiche texte={s.saviez_vous} />
                      </div>
                    </aside>
                  )}
                  {s.image && (
                    <figure className="mt-5">
                      {/* Icône sous l'image, au bout de la légende : elle ne cache rien des schémas */}
                      <ImageAgrandissable
                        image={s.image}
                        className="max-h-[26rem] w-full rounded-[var(--rayon-carte)] object-cover"
                        classeRepere="right-0 -bottom-[34px] border border-[var(--bouton-sec-bord)] bg-[var(--bouton-sec-fond)] text-[var(--encre)]"
                      />
                      <figcaption className="mt-1.5 min-h-7 pr-10 text-[11.5px] text-[var(--encre-douce)]">
                        {s.image.legende ?? s.image.alt} — {s.image.credit}, {s.image.licence}
                      </figcaption>
                    </figure>
                  )}
                  {s.citation && (
                    <blockquote className="mt-5 border-l-2 pl-5" style={{ borderColor: "var(--accent)" }}>
                      <p className="font-serif text-[1.45rem] leading-snug font-medium italic">« {s.citation.texte} »</p>
                      <footer className="mt-2 text-[13px] text-[var(--encre-douce)]">
                        — {s.citation.auteur}
                        {s.citation.reference && (
                          <>
                            , <cite>{s.citation.reference}</cite>
                          </>
                        )}
                      </footer>
                    </blockquote>
                  )}
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
