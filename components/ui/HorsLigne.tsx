"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNuages } from "@/lib/store";
import { toutTelecharger, useEnLigne } from "@/lib/horsligne";

// Nombre de nuages de la version affichée (écrit au build)
const NUAGES_ICI = Number(process.env.NEXT_PUBLIC_NB_NUAGES ?? 0);

// Bandeau « Hors ligne », message de mise à jour et téléchargement en arrière-plan
export default function HorsLigne() {
  const enLigne = useEnLigne();
  const [maj, setMaj] = useState<{ nouveaux: boolean } | null>(null);
  const textes = useNuages((s) => s.reglages.horsLigne === "textes");

  // Nouvelle version installée par le service worker pendant que la page est ouverte
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const f = (e: MessageEvent) => {
      if (e.data?.type === "mise-a-jour") setMaj({ nouveaux: e.data.nuages > NUAGES_ICI });
    };
    navigator.serviceWorker.addEventListener("message", f);
    return () => navigator.serviceWorker.removeEventListener("message", f);
  }, []);

  // Premier lancement (et à chaque retour de connexion) : on complète le hors ligne
  // en arrière-plan, sauf si l'appareil demande d'économiser les données
  useEffect(() => {
    if (!enLigne || !("serviceWorker" in navigator)) return;
    const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (economie) return;
    let annule = false;
    const t = setTimeout(async () => {
      await navigator.serviceWorker.ready;
      if (!annule) await toutTelecharger(textes);
    }, 6000);
    return () => {
      annule = true;
      clearTimeout(t);
    };
  }, [enLigne, textes]);

  return (
    <>
      <AnimatePresence>
        {!enLigne && (
          <motion.div
            key="hors-ligne"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="zone-hors-ligne"
          >
            <p role="status" className="bandeau-hors-ligne">
              <span aria-hidden>☁︎</span> Hors ligne : tes nuages restent disponibles
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {maj && (
          <motion.div
            key="maj"
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="message-maj"
          >
            <span>{maj.nouveaux ? "Nouveaux nuages disponibles" : "Nuages mis à jour"}</span>
            <button type="button" onClick={() => window.location.reload()} className="font-semibold underline underline-offset-2">
              Afficher
            </button>
            <button type="button" onClick={() => setMaj(null)} aria-label="Fermer" className="opacity-60">
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
