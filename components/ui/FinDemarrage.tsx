"use client";

import { useEffect } from "react";

// Fait disparaître l'écran de démarrage dès que la page est prête
export default function FinDemarrage() {
  useEffect(() => {
    const el = document.getElementById("demarrage");
    if (!el || document.documentElement.classList.contains("deja-demarre")) return;
    const t = setTimeout(() => {
      el.classList.add("fini");
      try {
        sessionStorage.setItem("nuages-demarre", "1");
      } catch {
        // stockage indisponible : l'écran s'affichera au prochain chargement
      }
    }, 450);
    return () => clearTimeout(t);
  }, []);
  return null;
}
