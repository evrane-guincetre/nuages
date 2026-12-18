"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { NuageResume } from "@/content/schema";
import { nuageDuJour, suggestions } from "@/lib/daily";
import { aReviser, serie, useHydrate, useNuages, useSession } from "@/lib/store";
import { IconeActualiser, IconePartager } from "@/components/ui/Icones";
import Logo from "@/components/ui/Logo";
import { aujourdhui, indexDuJour, msAvantMinuit } from "@/lib/jour";
import { useCapacites, useMouvementReduit } from "@/lib/perf";
import { partagerApp } from "@/lib/partage";
import { useCiel } from "@/lib/useCiel";
import { useMinute } from "@/lib/useMinute";
import Ciel2D from "./Ciel2D";
import MenuNuage from "./MenuNuage";
import { DISTANCE_CAMERA } from "./disposition";
import type { ElementCiel, Glisse } from "./Scene3D";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

const SEUIL_CLIC = 8; // px : au-delà, c'est un glisser et non un clic
const SEUIL_TIRER = 90; // px à tirer vers le bas pour un nouveau ciel
const DUREE_APPUI = 500; // ms pour un appui long

export default function Accueil({ nuages }: { nuages: NuageResume[] }) {
  const router = useRouter();
  const pret = useHydrate();
  const reduit = useMouvementReduit();
  const ciel = useCiel();
  const capacites = useCapacites();
  const minute = useMinute();

  const lus = useNuages((s) => s.lus);
  const ouverts = useNuages((s) => s.ouverts);
  const revisionsStock = useNuages((s) => s.revisions);
  const favoris = useNuages((s) => s.favoris);
  const jours = useNuages((s) => s.jours);
  const masques = useNuages((s) => s.masques);
  const reglages = useNuages((s) => s.reglages);

  const graineSession = useSession((s) => s.graine);
  const precedents = useSession((s) => s.precedents);

  const [tropLent, setTropLent] = useState(false);
  const [envol, setEnvol] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [tirage, setTirage] = useState(0); // distance tirée vers le bas (pull-to-refresh)
  const glisseRef = useRef<Glisse>({ x: 0, y: 0, vx: 0, vy: 0, actif: false, bouge: false });
  const appuiRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const zone = useRef<HTMLDivElement>(null);

  const maintenant = minute === null ? null : new Date(minute * 60_000);
  const jourIndex = maintenant ? indexDuJour(maintenant) : null;
  const jour = maintenant ? aujourdhui(maintenant) : null;
  const graine = graineSession ?? (jourIndex ?? 0) * 7919 + 17;

  let mode: "3d" | "2d" | null = null;
  if (pret && capacites) {
    if (reglages.affichage === "2d" || !capacites.webgl) mode = "2d";
    else if (reglages.affichage === "3d") mode = "3d";
    else mode = capacites.modeste || tropLent ? "2d" : "3d";
  }

  // Tirage du ciel. Il est mémorisé pour la session : revenir d'une lecture
  // retrouve exactement le même ciel (pas de nuage qui saute ou disparaît).
  const nombre = Math.min(10, Math.max(4, reglages.nombre)) - 1;
  const cle = `${jour}|${graine}|${nombre}|${reglages.types.join(",")}|${masques.join(",")}|${reglages.revisions}`;
  const memo = useSession((s) => s.memo[cle]);
  const dernier = useSession((s) => s.dernier);
  const nuageJour = jourIndex === null ? null : nuageDuJour(nuages, jourIndex, new Set(masques));

  let tirageCiel = memo ?? null;
  if (!tirageCiel && nuageJour && jour) {
    const t = suggestions(nuages, {
      exclure: new Set([nuageJour.id, ...masques]),
      lus: new Set(Object.keys(lus)),
      aReviser: reglages.revisions
        ? Object.keys(revisionsStock).filter((id) => aReviser(revisionsStock[id], jour))
        : [],
      types: new Set(reglages.types),
      eviter: graineSession !== null ? new Set(dernier) : undefined,
      graine,
      nombre,
    });
    tirageCiel = { ids: t.liste.map((n) => n.id), revisions: [...t.revisions] };
  }

  useEffect(() => {
    if (tirageCiel && !memo) useSession.getState().memoriser(cle, tirageCiel);
  }, [cle, tirageCiel, memo]);

  const elements: ElementCiel[] = [];
  if (nuageJour && tirageCiel) {
    const parId = new Map(nuages.map((n) => [n.id, n]));
    const rev = new Set(tirageCiel.revisions);
    const statut = (id: string) => ({
      lu: !!lus[id],
      revoir: rev.has(id),
      vuLe: ouverts[id]?.dates.at(-1) ?? lus[id],
      favori: favoris.includes(id),
    });
    elements.push({ n: nuageJour, grand: true, statut: statut(nuageJour.id) });
    for (const id of tirageCiel.ids) {
      const n = parId.get(id);
      if (n) elements.push({ n, grand: false, statut: statut(id) });
    }
  }

  const nouveauCiel = useCallback(() => {
    glisseRef.current.x = glisseRef.current.y = 0;
    useSession.getState().nouveauCiel();
  }, []);

  const cielPrecedent = () => {
    glisseRef.current.x = glisseRef.current.y = 0;
    useSession.getState().cielPrecedent();
  };

  const annulerAppui = () => clearTimeout(appuiRef.current);

  // Glisser le ciel, tirer vers le bas pour actualiser, appui long : un seul
  // geste à la fois, décidé dès que le doigt a bougé de plus de SEUIL_CLIC.
  useEffect(() => {
    const el = zone.current;
    if (!el || !mode) return;
    let depart = { x: 0, y: 0 };
    let dernier = { x: 0, y: 0 };
    let geste: "aucun" | "glisser" | "tirer" = "aucun";
    let enCours = false;
    const parPixel = () => {
      const d = innerWidth < innerHeight ? DISTANCE_CAMERA.portrait : DISTANCE_CAMERA.paysage;
      return (2 * d * Math.tan((25 * Math.PI) / 180)) / innerHeight;
    };
    const peutTirer = (y: number, tactile: boolean) => {
      if (!tactile) return false;
      if (mode === "2d") return (el.querySelector("[data-defilement]")?.scrollTop ?? 0) <= 0;
      return y < innerHeight * 0.4;
    };

    const bas = (e: PointerEvent) => {
      if (e.button > 0) return;
      enCours = true;
      geste = "aucun";
      glisseRef.current.bouge = false;
      glisseRef.current.vx = glisseRef.current.vy = 0;
      depart = dernier = { x: e.clientX, y: e.clientY };
    };
    const bouge = (e: PointerEvent) => {
      if (!enCours) return;
      const g = glisseRef.current;
      const dx = e.clientX - depart.x;
      const dy = e.clientY - depart.y;
      if (geste === "aucun" && Math.hypot(dx, dy) > SEUIL_CLIC) {
        g.bouge = true;
        annulerAppui();
        geste =
          mode === "3d" && dy > 0 && dy > Math.abs(dx) * 1.2 && peutTirer(depart.y, e.pointerType !== "mouse")
            ? "tirer"
            : "glisser";
        if (geste === "glisser" && mode === "3d") g.actif = true;
        dernier = { x: e.clientX, y: e.clientY };
      }
      if (geste === "tirer") {
        setTirage(Math.max(0, dy));
      } else if (geste === "glisser" && mode === "3d") {
        const k = parPixel();
        const mx = e.clientX - dernier.x;
        const my = e.clientY - dernier.y;
        g.x -= mx * k;
        g.y += my * k;
        g.vx = -mx * k * 0.6;
        g.vy = my * k * 0.6;
      }
      dernier = { x: e.clientX, y: e.clientY };
    };
    const haut = (e: PointerEvent) => {
      if (!enCours) return;
      enCours = false;
      annulerAppui();
      glisseRef.current.actif = false;
      if (geste === "tirer") {
        if (e.clientY - depart.y >= SEUIL_TIRER) nouveauCiel();
        setTirage(0);
      }
      // g.bouge reste vrai jusqu'au prochain appui : le clic qui suit un glisser est ignoré
    };
    // Version 2D : la page défile, le navigateur interrompt les événements « pointer »
    // pendant un défilement. Le geste « tirer » y est suivi avec les événements tactiles.
    let tactileDepart: { x: number; y: number } | null = null;
    const toucheDebut = (e: TouchEvent) => {
      const t = e.touches[0];
      tactileDepart = e.touches.length === 1 && peutTirer(t.clientY, true) ? { x: t.clientX, y: t.clientY } : null;
    };
    const toucheBouge = (e: TouchEvent) => {
      if (!tactileDepart) return;
      const t = e.touches[0];
      const dy = t.clientY - tactileDepart.y;
      if (dy > 0 && dy > Math.abs(t.clientX - tactileDepart.x)) setTirage(dy);
      else setTirage(0);
    };
    const toucheFin = (e: TouchEvent) => {
      if (!tactileDepart) return;
      const t = e.changedTouches[0];
      if (t && t.clientY - tactileDepart.y >= SEUIL_TIRER) nouveauCiel();
      tactileDepart = null;
      setTirage(0);
    };
    if (mode === "2d") {
      el.addEventListener("touchstart", toucheDebut, { passive: true });
      el.addEventListener("touchmove", toucheBouge, { passive: true });
      el.addEventListener("touchend", toucheFin);
      el.addEventListener("touchcancel", toucheFin);
    }

    el.addEventListener("pointerdown", bas);
    window.addEventListener("pointermove", bouge);
    window.addEventListener("pointerup", haut);
    window.addEventListener("pointercancel", haut);
    return () => {
      el.removeEventListener("touchstart", toucheDebut);
      el.removeEventListener("touchmove", toucheBouge);
      el.removeEventListener("touchend", toucheFin);
      el.removeEventListener("touchcancel", toucheFin);
      el.removeEventListener("pointerdown", bas);
      window.removeEventListener("pointermove", bouge);
      window.removeEventListener("pointerup", haut);
      window.removeEventListener("pointercancel", haut);
    };
  }, [mode, nouveauCiel]);

  const choisir = useCallback(
    (id: string) => {
      if (envol) return;
      setMenu(null);
      setEnvol(id);
      router.prefetch(`/nuage/${id}/`);
      setTimeout(() => router.push(`/nuage/${id}/`), reduit || mode === "2d" ? 250 : 1000);
    },
    [envol, reduit, mode, router]
  );

  const survol = useCallback((id: string) => router.prefetch(`/nuage/${id}/`), [router]);

  const ouvrirMenu = useCallback((id: string, x: number, y: number) => {
    annulerAppui();
    glisseRef.current.bouge = true; // le relâchement ne doit pas ouvrir le nuage
    setMenu({ id, x, y });
  }, []);

  // Appui long sur mobile : ouvre le menu si le doigt reste immobile
  const appui = useCallback(
    (id: string, x: number, y: number) => {
      annulerAppui();
      appuiRef.current = setTimeout(() => {
        if (glisseRef.current.bouge) return;
        navigator.vibrate?.(12);
        ouvrirMenu(id, x, y);
      }, DUREE_APPUI);
    },
    [ouvrirMenu]
  );

  const dateTexte = maintenant
    ? `${JOURS[maintenant.getDay()]} ${maintenant.getDate()} ${MOIS[maintenant.getMonth()]}`
    : " ";
  const reste = maintenant ? msAvantMinuit(maintenant) : 0;
  const resteTexte = `${Math.floor(reste / 3_600_000)} h ${String(Math.floor((reste % 3_600_000) / 60_000)).padStart(2, "0")}`;
  const serieJours = serie(jours);
  const aLire = elements.filter((e) => !e.statut.lu).length;
  const nuageMenu = menu ? nuages.find((n) => n.id === menu.id) : undefined;
  const pret3d = elements.length > 0;

  return (
    <main className="fixed inset-0 overflow-hidden">
      <div ref={zone} className="absolute inset-0" style={{ touchAction: mode === "3d" ? "none" : "pan-y" }}>
        {pret3d && mode === "3d" && (
          <Scene3D
            elements={elements}
            graine={graine}
            ciel={ciel}
            reduit={reduit}
            envol={envol}
            glisseRef={glisseRef}
            onChoisir={choisir}
            onSurvol={survol}
            onMenu={ouvrirMenu}
            onAppui={appui}
            onLent={() => setTropLent(true)}
          />
        )}
        {pret3d && mode === "2d" && (
          <Ciel2D
            elements={elements}
            graine={graine}
            glisseRef={glisseRef}
            onChoisir={choisir}
            onMenu={ouvrirMenu}
            onAppui={appui}
          />
        )}
      </div>

      {/* Indicateur « tirer pour actualiser » */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center"
        style={{ transform: `translateY(${Math.min(tirage, 140) * 0.6 - 60}px)`, opacity: Math.min(1, tirage / 50) }}
        aria-hidden
      >
        <div className="carte mt-4 flex items-center gap-2 rounded-full px-4 py-2 text-sm text-[var(--encre)]">
          <span style={{ display: "inline-block", transform: `rotate(${tirage * 2}deg)` }}>☁︎</span>
          {tirage >= SEUIL_TIRER ? "Relâche pour un nouveau ciel" : "Tire pour un nouveau ciel"}
        </div>
      </div>

      <header
        className={`pointer-events-none absolute inset-x-0 top-0 px-5 pt-[max(1.1rem,env(safe-area-inset-top))] transition-opacity duration-500 sm:px-8 sm:pt-7 ${envol ? "opacity-0" : ""}`}
      >
        <h1>
          <Logo mot anime className="h-[52px] w-auto sm:h-[60px]" />
        </h1>
        {/* Le bouton est à la hauteur de la date, sous la barre d'état du téléphone, et passe devant les nuages (z 20 à 30) */}
        <div className="mt-0.5 flex items-center justify-between gap-3">
          <p className="text-[13px] text-[var(--encre)]">
            {dateTexte}
            {pret && (
              <span className="font-semibold" style={{ color: ciel.nuit ? "var(--or)" : "var(--encre)" }}>
                {" · "}
                {serieJours > 0
                  ? `${serieJours} ${ciel.nuit ? "nuit" : "jour"}${serieJours > 1 ? "s" : ""} d'affilée`
                  : `${aLire} nuage${aLire > 1 ? "s" : ""} t'attend${aLire > 1 ? "ent" : ""}`}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={partagerApp}
            className={`bouton-rond relative z-[35] -my-2 shrink-0 ${envol ? "" : "pointer-events-auto"}`}
            title="Partager Nuages"
            aria-label="Partager l'application Nuages"
          >
            <IconePartager />
          </button>
        </div>
      </header>

      <div
        className={`pointer-events-none absolute inset-x-0 mx-auto flex max-w-md items-center justify-between gap-3 px-4 transition-opacity duration-500 sm:max-w-xl ${envol ? "opacity-0" : ""}`}
        style={{ bottom: "calc(var(--barre-bas) + 0.9rem)" }}
      >
        <div className="flex items-center gap-2">
          <button type="button" onClick={nouveauCiel} className="bouton bouton-principal pointer-events-auto shadow-lg">
            <IconeActualiser /> Nouveau ciel
          </button>
          {precedents.length > 0 && (
            <button
              type="button"
              onClick={cielPrecedent}
              className="bouton-rond pointer-events-auto"
              title="Ciel précédent"
              aria-label="Revenir au ciel précédent"
            >
              <IconeActualiser className="-scale-x-100" />
            </button>
          )}
        </div>
        {pret && (
          <p className="text-right text-[12px] text-[var(--encre)]">Prochain nuage dans {resteTexte}</p>
        )}
      </div>

      {menu && nuageMenu && (
        <MenuNuage
          nuage={nuageMenu}
          x={menu.x}
          y={menu.y}
          onOuvrir={() => choisir(menu.id)}
          onFermer={() => setMenu(null)}
        />
      )}

      {/* Brume qui recouvre l'écran pendant l'envol vers un nuage */}
      <AnimatePresence>
        {envol && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-50"
            style={{ background: "var(--brume)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduit || mode === "2d" ? 0.25 : 0.7,
              delay: reduit || mode === "2d" ? 0 : 0.35,
              ease: "easeIn",
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
