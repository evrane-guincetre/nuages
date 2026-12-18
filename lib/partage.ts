"use client";

import { annoncer } from "@/components/ui/Annonce";

// Partage natif sur téléphone, sinon copie du lien dans le presse-papiers
async function partager(titre: string, chemin: string, texte?: string) {
  const url = new URL(chemin, window.location.origin).toString();
  if (navigator.share) {
    try {
      await navigator.share({ title: titre, text: texte, url });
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

export const partagerLien = (titre: string, chemin: string) => partager(`${titre} · Nuages`, chemin);

// Partage le site lui-même : en mode application, il n'y a pas de barre d'adresse pour copier le lien
export const partagerApp = () => partager("Nuages", "/", "Chaque jour, un nuage de culture générale à lire en une minute.");
