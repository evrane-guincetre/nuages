// Télécharge une image de Wikimedia Commons, la convertit en WebP (480, 960, 1600 px)
// et affiche le bloc "image" à coller dans le JSON du nuage, avec auteur et licence.
//
// Usage : npm run image -- <id-du-nuage> <nom-court> "File:Nom du fichier.jpg" "texte alternatif"
// Exemple : npm run image -- socrate buste "File:Socrates Louvre.jpg" "Buste de Socrate"

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const UA = "NuagesApp/1.0 (site pedagogique personnel; evranex@gmail.com)";
const TAILLES = [480, 960, 1600];
const LIBRES = /^(cc0|cc[ -]by|public domain|pd|domaine public|attribution|gfdl|no restrictions)/i;

function nettoyer(html = ""): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const [id, nom, fichierBrut, alt] = process.argv.slice(2);
  if (!id || !nom || !fichierBrut) {
    console.error('Usage : npm run image -- <id> <nom> "File:xxx.jpg" "texte alternatif"');
    process.exit(1);
  }
  const fichier = fichierBrut.startsWith("File:") ? fichierBrut : `File:${fichierBrut}`;
  const api =
    "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo" +
    "&iiprop=url|size|extmetadata&iiurlwidth=1600&titles=" +
    encodeURIComponent(fichier);
  const rep = await fetch(api, { headers: { "User-Agent": UA } });
  const data = await rep.json();
  const page = Object.values(data.query.pages)[0] as {
    missing?: string;
    imageinfo?: {
      url: string;
      thumburl?: string;
      descriptionurl: string;
      width: number;
      height: number;
      extmetadata: Record<string, { value: string }>;
    }[];
  };
  if (page.missing !== undefined || !page.imageinfo) {
    console.error(`Fichier introuvable sur Commons : ${fichier}`);
    process.exit(1);
  }
  const info = page.imageinfo[0];
  const meta = info.extmetadata;
  const licence = nettoyer(meta.LicenseShortName?.value);
  if (!LIBRES.test(licence)) {
    console.error(`Licence non libre ou inconnue : "${licence}". Image refusée.`);
    process.exit(1);
  }
  let auteur = (nettoyer(meta.Artist?.value) || "Auteur inconnu").slice(0, 160);
  // Commons répète parfois le nom ("Unknown artistUnknown artist")
  const moitie = auteur.length / 2;
  if (Number.isInteger(moitie) && auteur.slice(0, moitie) === auteur.slice(moitie)) {
    auteur = auteur.slice(0, moitie);
  }
  // Informations utiles pour relire le crédit à la main
  console.error(`Crédit Commons : ${nettoyer(meta.Credit?.value).slice(0, 200)}`);
  console.error(`Attribution : ${nettoyer(meta.Attribution?.value).slice(0, 200)}`);

  const source = info.thumburl ?? info.url;
  const img = Buffer.from(
    await (await fetch(source, { headers: { "User-Agent": UA } })).arrayBuffer()
  );

  const dossier = path.join(process.cwd(), "public", "images", id);
  fs.mkdirSync(dossier, { recursive: true });
  let dims = { w: 0, h: 0 };
  for (const t of TAILLES) {
    const sortie = await sharp(img)
      .rotate()
      .resize({ width: t, withoutEnlargement: true })
      .webp({ quality: t === 480 ? 72 : 78 })
      .toFile(path.join(dossier, `${nom}-${t}.webp`));
    if (t === 960) dims = { w: sortie.width, h: sortie.height };
  }

  const bloc = {
    src: `/images/${id}/${nom}`,
    alt: alt ?? "",
    credit: auteur,
    licence,
    ...(meta.LicenseUrl?.value ? { licence_url: meta.LicenseUrl.value } : {}),
    url_source: info.descriptionurl,
    largeur: dims.w,
    hauteur: dims.h,
  };
  console.log(JSON.stringify(bloc, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
