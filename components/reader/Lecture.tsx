"use client";

import { useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Nuage, NuageResume } from "@/content/schema";
import { TYPE_INFO, dateFr } from "@/lib/types";
import { serie, useNuages } from "@/lib/store";
import { lancerConfettis } from "@/components/ui/Confettis";
import { GlossaireProvider } from "./Glossaire";
import ImageNuage from "./ImageNuage";
import Minute from "./Minute";
import PlusLoin from "./PlusLoin";
import Quiz from "./Quiz";
import Video from "./Video";
import Partager from "./Partager";

const apparait = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, ease: "easeOut" },
} as const;

export default function Lecture({
  nuage,
  lies,
  minutesPlusLoin,
  sources,
}: {
  nuage: Nuage;
  lies: NuageResume[];
  minutesPlusLoin: number;
  sources: React.ReactNode;
}) {
  const info = TYPE_INFO[nuage.type];
  const enregistrerLecture = useNuages((s) => s.enregistrerLecture);
  const enregistrerQuiz = useNuages((s) => s.enregistrerQuiz);
  const lecture = useNuages((s) => s.lectures[nuage.id]);

  const lire = useCallback(() => {
    const { nouveauJour } = enregistrerLecture(nuage.id);
    if (nouveauJour) {
      const n = serie(useNuages.getState().jours);
      lancerConfettis(n > 1 ? `Série : ${n} jours d'affilée ☁︎` : "Premier nuage du jour ☁︎");
    }
  }, [enregistrerLecture, nuage.id]);

  const quizFini = (score: number, total: number) => {
    lire();
    enregistrerQuiz(nuage.id, score, total);
    if (score === total) lancerConfettis("Quiz réussi !");
  };

  return (
    <GlossaireProvider entrees={nuage.glossaire}>
      {/* Brume qui se dissipe en arrivant depuis le ciel */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: "var(--ciel-nuage)" }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        aria-hidden
      />
      <FondBrume />

      <nav className="sticky top-0 z-30 flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6">
        <Link
          href="/"
          className="verre rounded-full px-4 py-2 text-sm font-medium text-[var(--encre)] transition hover:brightness-105"
        >
          ← Le ciel
        </Link>
        <Partager titre={nuage.titre} />
      </nav>

      <main className="mx-auto -mt-16 max-w-3xl px-3 pb-24 sm:px-6">
        {/* En-tête visuel */}
        <motion.header
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-b-[2rem] sm:mt-20 sm:rounded-[2rem]"
          style={{ boxShadow: `0 30px 80px -30px ${info.teinte}aa` }}
        >
          <ImageNuage
            image={nuage.image}
            prioritaire
            sizes="(min-width: 768px) 768px, 100vw"
            className="h-[62vh] max-h-[640px] min-h-[380px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10">
            <span
              className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider text-slate-900 uppercase"
              style={{ background: info.teinte }}
            >
              {info.label}
            </span>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] sm:text-6xl">{nuage.titre}</h1>
            <p className="mt-3 max-w-xl font-serif text-lg text-white/90 italic sm:text-xl">{nuage.accroche}</p>
            <p className="mt-4 text-xs text-white/75">
              1 min · + {minutesPlusLoin} min pour aller plus loin · {nuage.epoque}
              {lecture ? " · ✓ déjà lu" : ""}
            </p>
          </div>
        </motion.header>

        <div className="mt-6 flex flex-col gap-6">
          <motion.div {...apparait}>
            <Minute texte={nuage.minute} onFini={lire} />
          </motion.div>

          <motion.div {...apparait}>
            <PlusLoin sections={nuage.approfondissement} minutes={minutesPlusLoin} />
          </motion.div>

          {nuage.video && (
            <motion.div {...apparait}>
              <Video video={nuage.video} />
            </motion.div>
          )}

          <motion.div {...apparait}>
            <Quiz questions={nuage.quiz} onTermine={quizFini} />
          </motion.div>

          {lies.length > 0 && (
            <motion.section {...apparait} aria-labelledby="titre-lies">
              <h2 id="titre-lies" className="mb-3 px-2 font-serif text-2xl">
                Nuages liés
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {lies.map((l) => (
                  <Link
                    key={l.id}
                    href={`/nuage/${l.id}/`}
                    className="verre group overflow-hidden rounded-3xl transition hover:-translate-y-1"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.vignette} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <span className="block p-3">
                      <span
                        className="teinte-texte block text-[10px] font-semibold tracking-wider uppercase"
                        style={{ color: TYPE_INFO[l.type].teinte }}
                      >
                        {TYPE_INFO[l.type].label}
                      </span>
                      <span className="font-serif text-lg leading-tight">{l.titre}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </motion.section>
          )}

          <motion.div {...apparait}>{sources}</motion.div>

          <p className="text-center text-xs text-[var(--encre-douce)]">
            Nuage vérifié le {dateFr(nuage.verifie_le)}
          </p>
        </div>
      </main>
    </GlossaireProvider>
  );
}

// Nuages flous qui dérivent derrière la page
function FondBrume() {
  const brumes = [
    { l: "-10%", t: "8%", w: "60vw", d: "70s" },
    { l: "55%", t: "22%", w: "55vw", d: "85s" },
    { l: "10%", t: "55%", w: "70vw", d: "95s" },
    { l: "60%", t: "75%", w: "50vw", d: "80s" },
  ];
  return (
    <div className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden" aria-hidden>
      {brumes.map((b, i) => (
        <div
          key={i}
          className="brume"
          style={{
            left: b.l,
            top: b.t,
            width: b.w,
            height: `calc(${b.w} * 0.45)`,
            ["--duree" as string]: b.d,
          }}
        />
      ))}
    </div>
  );
}
