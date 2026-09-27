"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { Nuage, NuageResume } from "@/content/schema";
import { TYPE_INFO, dateFr } from "@/lib/types";
import { serie, useHydrate, useNuages } from "@/lib/store";
import { aujourdhui, ecartJours } from "@/lib/jour";
import { texteParle, useVoix } from "@/lib/voix";
import { annoncer } from "@/components/ui/Annonce";
import { lancerConfettis } from "@/components/ui/Confettis";
import FondBrume from "@/components/ui/FondBrume";
import { IconeChevron, IconeCoeur, IconeHautParleur, IconeNuagePetit, IconeRetour } from "@/components/ui/Icones";
import { GlossaireProvider } from "./Glossaire";
import ImageNuage from "./ImageNuage";
import { BarreMinute, TexteMinute, useMinuteur } from "./Minute";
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

const ordinal = (n: number) => (n === 1 ? "1re" : `${n}e`);

// Page de lecture, dans l'ordre du guide de design :
// barre du haut · image · badges et titre · barre de 60 s · texte 1 minute ·
// Écouter / Aller plus loin · sections détaillées · vidéo · quiz · notes ·
// nuages liés · sources · pied de page.
export default function Lecture({
  nuage,
  lies,
  sources,
}: {
  nuage: Nuage;
  lies: NuageResume[];
  minutesPlusLoin: number;
  sources: React.ReactNode;
}) {
  const router = useRouter();
  const info = TYPE_INFO[nuage.type];
  const pret = useHydrate();
  const voix = useVoix();
  const [plusLoin, setPlusLoin] = useState(false);
  const enregistrerLecture = useNuages((s) => s.enregistrerLecture);
  const enregistrerQuiz = useNuages((s) => s.enregistrerQuiz);
  const lecture = useNuages((s) => s.lectures[nuage.id]);
  const revision = useNuages((s) => s.revisions[nuage.id]);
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

  const { bloc, secondes } = useMinuteur(lire);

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

  const ecouter = () => {
    if (!voix.disponible) return annoncer("La lecture à voix haute n'est pas disponible sur cet appareil");
    if (voix.parle) voix.arreter();
    else voix.lire(texteAudio);
  };

  const ouvrirPlusLoin = () => {
    setPlusLoin((o) => !o);
    if (!plusLoin) setTimeout(() => document.getElementById("plus-loin")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const retour = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  const joursAvantRevision = revision ? ecartJours(aujourdhui(), revision.prochaine) : null;

  return (
    <GlossaireProvider entrees={nuage.glossaire}>
      {/* Voile qui se dissipe en arrivant depuis le ciel */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: "var(--brume)" }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        aria-hidden
      />
      <FondBrume />

      <div className="page-lecture mx-auto max-w-[760px] md:px-6 md:pt-6" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 3rem)" }}>
        {/* 1. Barre du haut */}
        <nav className="sticky top-0 z-30 -mb-[60px] flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:top-3 md:px-3">
          <button type="button" onClick={retour} className="bouton-rond bouton-flottant" aria-label="Retour">
            <IconeRetour />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                useNuages.getState().basculerFavori(nuage.id);
                annoncer(favori ? "Retiré des favoris" : "Ajouté aux favoris");
              }}
              aria-pressed={pret && favori}
              aria-label={favori ? "Retirer des favoris" : "Ajouter aux favoris"}
              className="bouton-rond bouton-flottant"
              style={pret && favori ? { color: "var(--accent)" } : undefined}
            >
              <IconeCoeur plein={pret && favori} />
            </button>
            <MenuLecture id={nuage.id} titre={nuage.titre} voix={voix} texteAudio={texteAudio} />
          </div>
        </nav>

        {/* 2. Image du sujet avec crédit */}
        <motion.figure
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden md:rounded-t-[var(--rayon-grand)]"
        >
          <ImageNuage
            image={nuage.image}
            prioritaire
            sizes="(min-width: 768px) 760px, 100vw"
            className="h-[42vh] max-h-[460px] min-h-[260px] w-full object-cover"
          />
          <figcaption className="absolute bottom-9 left-3 max-w-[85%] truncate rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] text-white/90 backdrop-blur">
            {nuage.image.credit} · {nuage.image.licence} · Wikimedia Commons
          </figcaption>
        </motion.figure>

        {/* Carte de lecture qui remonte par-dessus l'image */}
        <main
          className="relative -mt-7 rounded-t-[var(--rayon-grand)] px-5 pt-6 pb-8 sm:px-8 md:rounded-b-[var(--rayon-grand)]"
          style={{
            background: "var(--fond-lecture)",
            borderTop: "1px solid var(--carte-bord)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          {/* 3. Badges, titre, temps de lecture */}
          <div className="flex flex-wrap gap-2">
            <span className="badge" style={{ background: `color-mix(in srgb, ${info.teinte} 22%, transparent)`, borderColor: `color-mix(in srgb, ${info.teinte} 45%, transparent)` }}>
              {info.label}
            </span>
            <span className="badge">{nuage.epoque}</span>
          </div>
          <h1 className="mt-3 font-serif text-[2.55rem] leading-[1.05] font-semibold sm:text-[3.1rem]">{nuage.titre}</h1>
          <p className="mt-2 text-[12.5px] text-[var(--encre-douce)]">
            1 min de lecture · Vérifié le {dateFr(nuage.verifie_le)}
          </p>

          {/* 4. Barre de 60 secondes + 5. texte « 1 minute » */}
          <div ref={bloc}>
            <BarreMinute secondes={secondes} />
            <TexteMinute texte={nuage.minute} />
          </div>

          {/* 6. Écouter / Aller plus loin */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button type="button" onClick={ecouter} className="bouton bouton-secondaire" aria-pressed={voix.parle}>
              <IconeHautParleur /> {voix.parle ? "Arrêter" : "Écouter"}
            </button>
            <button type="button" onClick={ouvrirPlusLoin} className="bouton bouton-principal" aria-expanded={plusLoin} aria-controls="plus-loin">
              Aller plus loin
              <IconeChevron className={`transition ${plusLoin ? "rotate-180" : ""}`} />
            </button>
          </div>

          {/* 7. Sections détaillées */}
          <PlusLoin sections={nuage.approfondissement} ouvert={plusLoin} />

          <div className="mt-10 flex flex-col gap-9">
            {/* 8. Vidéo */}
            {nuage.video && (
              <motion.div {...apparait}>
                <Video video={nuage.video} />
              </motion.div>
            )}

            {/* 9. Mini-quiz */}
            <motion.div {...apparait}>
              <Quiz questions={nuage.quiz} onTermine={quizFini} />
            </motion.div>

            {/* 10. Ce que j'ai retenu */}
            <motion.div {...apparait}>{pret && <NotesLecture id={nuage.id} />}</motion.div>

            {/* 11. Nuages liés */}
            {lies.length > 0 && (
              <motion.section {...apparait} aria-labelledby="titre-lies">
                <h2 id="titre-lies" className="mb-3 text-[15px] font-semibold">
                  Nuages liés
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {lies.map((l) => (
                    <li key={l.id}>
                      <Link
                        href={`/nuage/${l.id}/`}
                        className="bouton bouton-secondaire !gap-1.5 !px-4 !text-[14px]"
                        style={{ background: `color-mix(in srgb, ${TYPE_INFO[l.type].teinte} 16%, var(--bouton-sec-fond))` }}
                      >
                        <IconeNuagePetit /> {l.titre}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}

            {/* 12. Sources, toujours à la toute fin */}
            <motion.div {...apparait} id="sources" className="scroll-mt-24">
              {sources}
            </motion.div>
          </div>

          {/* 13. Pied de page */}
          <p className="mt-6 text-center text-[11.5px] text-[var(--encre-douce)]">
            {pret && lecture ? (
              <>
                Lu le {dateFr(lecture.derniere)} · {ordinal(lecture.fois)} lecture
                {joursAvantRevision !== null &&
                  (joursAvantRevision > 0
                    ? ` · prochaine révision dans ${joursAvantRevision} jour${joursAvantRevision > 1 ? "s" : ""}`
                    : " · à revoir aujourd'hui")}
              </>
            ) : (
              "Pas encore lu · la lecture compte après 20 secondes sur la page"
            )}
          </p>
        </main>
      </div>
    </GlossaireProvider>
  );
}
