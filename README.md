# Nuages

Une application web de culture générale et de philosophie. Chaque jour, un ciel en 3D propose un « nuage du jour » et plusieurs suggestions. Chaque nuage s'ouvre sur une page de lecture : lecture d'une minute, approfondissement, vidéo, mini-quiz, notes personnelles, nuages liés et sources.

Le site est entièrement statique : pas de serveur, pas de base de données, pas d'API d'IA. Tout le contenu est écrit à l'avance dans `content/nuages/`. Toutes les données personnelles (historique, notes, favoris, réglages) restent sur l'appareil.

## Fonctions

**Accueil (le ciel)**
- Le nuage du jour au centre et des suggestions autour (4 à 10 nuages au total, réglable).
- Glisser le ciel pour explorer. Un clic (ou un toucher) ouvre un nuage : la caméra le traverse puis la page de lecture apparaît.
- Clic droit (PC) ou appui long (téléphone) sur un nuage : ouvrir, ajouter aux favoris, marquer comme lu, partager le lien, ne plus proposer ce sujet.
- « Nouveau ciel » : les suggestions s'éloignent et d'autres arrivent. Le nuage du jour reste. « Ciel précédent » revient au ciel d'avant. Sur téléphone, on peut aussi tirer le ciel vers le bas depuis le haut de l'écran.
- Les nuages déjà lus sont dorés (✓). Les nuages à réviser sont mauves (↻) et indiquent quand on les a vus pour la dernière fois.
- « Nouveau nuage du jour dans X h » en bas de l'écran.
- Version 2D automatique si l'appareil n'a pas WebGL ou s'il est trop lent.

**Page de lecture**
- Bouton « ⋯ » : favoris, partager, taille du texte, écouter le texte (voix du navigateur, en français), aller aux sources.
- « Lu le … » si le nuage a déjà été lu.
- Zone « Ce que j'ai retenu » : notes enregistrées automatiquement pendant la frappe.
- Une lecture est comptée après 20 secondes sur la page, à la fin de la minute de lecture ou à la fin du quiz (une fois par visite).

**Menu principal** (barre en haut sur PC, onglets en bas sur téléphone)
- Ciel, Le ciel entier (recherche et filtres), Catégories (types, époques, thèmes, avec progression), Frise, Favoris, Progression (série de jours, nuages lus, quiz réussis, époques explorées, calendrier), Mon historique, Mes notes (recherche, export et import en Markdown), Réglages.

**Réglages**
- Ciel selon l'heure ou fixé (aube, jour, coucher de soleil, nuit).
- Ciel 3D, 2D ou automatique. Animations réduites.
- Taille du texte, nombre de nuages sur l'accueil, types de sujets proposés, révisions activées ou non.
- Sujets masqués (à rétablir), nombre de nuages jamais lus.
- Sauvegarde complète à exporter et restaurer (pour changer de téléphone). Réinitialisation de la progression.

**Hors ligne** : l'application s'installe sur l'écran d'accueil (PWA) et fonctionne sans réseau, sauf les vidéos. Toutes les pages et les vignettes sont mises en cache à la première visite ; les grandes images sont gardées dès qu'on les a vues.

## Comment les nuages changent chaque jour

- **Nuage du jour** : il change à minuit, heure de Paris. Il suit l'ordre du champ `ordre` des fichiers JSON : le jour n°0 (1er octobre 2026) montre le nuage n°1, le jour suivant le n°2, etc. Quand la liste est finie, elle recommence au début. Ajouter des nuages à la fin de la liste allonge le cycle sans changer les jours déjà passés.
- **Suggestions** : tirées chaque jour avec une graine qui dépend de la date. Le tirage met en priorité les nuages jamais lus, varie les types et les époques, limite la culture générale à 20 % et ajoute au plus 1 ou 2 nuages à réviser.
- **Révisions** : après une lecture, un nuage revient après 3 jours, puis 1 semaine, 1 mois et 3 mois (à chaque relecture faite à l'échéance). Un quiz raté (moins des deux tiers de bonnes réponses) fait recommencer à 3 jours.
- Revenir sur l'accueil après une lecture retrouve le même ciel (il est mémorisé pour la session).

## Lancer le site en local

Prérequis : [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
npm install      # une seule fois
npm run dev      # puis ouvrir http://localhost:3000
```

Pour voir le site sur ton téléphone pendant le développement, lance `npm run dev -- -H 0.0.0.0`, puis ouvre `http://<adresse-IP-du-PC>:3000` sur le téléphone (même réseau Wi-Fi).

Astuce : ajoute `?heure=21` à l'adresse pour voir le ciel à 21 h. `?heure=` sans valeur revient à l'heure réelle.

Le mode hors ligne ne s'active que sur la version construite (`npm run build`), pas avec `npm run dev`.

## Construire la version publiable

```bash
npm run build    # génère public/sw.js (mode hors ligne) puis crée le dossier out/
```

## Organisation

```
app/                  pages : accueil, /nuage/<id>/, /ciel-entier/, /categories/, /frise/,
                      /favoris/, /progression/, /historique/, /notes/, /reglages/
components/sky/       ciel 3D (moteur de nuages, zones de clic, caméra) et version 2D
components/reader/    blocs de la page de lecture (minute, quiz, notes, menu ⋯…)
components/pages/     contenu des rubriques du menu
components/ui/        menu principal, confettis, messages, fond
content/nuages/       un fichier JSON par nuage
content/schema.ts     format exact d'un nuage (vérifié au build)
lib/                  jour (heure de Paris), tirage du ciel, mémoire locale, ciel selon l'heure
public/images/<id>/   images WebP en 480, 960 et 1600 px
scripts/image.ts      téléchargement d'une image libre depuis Wikimedia Commons
scripts/sw.ts         génération du service worker (hors ligne)
scripts/icones.ts     génération des icônes de l'application
```

## Ajouter une image depuis Wikimedia Commons

```bash
npm run image -- <id-du-nuage> <nom-court> "File:Nom du fichier.jpg" "texte alternatif"
```

Le script vérifie que la licence est libre, crée les trois tailles WebP et affiche le bloc `image` (auteur, licence, lien) à coller dans le JSON.

## Mise en ligne

Le site est hébergé sur Vercel. Un guide pas à pas complet (GitHub + déploiement automatique) sera ajouté à la fin du projet.
