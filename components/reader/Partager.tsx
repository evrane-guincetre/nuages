"use client";

import { useState } from "react";

// Partage natif sur téléphone, sinon copie du lien
export default function Partager({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);
  const partager = async () => {
    const url = window.location.href.split("?")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: `${titre} · Nuages`, url });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    setCopie(true);
    setTimeout(() => setCopie(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={partager}
      className="verre rounded-full px-4 py-2 text-sm font-medium text-[var(--encre)] transition hover:brightness-105"
    >
      {copie ? "Lien copié ✓" : "Partager"}
    </button>
  );
}
