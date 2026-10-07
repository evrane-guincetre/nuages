// Vérifie tous les nuages de content/nuages/ avant publication.
// Usage : npm run check-content            (tout, y compris les liens en ligne)
//         npm run check-content -- --rapide (sans les vérifications réseau)
//
// Erreurs (bloquantes) : format JSON, longueurs de texte, sources, images, quiz,
// glossaire, nuages liés, doublons, liens et vidéos qui ne répondent pas.
// Avertissements : points à relire à la main (site qui refuse les robots…).

import fs from "node:fs";
import path from "node:path";
import { EPOQUES, epoqueDe, nuageSchema, reperesSchema, type NuageBrut as Nuage, type Repere } from "../content/schema";

const DOSSIER = path.join(process.cwd(), "content", "nuages");
const PUBLIC = path.join(process.cwd(), "public");
const RAPIDE = process.argv.includes("--rapide");
const UA = "Mozilla/5.0 (compatible; NuagesVerif/1.0; +https://nuages-six.vercel.app)";

const erreurs: string[] = [];
const avertissements: string[] = [];
const err = (id: string, m: string) => erreurs.push(`✗ ${id} : ${m}`);
const avert = (id: string, m: string) => avertissements.push(`⚠ ${id} : ${m}`);

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const brut = (t: string) =>
  t
    .replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1")
    .replace(/==/g, "")
    .replace(/[*_#>]/g, "");
const mots = (t: string) => brut(t).split(/\s+/).filter(Boolean).length;
const motsGlossaire = (t: string) =>
  [...t.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)].map((m) => (m[2] ?? m[1]).trim());

function imageOk(id: string, img: Nuage["image"], ou: string) {
  for (const t of [480, 960, 1600]) {
    const f = path.join(PUBLIC, `${img.src}-${t}.webp`);
    if (!fs.existsSync(f)) err(id, `${ou} : fichier manquant ${img.src}-${t}.webp`);
  }
  if (!img.credit.trim() || !img.licence.trim()) err(id, `${ou} : crédit ou licence vide`);
  if (!/wikimedia\.org/.test(img.url_source)) avert(id, `${ou} : image hors Wikimedia Commons (${img.url_source})`);
}

async function lienRepond(url: string): Promise<{ ok: boolean; statut: number | string }> {
  for (const methode of ["HEAD", "GET"] as const) {
    try {
      const r = await fetch(url, { method: methode, redirect: "follow", headers: { "User-Agent": UA, "Accept-Language": "fr,en" }, signal: AbortSignal.timeout(20000) });
      if (r.ok) return { ok: true, statut: r.status };
      if (methode === "GET") return { ok: false, statut: r.status };
    } catch (e) {
      if (methode === "GET") return { ok: false, statut: e instanceof Error ? e.message : "erreur" };
    }
  }
  return { ok: false, statut: "?" };
}

// Années : pas d'année 0, fin après début, texte affiché cohérent avec les années
function datesOk(id: string, debut?: number, fin?: number, affichee?: string) {
  if (debut === 0 || fin === 0) err(id, "l'année 0 n'existe pas (1 av. J.-C. = -1, 1 apr. J.-C. = 1)");
  if (debut !== undefined && fin !== undefined && fin < debut) err(id, "date_fin avant date_debut");
  if (!affichee || debut === undefined) return;
  const annees = [debut, fin].filter((a): a is number => a !== undefined).map(Math.abs);
  for (const m of affichee.matchAll(/\d+/g)) {
    if (!annees.includes(Number(m[0]))) err(id, `date affichée « ${affichee} » : ${m[0]} ne correspond ni au début ni à la fin`);
  }
  if (debut < 0 && !/av\. J\.-C\./.test(affichee)) err(id, `date affichée « ${affichee} » : il manque « av. J.-C. »`);
  if (debut > 0 && /av\. J\.-C\./.test(affichee)) err(id, `date affichée « ${affichee} » : « av. J.-C. » pour une année après J.-C.`);
}

function lireReperes(): Repere[] {
  const fichier = path.join(process.cwd(), "content", "reperes.json");
  if (!fs.existsSync(fichier)) {
    avert("repères", "content/reperes.json absent");
    return [];
  }
  const r = reperesSchema.safeParse(JSON.parse(fs.readFileSync(fichier, "utf8")));
  if (!r.success) {
    err("reperes.json", "format invalide :\n    " + r.error.issues.map((i) => `${i.path.join(".")} → ${i.message}`).join("\n    "));
    return [];
  }
  for (const x of r.data) {
    const id = `repère ${x.date_affichee}`;
    datesOk(id, x.annee, undefined, x.date_affichee);
    if (/wikipedia\.org/.test(x.source.url)) err(id, "source Wikipédia : il faut une source fiable indépendante");
  }
  for (const e of EPOQUES) {
    const n = r.data.filter((x) => epoqueDe(x.annee) === e).length;
    if (n > 5) avert("repères", `${e} : ${n} repères (5 au plus pour rester discret)`);
  }
  return r.data;
}

async function parLots<T>(items: T[], n: number, f: (x: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += n) await Promise.all(items.slice(i, i + n).map(f));
}

async function main() {
  const fichiers = fs.readdirSync(DOSSIER).filter((f) => f.endsWith(".json"));
  const nuages: Nuage[] = [];

  for (const f of fichiers) {
    let brutJson: unknown;
    try {
      brutJson = JSON.parse(fs.readFileSync(path.join(DOSSIER, f), "utf8"));
    } catch (e) {
      err(f, `JSON illisible (${(e as Error).message})`);
      continue;
    }
    const r = nuageSchema.safeParse(brutJson);
    if (!r.success) {
      err(f, "format invalide :\n    " + r.error.issues.map((i) => `${i.path.join(".")} → ${i.message}`).join("\n    "));
      continue;
    }
    const n = r.data;
    if (`${n.id}.json` !== f) err(n.id, `le fichier doit s'appeler ${n.id}.json`);
    nuages.push(n);

    // Longueurs
    const m1 = mots(n.minute);
    if (m1 < 150 || m1 > 180) err(n.id, `texte « 1 minute » : ${m1} mots (attendu 150 à 180)`);
    const m2 = n.approfondissement.reduce((t, s) => t + mots(s.texte), 0);
    if (m2 < 400 || m2 > 800) err(n.id, `« Aller plus loin » : ${m2} mots (attendu 400 à 800)`);
    if (!n.approfondissement.some((s) => s.saviez_vous)) avert(n.id, "aucun encadré « Le saviez-vous ? »");

    // Sources
    if (n.sources.length < 2) err(n.id, "moins de 2 sources");
    const urls = n.sources.map((s) => s.url);
    if (new Set(urls).size !== urls.length) err(n.id, "source en double");
    const nonWiki = n.sources.filter((s) => !/wikipedia\.org/.test(s.url));
    if (nonWiki.length < 2) err(n.id, "moins de 2 sources hors Wikipédia (Wikipédia seulement en appui)");

    // Images
    imageOk(n.id, n.image, "image principale");
    n.approfondissement.forEach((s, i) => s.image && imageOk(n.id, s.image, `image de la section ${i + 1}`));

    // Quiz
    n.quiz.forEach((q, i) => {
      if (q.reponse >= q.choix.length) err(n.id, `quiz ${i + 1} : la bonne réponse n'existe pas`);
      if (new Set(q.choix).size !== q.choix.length) err(n.id, `quiz ${i + 1} : choix en double`);
    });

    // Mini-jeu « Complète la suite » : la bonne réponse doit se retrouver dans le texte du nuage
    const texteComplet = norm([n.minute, ...n.approfondissement.flatMap((s) => [s.texte, s.saviez_vous ?? ""])].join(" "));
    n.complete.forEach((c, i) => {
      if (new Set(c.choix.map(norm)).size !== c.choix.length) err(n.id, `complète la suite ${i + 1} : choix en double`);
      const bons = c.choix[c.reponse]?.split("|").map((m) => norm(m.trim())) ?? [];
      for (const b of bons) if (b && !texteComplet.includes(b)) avert(n.id, `complète la suite ${i + 1} : « ${b} » n'apparaît pas tel quel dans le texte`);
    });

    // Glossaire : chaque [[mot]] doit avoir sa définition
    const textes = [n.minute, ...n.approfondissement.flatMap((s) => [s.texte, s.saviez_vous ?? ""])];
    const definis = new Set(n.glossaire.map((g) => norm(g.mot)));
    const utilises = new Set(textes.flatMap(motsGlossaire).map(norm));
    for (const u of utilises) if (!definis.has(u)) err(n.id, `mot du glossaire sans définition : « ${u} »`);
    for (const d of definis) if (!utilises.has(d)) avert(n.id, `définition jamais utilisée dans le texte : « ${d} »`);
    for (const t of textes) if ((t.match(/==/g) ?? []).length % 2) err(n.id, "surlignage == non fermé");

    // Dates pour la frise
    datesOk(n.id, n.date_debut, n.date_fin, n.date_affichee);
    if (n.date_fin !== undefined && n.date_debut === undefined) err(n.id, "date_fin sans date_debut");
    if (n.date_affichee && n.date_debut === undefined) err(n.id, "date_affichee sans date_debut (impossible de placer le nuage)");
    if (n.afficher_date && !n.date_affichee) err(n.id, "afficher_date est vrai mais date_affichee est vide");
    if (n.date_debut !== undefined && !n.date_affichee) avert(n.id, "date_debut sans date_affichee");
    if (n.type === "philosophe" && n.date_debut === undefined) avert(n.id, "philosophe sans date_debut");
    if (n.epoque && n.date_debut !== undefined && n.epoque === epoqueDe(n.date_debut))
      avert(n.id, `« epoque » inutile : ${n.epoque} est déjà calculée depuis date_debut`);
  }

  // Repères historiques de la frise
  const reperes = lireReperes();

  // Doublons et liens entre nuages
  const ids = new Set(nuages.map((n) => n.id));
  const vus = new Map<string, string>();
  const ordres = new Map<number, string>();
  for (const n of nuages) {
    const t = norm(n.titre);
    if (vus.has(t)) err(n.id, `même titre que ${vus.get(t)}`);
    vus.set(t, n.id);
    if (ordres.has(n.ordre)) err(n.id, `même « ordre » (${n.ordre}) que ${ordres.get(n.ordre)}`);
    ordres.set(n.ordre, n.id);
    for (const l of n.lies) {
      if (!ids.has(l)) err(n.id, `nuage lié introuvable : ${l}`);
      if (l === n.id) err(n.id, "se cite lui-même dans les nuages liés");
    }
    if (n.lies.length < 2 || n.lies.length > 4) avert(n.id, `${n.lies.length} nuage(s) lié(s) (attendu 2 à 4)`);
  }
  const tries = [...ordres.keys()].sort((a, b) => a - b);
  tries.forEach((o, i) => o !== i + 1 && i === tries.findIndex((x, j) => x !== j + 1) && avert("ordre", `trou dans la numérotation autour de ${o}`));

  // Vérifications en ligne : sources, pages des images, vidéos
  if (!RAPIDE) {
    const liens: { id: string; url: string; quoi: string }[] = [];
    reperes.forEach((r) => liens.push({ id: `repère ${r.date_affichee}`, url: r.source.url, quoi: "source" }));
    for (const n of nuages) {
      n.sources.forEach((s) => liens.push({ id: n.id, url: s.url, quoi: "source" }));
      if (n.video) liens.push({ id: n.id, url: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${n.video.youtube_id}`, quoi: "vidéo" });
    }
    await parLots(liens, 8, async ({ id, url, quoi }) => {
      const r = await lienRepond(url);
      if (r.ok) return;
      if (r.statut === 403 || r.statut === 429) avert(id, `${quoi} : le site refuse les robots (${r.statut}), à vérifier à la main → ${url}`);
      else err(id, `${quoi} ne répond pas (${r.statut}) → ${url}`);
    });
  }

  console.log(`\n${nuages.length} nuages et ${reperes.length} repères vérifiés${RAPIDE ? " (sans les liens en ligne)" : ""}.`);
  if (avertissements.length) console.log(`\n${avertissements.length} avertissement(s) :\n${avertissements.join("\n")}`);
  if (erreurs.length) {
    console.log(`\n${erreurs.length} erreur(s) :\n${erreurs.join("\n")}\n`);
    process.exit(1);
  }
  console.log("\n✓ Aucune erreur.\n");
}

main();
