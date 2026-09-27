// Écrit le récapitulatif d'un lot de nuages dans content/sources-lots/lot-XX.md :
// titres créés et, pour chacun, les sources utilisées (avec ce qu'elles ont vérifié).
// Usage : npm run recap-lot -- 01 platon aristote epicure …
import fs from "node:fs";
import path from "node:path";
import { getNuage } from "../lib/content";
import { TYPE_INFO, dateFr } from "../lib/types";

const [numero, ...ids] = process.argv.slice(2);
if (!numero || !ids.length) {
  console.error("Usage : npm run recap-lot -- <numéro> <id> <id> …");
  process.exit(1);
}

const lignes: string[] = [
  `# Lot ${numero} — ${ids.length} nuages`,
  "",
  `Vérifié le ${dateFr(new Date().toISOString().slice(0, 10))}. Chaque source a été ouverte pendant la recherche ; « a servi à » indique ce qu'elle a permis de vérifier.`,
  "",
];

for (const id of ids) {
  const n = getNuage(id);
  if (!n) throw new Error(`Nuage introuvable : ${id}`);
  lignes.push(`## ${n.titre}`, "", `*${TYPE_INFO[n.type].label} · ${n.epoque}* — \`content/nuages/${n.id}.json\``, "");
  lignes.push("**Sources du texte**", "");
  for (const s of n.sources) {
    lignes.push(`- [${s.titre}](${s.url}) — ${s.site}, consulté le ${dateFr(s.consulte_le)}. A servi à : ${s.sert_a}.`);
  }
  const images = [n.image, ...n.approfondissement.flatMap((s) => (s.image ? [s.image] : []))];
  lignes.push("", "**Images**", "");
  for (const i of images) lignes.push(`- [${i.legende ?? i.alt}](${i.url_source}) — ${i.credit}, ${i.licence}`);
  lignes.push("", "**Vidéo**", "");
  lignes.push(n.video ? `- [${n.video.titre}](${n.video.url}) — ${n.video.chaine}, ${n.video.duree}` : "- Aucune (pas de vidéo fiable en français trouvée)");
  lignes.push("");
}

const dossier = path.join(process.cwd(), "content", "sources-lots");
fs.mkdirSync(dossier, { recursive: true });
const fichier = path.join(dossier, `lot-${numero}.md`);
fs.writeFileSync(fichier, lignes.join("\n"));
console.log(`Récapitulatif écrit : ${path.relative(process.cwd(), fichier)}`);
