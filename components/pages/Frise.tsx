"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { EPOQUES, type NuageResume } from "@/content/schema";
import { TYPE_INFO, slug } from "@/lib/types";
import { useHydrate, useNuages } from "@/lib/store";

function annee(a: number): string {
  return a < 0 ? `${-a} av. J.-C.` : String(a);
}

export function periode(d: NonNullable<NuageResume["dates"]>): string {
  if (d.fin === undefined) return annee(d.debut);
  if (d.debut < 0 && d.fin < 0) return `${-d.debut} – ${-d.fin} av. J.-C.`;
  return `${annee(d.debut)} – ${annee(d.fin)}`;
}

// Frise verticale : les nuages datés, rangés par époque puis par date
export default function Frise({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const lus = useNuages((s) => s.lus);
  const dates = nuages.filter((n) => n.dates).sort((a, b) => a.dates!.debut - b.dates!.debut);

  return (
    <>
      <nav aria-label="Époques" className="sticky top-2 z-20 -mx-1 mb-8 flex gap-2 overflow-x-auto px-1 pb-1 md:top-20">
        {EPOQUES.map((e) => {
          const n = dates.filter((d) => d.epoque === e).length;
          return (
            <a
              key={e}
              href={`#${slug(e)}`}
              className={`carte shrink-0 rounded-full px-3.5 py-1.5 text-sm ${n ? "text-[var(--encre)]" : "text-[var(--encre-douce)] opacity-60"}`}
            >
              {e} {n > 0 && <span className="text-xs opacity-60">· {n}</span>}
            </a>
          );
        })}
      </nav>

      <div className="relative">
        <div className="absolute top-0 bottom-0 left-[1.1rem] w-px bg-gradient-to-b from-[var(--accent)] via-[var(--encre-douce)] to-[var(--accent)] opacity-60 md:left-1/2" aria-hidden />
        {EPOQUES.map((e) => {
          const items = dates.filter((d) => d.epoque === e);
          return (
            <section key={e} id={slug(e)} className="relative mb-10 scroll-mt-28">
              <h2 className="relative z-10 mb-4 ml-10 inline-block carte rounded-full px-4 py-1 font-serif text-[1.4rem] font-semibold md:ml-0 md:block md:w-max md:translate-x-[-50%] md:left-1/2 md:relative dark:bg-white/10">
                {e}
              </h2>
              {items.length === 0 ? (
                <p className="ml-10 text-sm text-[var(--encre-douce)] md:ml-0 md:text-center">
                  Pas encore de nuage daté pour cette époque.
                </p>
              ) : (
                <ol className="flex flex-col gap-5">
                  {items.map((n, i) => {
                    const gauche = i % 2 === 0;
                    const lu = pret && !!lus[n.id];
                    return (
                      <motion.li
                        key={n.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{ duration: 0.5 }}
                        className={`relative pl-10 md:w-1/2 md:pl-0 ${gauche ? "md:pr-10" : "md:ml-auto md:pl-10"}`}
                      >
                        <span
                          className={`absolute top-6 left-[0.72rem] h-3 w-3 rounded-full ring-4 ring-[var(--carte-bord)] ${gauche ? "md:right-[-0.4rem] md:left-auto" : "md:left-[-0.4rem]"}`}
                          style={{ background: TYPE_INFO[n.type].teinte }}
                          aria-hidden
                        />
                        <Link href={`/nuage/${n.id}/`} className="carte flex items-center gap-3 rounded-[var(--rayon-moyen)] p-2 pr-4 transition hover:-translate-y-0.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={n.vignette} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                          <span className="min-w-0">
                            <span className="block text-xs font-semibold text-[var(--encre-douce)] tabular-nums">{periode(n.dates!)}</span>
                            <span className="block font-serif text-[1.2rem] leading-tight font-semibold">{n.titre}</span>
                            <span className="text-[11px] text-[var(--encre-douce)]">
                              {TYPE_INFO[n.type].label} · {n.region}
                              {lu && " · ✓ lu"}
                            </span>
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
