"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { IconeCategories, IconeCiel, IconeNotes, IconeProgression, IconeReglages } from "./Icones";

type Rubrique = {
  href: string;
  label: string;
  court?: string;
  Icone: (p: { className?: string }) => React.ReactElement;
  inclut: string[]; // pages rangées sous cette rubrique (onglets)
};

// Menu à 5 entrées (guide de design). Les autres pages sont des onglets :
// Catégories → Tout le ciel, Frise, Favoris ; Progrès → Historique.
export const RUBRIQUES: Rubrique[] = [
  { href: "/", label: "Ciel", Icone: IconeCiel, inclut: [] },
  {
    href: "/categories/",
    label: "Catégories",
    Icone: IconeCategories,
    inclut: ["/categories", "/ciel-entier", "/frise", "/favoris"],
  },
  { href: "/notes/", label: "Notes", Icone: IconeNotes, inclut: ["/notes"] },
  { href: "/progression/", label: "Progrès", Icone: IconeProgression, inclut: ["/progression", "/historique"] },
  { href: "/reglages/", label: "Réglages", Icone: IconeReglages, inclut: ["/reglages"] },
];

function estActif(r: Rubrique, chemin: string) {
  if (r.href === "/") return chemin === "/";
  return r.inclut.some((p) => chemin.startsWith(p));
}

// Barre en verre dépoli : en bas sur téléphone, en haut au centre sur PC
export default function Navigation() {
  const chemin = usePathname() ?? "/";
  // Pas de menu sur la page de lecture d'un nuage (elle a sa propre barre)
  if (chemin.startsWith("/nuage/")) return null;

  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-3 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-40 md:inset-x-auto md:top-4 md:bottom-auto md:left-1/2 md:-translate-x-1/2"
    >
      <ul
        className="flex items-stretch justify-around gap-1 p-1.5 md:justify-center"
        style={{
          background: "var(--menu-fond)",
          border: "1px solid var(--carte-bord)",
          borderRadius: "var(--rayon-carte)",
          boxShadow: "var(--ombre)",
          backdropFilter: "blur(18px) saturate(1.3)",
          WebkitBackdropFilter: "blur(18px) saturate(1.3)",
        }}
      >
        {/* Symbole du logo (PC seulement) : retour au ciel */}
        <li className="hidden md:flex">
          <Link href="/" aria-label="Nuages, retour au ciel" className="flex min-h-[44px] items-center px-2">
            <Logo className="h-8 w-8" />
          </Link>
        </li>
        {RUBRIQUES.map((r) => {
          const actif = estActif(r, chemin);
          return (
            <li key={r.href} className="flex-1 md:flex-none">
              <Link
                href={r.href}
                aria-current={actif ? "page" : undefined}
                className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[16px] px-2 text-[11px] transition md:min-h-[44px] md:flex-row md:gap-2 md:px-4 md:text-[14px]"
                style={{
                  color: actif ? "var(--menu-actif)" : "var(--encre-douce)",
                  fontWeight: actif ? 600 : 400,
                  background: actif ? "var(--carte)" : "transparent",
                }}
              >
                <r.Icone className="h-[21px] w-[21px]" />
                <span>{r.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
