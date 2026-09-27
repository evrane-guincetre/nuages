// Transforme theme.ts en variables CSS (injectées dans <head> par app/layout.tsx).
import { FONDU, RAYONS, TAILLES, TEINTES, THEMES, type CleTheme } from "./theme";

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

function bloc(valeurs: Record<string, string>, prefixe = ""): string {
  return Object.entries(valeurs)
    .map(([k, v]) => `--${prefixe}${kebab(k)}:${v};`)
    .join("");
}

// Les couleurs déclarées avec @property peuvent être animées : le passage
// jour ↔ nuit se fait en fondu au lieu d'un changement brutal.
const COULEURS = (Object.keys(THEMES.jour) as CleTheme[]).filter((k) => k !== "ombre" && k !== "etoiles");

export function cssTheme(): string {
  const proprietes = [
    ...COULEURS.map((k) => `--${kebab(k)}`),
    ...Object.keys(TEINTES.jour).map((t) => `--type-${t}`),
    "--ciel-haut",
    "--ciel-milieu",
    "--ciel-bas",
  ]
    .map((p) => `@property ${p}{syntax:"<color>";inherits:true;initial-value:transparent;}`)
    .join("");

  const transition = [
    ...COULEURS.map((k) => `--${kebab(k)}`),
    ...Object.keys(TEINTES.jour).map((t) => `--type-${t}`),
  ]
    .map((p) => `${p} ${FONDU} ease`)
    .join(",");

  return (
    proprietes +
    `:root{${bloc(THEMES.jour)}${bloc(TEINTES.jour, "type-")}${bloc(RAYONS, "rayon-")}` +
    `--taille-lecture:${TAILLES.lecture};--taille-lecture-pc:${TAILLES.lecturePc};` +
    `--interligne-lecture:${TAILLES.interligneLecture};--graisse-lecture:${TAILLES.graisseLecture};` +
    `transition:${transition},--ciel-haut 2.5s ease,--ciel-milieu 2.5s ease,--ciel-bas 2.5s ease;}` +
    `.nuit{${bloc(THEMES.nuit)}${bloc(TEINTES.nuit, "type-")}}`
  );
}
