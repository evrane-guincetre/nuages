// Génère tous les fichiers du logo à partir de theme/logo.ts :
//   public/logo/*.svg          symbole et logo complet, versions nuit et jour
//   public/favicon.svg          favicon vectoriel
//   public/icons/*.png          icônes PWA, iPhone, favicons PNG, écrans de démarrage iPhone
// Usage : npm run logo
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { COULEURS_LOGO, ECRANS_IPHONE, FOND_NUIT, iconeSvg, logoCompletSvg, symboleSvg } from "../theme/logo";

const racine = process.cwd();
const dossierLogo = path.join(racine, "public", "logo");
const dossierIcones = path.join(racine, "public", "icons");
fs.mkdirSync(dossierLogo, { recursive: true });
fs.mkdirSync(dossierIcones, { recursive: true });

const ecrire = (fichier: string, contenu: string) => fs.writeFileSync(fichier, contenu + "\n");
const symbole = (c: { nuage: string; astre: string }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${symboleSvg(c)}</svg>`;


function splashSvg(l: number, h: number): string {
  const largeurLogo = Math.round(l * 0.5);
  const logo = logoCompletSvg(COULEURS_LOGO.nuit).replace(/width="\d+" height="\d+"/, `width="${largeurLogo}"`);
  const vb = logo.match(/viewBox="0 0 (\d+) (\d+)"/)!;
  const hauteurLogo = Math.round((largeurLogo * Number(vb[2])) / Number(vb[1]));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}">` +
    `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FOND_NUIT[0]}"/><stop offset="0.55" stop-color="${FOND_NUIT[1]}"/><stop offset="1" stop-color="${FOND_NUIT[2]}"/></linearGradient></defs>` +
    `<rect width="${l}" height="${h}" fill="url(#f)"/>` +
    `<g transform="translate(${(l - largeurLogo) / 2} ${(h - hauteurLogo) / 2 - h * 0.04})">${logo.replace(/<svg[^>]*>/, `<svg viewBox="0 0 ${vb[1]} ${vb[2]}" width="${largeurLogo}" height="${hauteurLogo}">`)}</g>` +
    `</svg>`
  );
}

async function png(svg: string, fichier: string, taille?: number, opaque = false) {
  let img = sharp(Buffer.from(svg), { density: 300 });
  if (taille) img = img.resize(taille, taille);
  if (opaque) img = img.flatten({ background: FOND_NUIT[0] });
  await img.png({ compressionLevel: 9 }).toFile(fichier);
}

async function main() {
  // SVG pour le site
  ecrire(path.join(dossierLogo, "logo-symbole.svg"), symbole(COULEURS_LOGO.nuit));
  ecrire(path.join(dossierLogo, "logo-symbole-jour.svg"), symbole(COULEURS_LOGO.jour));
  ecrire(path.join(dossierLogo, "logo-complet.svg"), logoCompletSvg(COULEURS_LOGO.nuit));
  ecrire(path.join(dossierLogo, "logo-complet-jour.svg"), logoCompletSvg(COULEURS_LOGO.jour));

  // Favicons : version simplifiée (sans étoile, une seule bulle), symbole plus grand
  const favicon = iconeSvg(64, { arrondi: 14, petit: true, etoiles: false, echelle: 0.86 });
  ecrire(path.join(racine, "public", "favicon.svg"), favicon);
  await png(favicon, path.join(dossierIcones, "favicon-32.png"), 32);
  await png(favicon, path.join(dossierIcones, "favicon-16.png"), 16);

  // Icônes d'application (fond bleu nuit plein)
  const icone = iconeSvg(512, { echelle: 0.74 });
  await png(icone, path.join(dossierIcones, "icon-512.png"), 512);
  await png(icone, path.join(dossierIcones, "icon-192.png"), 192);
  // Android « maskable » : le symbole tient dans les 60 % du centre (zone sûre : 80 %)
  await png(iconeSvg(512, { echelle: 0.6 }), path.join(dossierIcones, "icon-maskable-512.png"), 512);
  // iPhone : 180 × 180, sans transparence (iOS arrondit lui-même les coins)
  await png(icone, path.join(dossierIcones, "apple-touch-icon.png"), 180, true);

  // Écrans de démarrage iPhone
  for (const [l, h] of ECRANS_IPHONE) {
    await png(splashSvg(l, h), path.join(dossierIcones, `demarrage-${l}x${h}.png`), undefined, true);
  }
  console.log("Logo et icônes générés dans public/logo, public/icons et public/favicon.svg");
}

main();
