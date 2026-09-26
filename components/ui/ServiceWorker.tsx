"use client";

import { useEffect } from "react";

// Installe le service worker (mode hors ligne) une fois la page chargée
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const f = () => navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    if (document.readyState === "complete") f();
    else window.addEventListener("load", f, { once: true });
  }, []);
  return null;
}
