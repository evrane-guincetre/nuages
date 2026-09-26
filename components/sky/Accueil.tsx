"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { NuageResume } from "@/content/schema";
import { indexDuJour, nuageDuJour, suggestions } from "@/lib/daily";
import { aujourdhui, useNuages, useHydrate } from "@/lib/store";
import { useCapacites, useMouvementReduit } from "@/lib/perf";
import { useCiel } from "@/lib/useCiel";
import Ciel2D from "./Ciel2D";
import { DISTANCE_CAMERA } from "./disposition";
import type { Glisse } from "./Scene3D";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

const rien = () => () => {};

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

export default function Accueil({ nuages }: { nuages: NuageResume[] }) {
  const router = useRouter();
  const pret = useHydrate();
  const reduit = useMouvementReduit();
  const ciel = useCiel();
  const lusRecord = useNuages((s) => s.lus);
  const affichage = useNuages((s) => s.affichage);
  const capacites = useCapacites();
  // Date de l'appareil (inconnue pendant le build)
  const jourIndex = useSyncExternalStore(rien, indexDuJour, () => null);
  const [graineHasard, setGraineHasard] = useState<number | null>(null);
  const [tropLent, setTropLent] = useState(false);
  const [envol, setEnvol] = useState<string | null>(null);
  const glisseRef = useRef<Glisse>({ x: 0, y: 0, vx: 0, vy: 0, actif: false, bouge: false });
  const zone = useRef<HTMLDivElement>(null);

  const graine = graineHasard ?? (jourIndex ?? 0) * 7919 + 17;

  let mode: "3d" | "2d" | null = null;
  if (pret && capacites) {
    if (affichage === "2d" || !capacites.webgl) mode = "2d";
    else if (affichage === "3d") mode = "3d";
    else mode = capacites.modeste || tropLent ? "2d" : "3d";
  }

  const lus = useMemo(() => new Set(Object.keys(lusRecord)), [lusRecord]);
  // Le ciel du jour reste stable dans la journée : on ne tient compte que des
  // nuages lus avant aujourd'hui. « Nouveau ciel » tient compte de tout.
  const lusPourTirage = useMemo(() => {
    if (graineHasard !== null) return lus;
    const jour = aujourdhui();
    return new Set(Object.keys(lusRecord).filter((id) => lusRecord[id] !== jour));
  }, [lus, lusRecord, graineHasard]);

  const { jour, autres } = useMemo(() => {
    if (jourIndex === null) return { jour: null, autres: [] };
    const jour = nuageDuJour(nuages, jourIndex);
    return { jour, autres: suggestions(nuages, jour.id, lusPourTirage, graine, 6) };
  }, [nuages, jourIndex, graine, lusPourTirage]);

  // Glisser le ciel au doigt ou à la souris
  useEffect(() => {
    const el = zone.current;
    if (!el || mode !== "3d") return;
    let dernier = { x: 0, y: 0 };
    let depart = { x: 0, y: 0 };
    const parPixel = () => {
      const d = innerWidth < innerHeight ? DISTANCE_CAMERA.portrait : DISTANCE_CAMERA.paysage;
      return (2 * d * Math.tan((25 * Math.PI) / 180)) / innerHeight;
    };
    const bas = (e: PointerEvent) => {
      const g = glisseRef.current;
      g.actif = true;
      g.bouge = false;
      g.vx = g.vy = 0;
      dernier = depart = { x: e.clientX, y: e.clientY };
    };
    const bouge = (e: PointerEvent) => {
      const g = glisseRef.current;
      if (!g.actif) return;
      const k = parPixel();
      const dx = e.clientX - dernier.x;
      const dy = e.clientY - dernier.y;
      dernier = { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - depart.x, e.clientY - depart.y) > 8) g.bouge = true;
      g.x -= dx * k;
      g.y += dy * k;
      g.vx = -dx * k * 0.6;
      g.vy = dy * k * 0.6;
    };
    const haut = () => {
      glisseRef.current.actif = false;
      // Laisse passer le clic qui suit, puis oublie le glissement
      setTimeout(() => (glisseRef.current.bouge = false), 0);
    };
    el.addEventListener("pointerdown", bas);
    window.addEventListener("pointermove", bouge);
    window.addEventListener("pointerup", haut);
    window.addEventListener("pointercancel", haut);
    return () => {
      el.removeEventListener("pointerdown", bas);
      window.removeEventListener("pointermove", bouge);
      window.removeEventListener("pointerup", haut);
      window.removeEventListener("pointercancel", haut);
    };
  }, [mode]);

  const choisir = useCallback(
    (id: string) => {
      if (envol) return;
      setEnvol(id);
      router.prefetch(`/nuage/${id}/`);
      setTimeout(() => router.push(`/nuage/${id}/`), reduit || mode === "2d" ? 250 : 1000);
    },
    [envol, reduit, mode, router]
  );

  const survol = useCallback((id: string) => router.prefetch(`/nuage/${id}/`), [router]);

  const nouveauCiel = () => {
    glisseRef.current.x = glisseRef.current.y = 0;
    setGraineHasard(Math.floor(Math.random() * 1e9));
  };

  const date = new Date();
  const dateTexte = `${JOURS[date.getDay()]} ${date.getDate()} ${MOIS[date.getMonth()]}`;

  return (
    <main className="fixed inset-0 overflow-hidden">
      <div ref={zone} className="absolute inset-0" style={{ touchAction: mode === "3d" ? "none" : "auto" }}>
        {jour && mode === "3d" && (
          <Scene3D
            jour={jour}
            autres={autres}
            lus={lus}
            graine={graine}
            couleurCiel={ciel.nuage}
            reduit={reduit}
            envol={envol}
            glisseRef={glisseRef}
            onChoisir={choisir}
            onSurvol={survol}
            onLent={() => setTropLent(true)}
          />
        )}
        {jour && mode === "2d" && (
          <Ciel2D jour={jour} autres={autres} lus={lus} graine={graine} onChoisir={choisir} />
        )}
      </div>

      <header className={`pointer-events-none absolute inset-x-0 top-0 flex transition-opacity duration-500 ${envol ? "opacity-0" : ""} items-start justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:p-8`}>
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-[var(--encre)] drop-shadow-sm sm:text-5xl">
            Nuages
          </h1>
          <p className="mt-1 text-sm font-light text-[var(--encre-douce)]" suppressHydrationWarning>
            {pret ? dateTexte : " "}
          </p>
        </div>
      </header>

      <div className={`pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-500 ${envol ? "opacity-0" : ""}`}>
        {mode === "3d" && (
          <p className="text-xs font-light text-[var(--encre-douce)] opacity-80">
            Fais glisser le ciel pour explorer
          </p>
        )}
        <button
          type="button"
          onClick={nouveauCiel}
          className="verre pointer-events-auto rounded-full px-6 py-3 text-sm font-medium text-[var(--encre)] transition active:scale-95 hover:brightness-105"
        >
          ☁︎ Nouveau ciel
        </button>
      </div>

      {/* Brume qui recouvre l'écran pendant l'envol vers un nuage */}
      <AnimatePresence>
        {envol && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-50"
            style={{ background: "var(--ciel-nuage)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduit || mode === "2d" ? 0.25 : 0.7, delay: reduit || mode === "2d" ? 0 : 0.35, ease: "easeIn" }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
