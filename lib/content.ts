import fs from "node:fs";
import path from "node:path";
import { epoqueDe, nuageSchema, reperesSchema, type Nuage, type NuageResume, type Repere } from "@/content/schema";

const DIR = path.join(process.cwd(), "content", "nuages");

let cache: Nuage[] | null = null;

// Lu au moment du build : un JSON invalide fait échouer la construction du site
export function getNuages(): Nuage[] {
  if (cache) return cache;
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json"));
  const nuages = files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
    const parsed = nuageSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Nuage invalide (${file}) :\n${parsed.error.message}`);
    }
    if (`${parsed.data.id}.json` !== file) {
      throw new Error(`Le fichier ${file} doit s'appeler ${parsed.data.id}.json`);
    }
    const n = parsed.data;
    // Époque : celle écrite dans le fichier, sinon calculée depuis date_debut, sinon « Intemporel »
    const epoque = n.epoque ?? (n.date_debut !== undefined ? epoqueDe(n.date_debut) : "Intemporel");
    return { ...n, epoque } as Nuage;
  });
  cache = nuages.sort((a, b) => a.ordre - b.ordre);
  return cache;
}

export function getNuage(id: string): Nuage | undefined {
  return getNuages().find((n) => n.id === id);
}

export function toResume(n: Nuage): NuageResume {
  return {
    id: n.id,
    ordre: n.ordre,
    type: n.type,
    titre: n.titre,
    accroche: n.accroche,
    epoque: n.epoque,
    tags: n.tags,
    region: n.region,
    date_debut: n.date_debut,
    date_fin: n.date_fin,
    date_affichee: n.date_affichee,
    afficher_date: n.afficher_date,
    themes: n.themes,
    vignette: `${n.image.src}-480.webp`,
    alt: n.image.alt,
  };
}

// Repères historiques de la frise, du plus ancien au plus récent
export function getReperes(): Repere[] {
  const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "reperes.json"), "utf8"));
  return reperesSchema.parse(raw).sort((a, b) => a.annee - b.annee);
}

export function getResumes(): NuageResume[] {
  return getNuages().map(toResume);
}
