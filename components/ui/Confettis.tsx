"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Petits confettis en forme de nuages. Déclencher avec lancerConfettis("message").
export function lancerConfettis(message?: string) {
  window.dispatchEvent(new CustomEvent("confettis", { detail: message }));
}

const COULEURS = ["#ffffff", "#ffe19a", "#bfe3ff", "#ffc9de", "#c9f2e6"];

type Salve = { id: number; message?: string; pieces: { x: number; d: number; r: number; c: string; s: number }[] };

export default function Confettis() {
  const [salve, setSalve] = useState<Salve | null>(null);

  useEffect(() => {
    const f = (e: Event) => {
      const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const message = (e as CustomEvent<string | undefined>).detail;
      setSalve({
        id: Date.now(),
        message,
        pieces: reduit
          ? []
          : Array.from({ length: 26 }, () => ({
              x: (Math.random() - 0.5) * 520,
              d: 140 + Math.random() * 260,
              r: (Math.random() - 0.5) * 120,
              c: COULEURS[Math.floor(Math.random() * COULEURS.length)],
              s: 10 + Math.random() * 16,
            })),
      });
      setTimeout(() => setSalve(null), 2600);
    };
    window.addEventListener("confettis", f);
    return () => window.removeEventListener("confettis", f);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center" aria-live="polite">
      <AnimatePresence>
        {salve && (
          <motion.div key={salve.id} className="relative" exit={{ opacity: 0 }}>
            {salve.pieces.map((p, i) => (
              <motion.span
                key={i}
                className="absolute left-0 top-0 block rounded-full"
                style={{
                  width: p.s * 1.6,
                  height: p.s,
                  background: p.c,
                  boxShadow: `${p.s * 0.4}px ${-p.s * 0.3}px 0 ${-p.s * 0.1}px ${p.c}`,
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: p.x, y: [0, -p.d, -p.d + 260], rotate: p.r, opacity: [1, 1, 0], scale: 1 }}
                transition={{ duration: 2.2, ease: "easeOut" }}
              />
            ))}
            {salve.message && (
              <motion.p
                className="verre relative -translate-x-1/2 rounded-full px-5 py-2.5 text-center text-sm font-medium whitespace-nowrap text-[var(--encre)]"
                initial={{ y: 12, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                {salve.message}
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
