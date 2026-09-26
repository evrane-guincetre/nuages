"use client";

import { annoncer } from "@/components/ui/Annonce";

// Partage natif sur téléphone, sinon copie du lien dans le presse-papiers
export async function partagerLien(titre: string, chemin: string) {
  const url = new URL(chemin, window.location.origin).toString();
  if (navigator.share) {
    try {
      await navigator.share({ title: `${titre} · Nuages`, url });
    } catch {
      // partage annulé
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    annoncer("Lien copié ✓");
  } catch {
    annoncer(url);
  }
}
