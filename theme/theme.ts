// ─────────────────────────────────────────────────────────────────────────────
// Thème de Nuages : la SEULE source des couleurs, polices, tailles, rayons,
// ombres et transparences. Changer une valeur ici la change partout
// (pages, composants et scène 3D).
//
// D'après « Nuages-guide-design.pdf » :
//   • jour  = version A · Aube
//   • nuit  = version C · Nuit étoilée (sert aussi de mode sombre)
//   • ciel du coucher de soleil = transition A → C
//   • version B · Carnet : surligneur et cahier ligné seulement
// ─────────────────────────────────────────────────────────────────────────────

import type { NuageType } from "@/content/schema";

// Polices (Google Fonts), chargées dans app/layout.tsx
export const POLICES = {
  titre: "Cormorant Garamond", // titres, logo, texte de lecture
  interface: "Outfit", // boutons, menus, petits textes
};

export const TAILLES = {
  lecture: "1.3125rem", // 21 px sur téléphone (Cormorant a de petites lettres)
  lecturePc: "1.4375rem", // 23 px sur PC
  interligneLecture: "1.6",
  graisseLecture: "500",
  titrePage: "2.5rem",
  titreNuage: "2.6rem",
};

export const RAYONS = {
  petit: "12px",
  moyen: "18px",
  carte: "22px", // cartes et barre de menu (PDF : 22 px)
  grand: "28px",
  pilule: "999px",
};

// Couleurs du ciel selon le moment : [haut, milieu, bas]
// + couleur des nuages 3D, de leur opacité et du halo du nuage du jour.
export type Ciel = {
  haut: string;
  milieu: string;
  bas: string;
  nuage3d: string;
  opacite3d: number;
  halo3d: string;
};

export const CIELS: Record<"nuit" | "aube" | "jour" | "couchant", Ciel> = {
  // C · Nuit étoilée
  nuit: { haut: "#0B1230", milieu: "#18224F", bas: "#2B3470", nuage3d: "#8C93C9", opacite3d: 0.32, halo3d: "#F2C572" },
  // A · Aube (plus rosé)
  aube: { haut: "#FBE1D3", milieu: "#F1DDEB", bas: "#D8E7F7", nuage3d: "#FFFFFF", opacite3d: 0.94, halo3d: "#FFC9A8" },
  // A en journée (plus bleu clair)
  jour: { haut: "#CFE4F8", milieu: "#E6E4F4", bas: "#FBE6DA", nuage3d: "#FFFFFF", opacite3d: 0.94, halo3d: "#FFD2B3" },
  // Transition A → C : orangé en bas, violet en haut
  couchant: { haut: "#A596D2", milieu: "#D99AAE", bas: "#F7C49B", nuage3d: "#FFE3D6", opacite3d: 0.8, halo3d: "#F5B97F" },
};

// Heures (heure locale) des étapes du ciel. Entre deux étapes, fondu progressif.
export const HORAIRE: [number, keyof typeof CIELS][] = [
  [0, "nuit"],
  [5, "nuit"],
  [6.5, "aube"],
  [8.5, "jour"],
  [17.5, "jour"],
  [19.3, "couchant"],
  [20.6, "nuit"],
  [24, "nuit"],
];

// Le thème de l'interface passe en « nuit » dans cette plage horaire
export const DEBUT_NUIT = 20.2;
export const FIN_NUIT = 6;

// Couleurs de l'interface. Mêmes clés pour le jour et la nuit.
export const THEMES = {
  jour: {
    encre: "#2B2740", // texte principal
    encreDouce: "#5E5874", // texte secondaire
    accent: "#C4533A", // corail : progression, repères
    accentFonce: "#AE442E", // corail un peu plus sombre pour le petit texte (contraste ≥ 4,5)
    accentTexte: "#FFFFFF",
    or: "#AE442E", // en A, les touches « or » de C deviennent corail (foncé, pour le texte)
    fondLecture: "#FFF9F4",
    brume: "#FFF9F4", // voile traversé en ouvrant un nuage
    carte: "rgba(255, 255, 255, 0.72)",
    carteForte: "rgba(255, 255, 255, 0.9)",
    carteBord: "rgba(255, 255, 255, 0.9)",
    ombre: "0 14px 40px -18px rgba(92, 70, 140, 0.35)",
    menuFond: "rgba(255, 255, 255, 0.72)", // barre du bas (PDF : blanc 72 %)
    menuActif: "#2B2740",
    boutonFond: "#2B2740", // bouton principal : pilule encre
    boutonTexte: "#FFFFFF",
    boutonBord: "#2B2740",
    boutonSecFond: "rgba(255, 255, 255, 0.85)",
    boutonSecBord: "rgba(43, 39, 64, 0.16)",
    champFond: "rgba(255, 255, 255, 0.8)",
    champBord: "rgba(43, 39, 64, 0.14)",
    succes: "#2F7A55",
    succesFond: "#E4F3EA",
    erreur: "#B3412E",
    erreurFond: "#FBE7E1",
    surligneur: "rgba(247, 220, 140, 0.55)", // B · Carnet
    ligneCahier: "rgba(94, 88, 116, 0.14)", // B · Carnet
    saviezFond: "#FBEDE3",
    saviezTitre: "#AE442E",
    titreSection: "#2B2740", // « Aller plus loin », « Ce que j'ai retenu »
    definitionFond: "#2B2740",
    definitionTexte: "#FFFFFF",
    // Nuages (étiquettes HTML posées sur la 3D)
    nuageFond: "rgba(255, 255, 255, 0.94)",
    nuageContour: "rgba(255, 255, 255, 0)",
    nuageOmbre: "rgba(120, 92, 170, 0.22)",
    nuageTexte: "#2B2740",
    nuageJourFond: "#FFFFFF",
    nuageJourTexte: "#2B2740",
    nuageJourHalo: "rgba(255, 190, 160, 0.75)",
    badgeJourFond: "#2B2740",
    badgeJourTexte: "#FFFFFF",
    revoir: "#AE442E",
    revoirFond: "rgba(196, 83, 58, 0.08)",
    revoirForme: "rgba(255, 255, 255, 0.94)", // fond du nuage « à revoir » (A : nuage blanc)
    lu: "#2F7A55",
    // Logo (jour : nuage encre, lune corail)
    logoNuage: "#2B2740",
    logoAstre: "#C4533A",
    logoMot: "#2B2740",
    etoiles: "0",
    // Frise : bandes douces des époques (tons d'aube), de l'Antiquité aux Intemporels
    bande1: "rgba(255, 186, 150, 0.34)",
    bande2: "rgba(240, 168, 190, 0.3)",
    bande3: "rgba(212, 178, 232, 0.34)",
    bande4: "rgba(186, 198, 242, 0.36)",
    bande5: "rgba(250, 212, 136, 0.36)",
    bande6: "rgba(166, 212, 236, 0.36)",
    bande7: "rgba(180, 224, 202, 0.36)",
    bande8: "rgba(246, 196, 166, 0.34)",
    bande9: "rgba(200, 196, 220, 0.3)",
    bandeHalo: "rgba(255, 255, 255, 0)",
  },
  nuit: {
    encre: "#E9E6F7",
    encreDouce: "#C9C5E8",
    accent: "#F2C572", // or
    accentFonce: "#F2C572",
    accentTexte: "#0B1230",
    or: "#F2C572",
    fondLecture: "rgba(14, 21, 56, 0.9)",
    brume: "#18224F",
    carte: "rgba(255, 255, 255, 0.06)",
    carteForte: "rgba(24, 34, 79, 0.92)",
    carteBord: "rgba(255, 255, 255, 0.14)",
    ombre: "0 14px 40px -18px rgba(0, 0, 0, 0.6)",
    menuFond: "rgba(11, 18, 48, 0.78)",
    menuActif: "#F2C572",
    boutonFond: "#F2C572", // bouton principal : fond or, texte bleu nuit
    boutonTexte: "#0B1230",
    boutonBord: "#F2C572",
    boutonSecFond: "rgba(255, 255, 255, 0.04)",
    boutonSecBord: "rgba(255, 255, 255, 0.35)",
    champFond: "rgba(255, 255, 255, 0.06)",
    champBord: "rgba(255, 255, 255, 0.14)",
    succes: "#7FD6A6",
    succesFond: "rgba(127, 214, 166, 0.14)",
    erreur: "#F4A08F",
    erreurFond: "rgba(244, 160, 143, 0.14)",
    surligneur: "rgba(242, 197, 114, 0.32)",
    ligneCahier: "rgba(255, 255, 255, 0.1)",
    saviezFond: "rgba(255, 255, 255, 0.05)",
    saviezTitre: "#F2C572",
    titreSection: "#F2C572",
    definitionFond: "rgba(255, 255, 255, 0.08)",
    definitionTexte: "#E9E6F7",
    nuageFond: "rgba(255, 255, 255, 0.08)",
    nuageContour: "rgba(255, 255, 255, 0.35)",
    nuageOmbre: "rgba(0, 0, 0, 0.25)",
    nuageTexte: "#E9E6F7",
    nuageJourFond: "#F4F0FF",
    nuageJourTexte: "#18224F",
    nuageJourHalo: "rgba(242, 197, 114, 0.7)",
    badgeJourFond: "transparent",
    badgeJourTexte: "#B7852C",
    revoir: "#F2C572",
    revoirFond: "rgba(242, 197, 114, 0.12)",
    revoirForme: "rgba(242, 197, 114, 0.12)", // C : voile doré
    lu: "#C9C5E8",
    // Logo (nuit : nuage clair, lune et mot dorés)
    logoNuage: "#F4F0FF",
    logoAstre: "#F2C572",
    logoMot: "#F2C572",
    etoiles: "1",
    // Frise : bandes nocturnes, avec un halo doré
    bande1: "rgba(242, 197, 114, 0.18)",
    bande2: "rgba(179, 164, 230, 0.18)",
    bande3: "rgba(231, 163, 195, 0.16)",
    bande4: "rgba(141, 182, 234, 0.18)",
    bande5: "rgba(242, 197, 114, 0.22)",
    bande6: "rgba(127, 198, 212, 0.16)",
    bande7: "rgba(143, 203, 175, 0.16)",
    bande8: "rgba(240, 165, 140, 0.16)",
    bande9: "rgba(233, 230, 247, 0.1)",
    bandeHalo: "rgba(242, 197, 114, 0.28)",
  },
} satisfies Record<"jour" | "nuit", Record<string, string>>;

export type CleTheme = keyof typeof THEMES.jour;

// Couleur de chaque type de sujet (pastille, badge, reflet du nuage).
// PDF : Philosophe, Courant, Question, Livre, Récit/expérience. Les 3 autres
// types sont choisis dans la même gamme.
export const TEINTES: Record<"jour" | "nuit", Record<NuageType, string>> = {
  jour: {
    philosophe: "#E08A6E",
    courant: "#8E7CC3",
    question: "#5B8FCF",
    livre: "#D9A441",
    experience: "#6BA58A",
    concept: "#4E9FB0",
    citation: "#C9749C",
    culture: "#B08968",
  },
  nuit: {
    philosophe: "#F0A58C",
    courant: "#B3A4E6",
    question: "#8DB6EA",
    livre: "#F2C572",
    experience: "#8FCBAF",
    concept: "#7FC6D4",
    citation: "#E7A3C3",
    culture: "#D6B592",
  },
};

// Durée du fondu entre le jour et la nuit
export const FONDU = "3.5s";
