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
  "montage",
  "colorimétrie",
  "caméras",
  "informatique",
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
  // Mini-jeu « Complète la suite » (après le quiz) : 2 ou 3 phrases tirées du texte, avec un
  // ou plusieurs trous `___`. Chaque choix remplit tous les trous ; s'il y en a plusieurs,
  // les mots d'un même choix sont séparés par « | ». `reponse` = numéro du bon choix (dès 0) ;
  // l'ordre des boutons est mélangé à chaque partie.
  complete: z
    .array(
      z
        .object({
          phrase: z.string().min(10).max(220).includes("___", { message: "la phrase doit contenir au moins un trou ___" }),
          choix: z.array(z.string().min(1).max(60)).min(3).max(4),
          reponse: z.number().int().nonnegative(),
          explication: z.string().min(10).max(320),
        })
        .refine((c) => c.reponse < c.choix.length, { message: "la bonne réponse n'existe pas", path: ["reponse"] })
        .refine((c) => c.choix.every((x) => x.split("|").length === c.phrase.split("___").length - 1), {
          message: "chaque choix doit remplir tous les trous (mots séparés par « | »)",
          path: ["choix"],
        })
    )
    .min(2)
    .max(3),
  glossaire: z.array(z.object({ mot: z.string(), definition: z.string().min(10) })),
  // Frise : années de début et de fin (négatives avant J.-C., pas d'année 0).
  // Sans date_debut ni epoque, le nuage est rangé dans les « Intemporels ».
  date_debut: z.number().int().optional(),
  date_fin: z.number().int().optional(),
  date_affichee: z.string().min(1).optional(), // ex. « v. 470 – 399 av. J.-C. », « 1843 », « XVIIIe siècle »
  afficher_date: z.boolean(),
  // Calculée à partir de date_debut ; à écrire seulement pour corriger un cas
  // particulier ou pour placer un nuage sans date à l'époque de son origine
  epoque: z.enum(EPOQUES).optional(),
  region: z.string().min(2), // ex. « Grèce », « Chine », « France »
  themes: z.array(z.enum(THEMES)).min(1),
  tags: z.array(z.string()).min(1),
  lies: z.array(z.string()),
  sources: z.array(sourceSchema).min(2),
  verifie_le: date,
});

export type NuageType = (typeof TYPES)[number];
export type Theme = (typeof THEMES)[number];
export type Epoque = (typeof EPOQUES)[number];
export type EpoqueNuage = Epoque | "Intemporel";

// Limites des époques (première année de chacune, les autres commencent là où la précédente finit)
export const DEBUT_EPOQUE: Record<Epoque, number> = {
  Antiquité: -800,
  "Moyen Âge": 476,
  Renaissance: 1492,
  "XVIIe siècle": 1600,
  Lumières: 1700,
  "XIXe siècle": 1800,
  "XXe siècle": 1900,
  Contemporain: 2000,
};

export function epoqueDe(annee: number): Epoque {
  let e: Epoque = EPOQUES[0];
  for (const x of EPOQUES) if (annee >= DEBUT_EPOQUE[x]) e = x;
  return e;
}

// Tel qu'écrit dans le fichier JSON
export type NuageBrut = z.infer<typeof nuageSchema>;
// Tel qu'utilisé par le site : l'époque est toujours connue (ou « Intemporel »)
export type Nuage = Omit<NuageBrut, "epoque"> & { epoque: EpoqueNuage };
export type NuageImage = z.infer<typeof imageSchema>;

// Version légère envoyée au navigateur pour le ciel et l'archive
export type NuageResume = Pick<
  Nuage,
  | "id"
  | "ordre"
  | "type"
  | "titre"
  | "accroche"
  | "epoque"
  | "tags"
  | "region"
  | "date_debut"
  | "date_fin"
  | "date_affichee"
  | "afficher_date"
  | "themes"
> & { vignette: string; alt: string };

// Repères historiques de la frise (content/reperes.json) : non cliquables,
// chacun vérifié avec une source fiable
export const repereSchema = z.object({
  annee: z.number().int(),
  date_affichee: z.string().min(1), // ex. « 399 av. J.-C. »
  texte: z.string().min(5).max(70), // ex. « Procès de Socrate »
  source: sourceSchema,
});

export const reperesSchema = z.array(repereSchema);
export type Repere = z.infer<typeof repereSchema>;
