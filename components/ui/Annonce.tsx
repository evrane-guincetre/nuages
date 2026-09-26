"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Petit message en bas de l'écran. Déclencher avec annoncer("texte").
export function annoncer(message: string) {
  window.dispatchEvent(new CustomEvent("annonce", { detail: message }));
}

export default function Annonce() {
  const [msg, setMsg] = useState<{ id: number; texte: string } | null>(null);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const f = (e: Event) => {
      clearTimeout(t);
      setMsg({ id: Date.now(), texte: (e as CustomEvent<string>).detail });
      t = setTimeout(() => setMsg(null), 2600);
    };
    window.addEventListener("annonce", f);
    return () => {
      window.removeEventListener("annonce", f);
      clearTimeout(t);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[70] flex justify-center px-4"
      style={{ bottom: "calc(var(--barre-bas) + 5.5rem)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {msg && (
          <motion.p
            key={msg.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="verre rounded-full px-5 py-2.5 text-sm font-medium text-[var(--encre)]"
            style={{ background: "var(--verre-fort)" }}
          >
            {msg.texte}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
