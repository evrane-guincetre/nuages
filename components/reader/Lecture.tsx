"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Nuage, NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte, dateFr } from "@/lib/types";
import { serie, useHydrate, useNuages } from "@/lib/store";
import { texteParle } from "@/lib/voix";
import { lancerConfettis } from "@/components/ui/Confettis";
import FondBrume from "@/components/ui/FondBrume";
import { GlossaireProvider } from "./Glossaire";
import ImageNuage from "./ImageNuage";
import Minute from "./Minute";
import PlusLoin from "./PlusLoin";
import Quiz from "./Quiz";
import Video from "./Video";
import MenuLecture from "./MenuLecture";
import NotesLecture from "./NotesLecture";

const apparait = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, ease: "easeOut" },
} as const;

// Temps passé sur la page (visible) avant de compter une lecture
const TEMPS_LECTURE = 20_000;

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
  const pret = useHydrate();
  const enregistrerLecture = useNuages((s) => s.enregistrerLecture);
  const enregistrerQuiz = useNuages((s) => s.enregistrerQuiz);
  const lecture = useNuages((s) => s.lectures[nuage.id]);
  const favori = useNuages((s) => s.favoris.includes(nuage.id));
  const compteRef = useRef(false);

  // Une lecture est comptée une seule fois par visite
  const lire = useCallback(() => {
    if (compteRef.current) return;
    compteRef.current = true;
    const { nouveauJour } = enregistrerLecture(nuage.id);
    if (nouveauJour) {
      const n = serie(useNuages.getState().jours);
      lancerConfettis(n > 1 ? `Série : ${n} jours d'affilée ☁︎` : "Premier nuage du jour ☁︎");
    }
  }, [enregistrerLecture, nuage.id]);

  // …après 20 secondes passées sur la page (onglet visible)
  useEffect(() => {
    let cumul = 0;
    let depuis = document.visibilityState === "visible" ? Date.now() : 0;
    const tic = setInterval(() => {
      if (document.visibilityState === "visible" && depuis) {
        cumul += Date.now() - depuis;
        depuis = Date.now();
        if (cumul >= TEMPS_LECTURE) {
          lire();
          clearInterval(tic);
        }
      } else depuis = document.visibilityState === "visible" ? Date.now() : 0;
    }, 1000);
    return () => clearInterval(tic);
  }, [lire]);

  const quizFini = (score: number, total: number) => {
    lire();
    enregistrerQuiz(nuage.id, score, total);
    if (score === total) lancerConfettis("Quiz réussi !");
  };

  const texteAudio = texteParle(
    [nuage.titre, nuage.minute, ...nuage.approfondissement.flatMap((s) => [s.intertitre, s.texte])].join("\n")
  );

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

      <nav className="sticky top-0 z-30 flex items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6 md:pt-4">
        <Link
          href="/"
          className="verre rounded-full px-4 py-2 text-sm font-medium text-[var(--encre)] transition hover:brightness-105"
        >
          ← Le ciel
        </Link>
        <MenuLecture id={nuage.id} titre={nuage.titre} texteAudio={texteAudio} />
      </nav>

      <main className="mx-auto -mt-16 max-w-3xl px-3 sm:px-6" style={{ paddingBottom: "calc(var(--barre-bas) + 4rem)" }}>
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
            <span className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider text-slate-900 uppercase"
                style={{ background: info.teinte }}
              >
                {info.label}
              </span>
              {pret && lecture && (
                <span className="rounded-full bg-amber-200/95 px-3 py-1 text-[11px] font-semibold text-amber-950">
                  ✓ Lu le {dateCourte(lecture.derniere)}
                  {lecture.fois > 1 ? ` · ${lecture.fois} lectures` : ""}
                </span>
              )}
              {pret && favori && (
                <span className="text-lg" title="Favori">
                  ★
                </span>
              )}
            </span>
            <h1 className="mt-3 font-serif text-4xl leading-[1.05] sm:text-6xl">{nuage.titre}</h1>
            <p className="mt-3 max-w-xl font-serif text-lg text-white/90 italic sm:text-xl">{nuage.accroche}</p>
            <p className="mt-4 text-xs text-white/75">
              1 min · + {minutesPlusLoin} min pour aller plus loin · {nuage.epoque}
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

          <motion.div {...apparait}>{pret && <NotesLecture id={nuage.id} />}</motion.div>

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

          <motion.div {...apparait} id="sources" className="scroll-mt-20">
            {sources}
          </motion.div>

          <p className="text-center text-xs text-[var(--encre-douce)]">
            Nuage vérifié le {dateFr(nuage.verifie_le)}
          </p>
        </div>
      </main>
    </GlossaireProvider>
  );
}
