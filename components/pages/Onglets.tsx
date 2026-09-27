"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPES: Record<string, { href: string; label: string }[]> = {
  categories: [
    { href: "/categories/", label: "Catégories" },
    { href: "/ciel-entier/", label: "Tout le ciel" },
    { href: "/frise/", label: "Frise" },
    { href: "/favoris/", label: "Favoris" },
  ],
  progres: [
    { href: "/progression/", label: "Progression" },
    { href: "/historique/", label: "Historique" },
  ],
};

// Onglets en haut des rubriques qui regroupent plusieurs pages
export default function Onglets({ groupe }: { groupe: keyof typeof GROUPES }) {
  const chemin = usePathname() ?? "";
  return (
    <nav aria-label="Sous-rubriques" className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
      {GROUPES[groupe].map((o) => {
        const actif = chemin.startsWith(o.href.replace(/\/$/, ""));
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={actif ? "page" : undefined}
            className={`bouton shrink-0 !px-4 !text-[14px] ${actif ? "bouton-principal" : "bouton-secondaire"}`}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
