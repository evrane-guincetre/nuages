// ─────────────────────────────────────────────────────────────────────────────
// Logo de Nuages : un nuage en bulle de pensée, un croissant de lune qui se lève
// derrière et une petite étoile. Dessiné dans un carré de 64 × 64.
//
// Ce fichier est la source unique du logo : le composant du site
// (components/ui/Logo.tsx) et le script des icônes (scripts/logo.ts) le lisent.
// ─────────────────────────────────────────────────────────────────────────────

import { MOT } from "./logo-mot";
import { CIELS, THEMES } from "./theme";

export { MOT };

// Tracés (carré 64 × 64). Le groupe est recentré par DECALAGE.
export const TRACES = {
  decalage: "translate(1.8 -2.2)",
  nuage:
    "M15 51C9.4 51 6.3 47.2 7.1 42.9 7.8 39 11.4 36.6 15.3 37.1 15.6 30.5 21.4 25.8 27.9 26.9 31.2 20.3 39.1 18 45.3 22 49.9 24.9 51.6 30.5 50 35.4 54 36.2 56.6 40 55.8 44.1 55.2 47.9 51.9 51 47.8 51Z",
  // Croissant : grand disque (44 ; 18 ; r 12,5) moins un disque (51 ; 11 ; r 9,2)
  lune: "M43.62 5.51A12.5 12.5 0 1 0 56.49 18.38A9.2 9.2 0 0 1 43.62 5.51Z",
  etoile: "M21 5.9 22.2 9.3 25.6 10.5 22.2 11.7 21 15.1 19.8 11.7 16.4 10.5 19.8 9.3Z",
  // Bulles de la pensée : deux pour le logo, une plus grosse pour les favicons
  bulles: [
    [12.5, 57.5, 3.4],
    [6, 62, 2.1],
  ],
  bulleSeule: [11.5, 57.5, 4.4],
} as const;

// Couleurs du logo : elles viennent du thème (theme.ts)
export const COULEURS_LOGO = {
  nuit: { nuage: THEMES.nuit.logoNuage, astre: THEMES.nuit.logoAstre, mot: THEMES.nuit.logoMot },
  jour: { nuage: THEMES.jour.logoNuage, astre: THEMES.jour.logoAstre, mot: THEMES.jour.logoMot },
};

// Fond des icônes : le ciel de nuit (C · Nuit étoilée)
export const FOND_NUIT = [CIELS.nuit.haut, CIELS.nuit.milieu, CIELS.nuit.bas];

type Couleurs = { nuage: string; astre: string };

// Contenu SVG du symbole (sans la balise <svg>). « petit » = version favicon :
// sans étoile, une seule bulle, plus lisible à 16 px.
export function symboleSvg(c: Couleurs, petit = false): string {
  const bulles = petit ? [TRACES.bulleSeule] : TRACES.bulles;
  return (
    `<g transform="${TRACES.decalage}">` +
    `<path d="${TRACES.lune}" fill="${c.astre}"/>` +
    (petit ? "" : `<path d="${TRACES.etoile}" fill="${c.astre}"/>`) +
    `<path d="${TRACES.nuage}" fill="${c.nuage}"/>` +
    bulles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.nuage}"/>`).join("") +
    `</g>`
  );
}

// Icône d'application : fond bleu nuit (C · Nuit étoilée) + symbole centré.
// echelle = part du carré occupée par le symbole (0,6 pour l'icône « maskable »).
export function iconeSvg(taille: number, { echelle = 0.72, arrondi = 0, petit = false, etoiles = true } = {}): string {
  const marge = (64 * (1 - echelle)) / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 64 64">` +
    `<defs><linearGradient id="fond" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${FOND_NUIT[0]}"/><stop offset="0.55" stop-color="${FOND_NUIT[1]}"/><stop offset="1" stop-color="${FOND_NUIT[2]}"/>` +
    `</linearGradient></defs>` +
    `<rect width="64" height="64" rx="${arrondi}" fill="url(#fond)"/>` +
    (etoiles
      ? `<circle cx="10" cy="11" r="0.7" fill="#fff" opacity="0.8"/><circle cx="55" cy="53" r="0.6" fill="#F2C572" opacity="0.8"/><circle cx="8" cy="40" r="0.5" fill="#fff" opacity="0.6"/>`
      : "") +
    `<g transform="translate(${marge} ${marge}) scale(${echelle})">${symboleSvg(COULEURS_LOGO.nuit, petit)}</g>` +
    `</svg>`
  );
}

// Logo complet (symbole + mot), sur fond transparent
export function logoCompletSvg(c: Couleurs & { mot: string }): string {
  const hauteurSymbole = 64;
  const echelleMot = 0.52; // le mot fait environ la hauteur du nuage
  const x = 72;
  const y = 40 - MOT.ligneDeBase * echelleMot; // ligne de base du mot alignée sous le nuage
  const largeur = Math.ceil(x + MOT.largeur * echelleMot + 4);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteurSymbole}" width="${largeur * 3}" height="${hauteurSymbole * 3}">` +
    symboleSvg(c) +
    `<path transform="translate(${x} ${y.toFixed(2)}) scale(${echelleMot}) translate(${MOT.decalage[0]} ${MOT.decalage[1]})" d="${MOT.d}" fill="${c.mot}"/>` +
    `</svg>`
  );
}

// Écrans de démarrage iPhone : [largeur, hauteur, largeur CSS, hauteur CSS, densité]
export const ECRANS_IPHONE = [
  [1290, 2796, 430, 932, 3], // 14 Pro Max, 15 Plus, 15 Pro Max
  [1179, 2556, 393, 852, 3], // 14 Pro, 15, 15 Pro
  [1284, 2778, 428, 926, 3], // 12 Pro Max, 13 Pro Max, 14 Plus
  [1170, 2532, 390, 844, 3], // 12, 13, 14
  [1125, 2436, 375, 812, 3], // X, XS, 11 Pro, 12 mini, 13 mini
  [1242, 2688, 414, 896, 3], // XS Max, 11 Pro Max
  [828, 1792, 414, 896, 2], // XR, 11
  [750, 1334, 375, 667, 2], // SE, 8
] as const;
