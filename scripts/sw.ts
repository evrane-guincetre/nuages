// Génère public/sw.js (le « service worker » qui rend le site utilisable hors ligne)
// et public/hors-ligne.json (liste des nuages et de leurs grandes images, pour
// « Tout télécharger pour le hors ligne » dans les Réglages).
// Lancé automatiquement avant chaque build (npm run build).
import fs from "node:fs";
import path from "node:path";
import { getNuages, getResumes } from "../lib/content";
import { toutesCategories } from "../lib/categories";

const nuages = getNuages();
const pages = [
  "/",
  "/ciel-entier/",
  "/categories/",
  "/frise/",
  "/categories/epoques/",
  "/favoris/",
  "/progression/",
  "/historique/",
  "/notes/",
  "/reglages/",
  ...toutesCategories(getResumes()).map((c) => `/categories/${c.slug}/`),
  ...nuages.map((n) => `/nuage/${n.id}/`),
];
const fichiers = [
  "/manifest.webmanifest",
  "/hors-ligne.json",
  "/textures/cloud.png",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/favicon-32.png",
  ...nuages.map((n) => `${n.image.src}-480.webp`),
];

const version = new Date().toISOString();

// Pour chaque nuage : sa page et ses images en 960 px (la taille de lecture ;
// hors ligne, le service worker s'en sert aussi à la place du 1600 px)
const horsLigne = {
  version,
  nuages: nuages.map((n) => ({
    id: n.id,
    page: `/nuage/${n.id}/`,
    images: [n.image, ...n.approfondissement.flatMap((s) => (s.image ? [s.image] : []))].map((i) => `${i.src}-960.webp`),
  })),
};
fs.writeFileSync(path.join(process.cwd(), "public", "hors-ligne.json"), JSON.stringify(horsLigne));

const modele = fs.readFileSync(path.join(process.cwd(), "scripts", "sw-modele.js"), "utf8");
const sortie = modele
  .replace("__VERSION__", version)
  .replace("__PAGES__", JSON.stringify(pages))
  .replace("__FICHIERS__", JSON.stringify(fichiers))
  .replace("__NUAGES__", String(nuages.length));
fs.writeFileSync(path.join(process.cwd(), "public", "sw.js"), sortie);
console.log(`sw.js : ${pages.length} pages et ${fichiers.length} fichiers mis en cache (version ${version})`);
