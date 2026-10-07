// Mises à jour du site (« Quoi de neuf ? ») : toutes dans content/changelog.json, la plus récente
// en premier. Pour publier une mise à jour, ajouter une entrée en tête du fichier.
import { z } from "zod";
import brut from "@/content/changelog.json";

export const entreeSchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "version au format 1.2.3"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date au format AAAA-MM-JJ"),
  titre: z.string().min(2).max(60),
  changements: z.array(z.string().min(5).max(200)).min(1).max(6),
});

export type MiseAJour = z.infer<typeof entreeSchema>;

// Vérifié au build : un fichier mal rempli fait échouer la construction du site
export const MISES_A_JOUR: MiseAJour[] = z.array(entreeSchema).min(1).parse(brut);

export const VERSION_ACTUELLE = MISES_A_JOUR[0].version;

// Clé du navigateur (localStorage) : dernière version dont la pop-up a été vue
export const CLE_VERSION_VUE = "nuages-version-vue";
