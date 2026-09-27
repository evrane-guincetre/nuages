import { z } from "zod";

export const TYPES = [
  "philosophe",
  "concept",
  "question",
  "livre",
  "courant",
  "experience",
  "citation",
  "culture",
] as const;

export const EPOQUES = [
  "Antiquité",
  "Moyen Âge",
  "Renaissance",
  "XVIIe siècle",
  "Lumières",
  "XIXe siècle",
  "XXe siècle",
  "Contemporain",
] as const;

// Grands thèmes (menu Catégories)
export const THEMES = [
  "éthique",
  "politique",
  "métaphysique",
  "connaissance",
  "esthétique",
  "logique",
  "langage",
  "esprit",
  "religion",
  "sciences",
  "société",
  "histoire",
  "sagesse",
  "automobile",
] as const;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date au format AAAA-MM-JJ");

export const imageSchema = z.object({
  // Chemin sans suffixe : le site ajoute -480.webp, -960.webp, -1600.webp
  src: z.string().startsWith("/images/"),
  alt: z.string().min(5),
  credit: z.string().min(2),
  licence: z.string().min(2),
  licence_url: z.string().url().optional(),
  url_source: z.string().url(),
  largeur: z.number().int().positive(),
  hauteur: z.number().int().positive(),
  legende: z.string().optional(),
});

export const citationSchema = z.object({
  texte: z.string().min(3).max(300),
  auteur: z.string().min(2),
  reference: z.string().optional(),
});

export const sectionSchema = z.object({
  intertitre: z.string().min(2),
  texte: z.string().min(20),
  // Encadré « Le saviez-vous ? » : seulement une information confirmée par les sources
  saviez_vous: z.string().min(20).max(260).optional(),
  image: imageSchema.optional(),
  citation: citationSchema.optional(),
});

export const sourceSchema = z.object({
  titre: z.string().min(2),
  url: z.string().url(),
  site: z.string().min(2),
  consulte_le: date,
  sert_a: z.string().min(3),
});

export const nuageSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug en minuscules avec tirets"),
  ordre: z.number().int().positive(),
  type: z.enum(TYPES),
  titre: z.string().min(2),
  accroche: z.string().min(10).max(200),
  image: imageSchema,
  minute: z.string().min(200),
  approfondissement: z.array(sectionSchema).min(2),
  video: z
    .object({
      youtube_id: z.string().regex(/^[\w-]{11}$/),
      titre: z.string(),
      chaine: z.string(),
      duree: z.string(),
      url: z.string().url(),
      verifie_le: date,
    })
    .optional(),
  quiz: z
    .array(
      z.object({
        question: z.string().min(5),
        choix: z.array(z.string().min(1)).min(2).max(4),
        reponse: z.number().int().nonnegative(),
        explication: z.string().min(5),
      })
    )
    .min(2)
    .max(3),
  glossaire: z.array(z.object({ mot: z.string(), definition: z.string().min(10) })),
  epoque: z.enum(EPOQUES),
  // Pour la frise : années de début et de fin (négatives avant J.-C.)
  dates: z.object({ debut: z.number().int(), fin: z.number().int().optional() }).optional(),
  region: z.string().min(2),
  themes: z.array(z.enum(THEMES)).min(1),
  tags: z.array(z.string()).min(1),
  lies: z.array(z.string()),
  sources: z.array(sourceSchema).min(2),
  verifie_le: date,
});

export type Nuage = z.infer<typeof nuageSchema>;
export type NuageImage = z.infer<typeof imageSchema>;
export type NuageType = (typeof TYPES)[number];
export type Theme = (typeof THEMES)[number];
export type Epoque = (typeof EPOQUES)[number];

// Version légère envoyée au navigateur pour le ciel et l'archive
export type NuageResume = Pick<
  Nuage,
  "id" | "ordre" | "type" | "titre" | "accroche" | "epoque" | "tags" | "region" | "dates" | "themes"
> & { vignette: string; alt: string };
