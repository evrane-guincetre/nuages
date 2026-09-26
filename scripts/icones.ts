// Génère les icônes de l'application (écran d'accueil du téléphone, onglet du navigateur).
// Usage : npm run icones
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const nuage = (echelle: number) => `
  <g transform="translate(256 270) scale(${echelle}) translate(-256 -270)">
    <path fill="#ffffff" d="M150 330h210a70 70 0 0 0 10-139 95 95 0 0 0-180-24 72 72 0 0 0-40 163z"/>
  </g>`;

const svg = (echelle: number, arrondi: number) => `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f93e0"/>
      <stop offset="0.6" stop-color="#8cc7f2"/>
      <stop offset="1" stop-color="#ffd6bf"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${arrondi}" fill="url(#ciel)"/>
  ${nuage(echelle)}
</svg>`;

async function main() {
  const dossier = path.join(process.cwd(), "public", "icons");
  fs.mkdirSync(dossier, { recursive: true });
  const normale = Buffer.from(svg(1, 112));
  // Icône « maskable » : fond plein et nuage plus petit (le téléphone découpe les bords)
  const masquable = Buffer.from(svg(0.78, 0));
  await sharp(normale).resize(192).png().toFile(path.join(dossier, "icon-192.png"));
  await sharp(normale).resize(512).png().toFile(path.join(dossier, "icon-512.png"));
  await sharp(masquable).resize(512).png().toFile(path.join(dossier, "maskable-512.png"));
  await sharp(masquable).resize(180).png().toFile(path.join(dossier, "apple-touch-icon.png"));
  await sharp(normale).resize(32).png().toFile(path.join(process.cwd(), "app", "icon.png"));
  console.log("Icônes créées dans public/icons/");
}

main();
