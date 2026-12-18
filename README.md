<div align="center">

# ☁️ Nuages

**Chaque jour, un nuage de culture générale et de philosophie à explorer.**

[![Voir le site](https://img.shields.io/badge/Voir_le_site-nuages--six.vercel.app-f5c865?style=for-the-badge)](https://nuages-six.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=white)

<img src="docs/apercu.png" alt="Accueil de Nuages : un ciel en 3D avec le nuage du jour au centre et des suggestions autour" width="100%">

</div>


Une application web de culture générale et de philosophie, qui s'intéresse aussi à l'automobile, au montage vidéo, à la colorimétrie, à l'informatique et aux caméras. Chaque jour, un ciel en 3D propose un « nuage du jour » et plusieurs suggestions. Chaque nuage s'ouvre sur une page de lecture : lecture d'une minute, approfondissement, vidéo, mini-quiz, notes personnelles, nuages liés et sources.

Le site est entièrement statique : pas de serveur, pas de base de données, pas d'API d'IA. Tout le contenu est écrit à l'avance dans `content/nuages/`. Toutes les données personnelles (historique, notes, favoris, réglages) restent sur l'appareil.

## Contenu

Le site compte **90 nuages**, tous vérifiés avec au moins deux sources.

| Sujet | Nuages | Exemples |
|---|---|---|
| Philosophie et culture générale | 55 | Platon, le bateau de Thésée, les Lumières |
| Automobile | 15 | le moteur à quatre temps, le carrossage, la barre antiroulis |
| Montage vidéo | 5 | l'effet Koulechov, les raccords, le J-cut et le L-cut |
| Colorimétrie | 5 | les scopes, le log et les LUT, le HDR |
| Informatique | 5 | le binaire, la machine de Turing, le Web |
| Caméras | 5 | le triangle d'exposition, la taille du capteur |

Les sources de chaque lot sont rassemblées dans `content/sources-lots/`. Pour écrire un nouveau nuage, suivre `AJOUTER-DU-CONTENU.md`.

## Fonctions

**Accueil (le ciel)**
- Le nuage du jour au centre et des suggestions autour (4 à 10 nuages au total, réglable).
- Glisser le ciel pour explorer. Un clic (ou un toucher) ouvre un nuage : la caméra le traverse puis la page de lecture apparaît.
- Clic droit (PC) ou appui long (téléphone) sur un nuage : ouvrir, ajouter aux favoris, marquer comme lu, partager le lien, ne plus proposer ce sujet.
- « Nouveau ciel » : les suggestions s'éloignent et d'autres arrivent. Le nuage du jour reste. « Ciel précédent » revient au ciel d'avant. Sur téléphone, on peut aussi tirer le ciel vers le bas depuis le haut de l'écran.
- Chaque nuage est une étiquette en forme de nuage (HTML) posée sur un nuage 3D. « Lu » s'affiche à côté du type ; un nuage à réviser porte « À revoir · vu le [date] » (contour corail le jour, pointillés dorés la nuit).
- En haut : date du jour et série de jours d'affilée. En bas : « Nouveau ciel » et « Prochain nuage dans X h ».
- Bouton « Partager » à droite, à la hauteur de la date (aussi dans Réglages) : envoie ou copie le lien du site, pratique quand l'application est installée et que la barre d'adresse n'est pas visible.
- Version 2D automatique si l'appareil n'a pas WebGL ou s'il est trop lent.

**Page de lecture**
- Ordre des sections (guide de design) : barre du haut (retour, favori, « ⋯ »), image avec crédit, badges, titre, barre de 60 s, texte « 1 minute », boutons « Écouter » et « Aller plus loin », sections détaillées (encadrés « Le saviez-vous ? », mots-clés qui ouvrent leur définition sous le paragraphe), vidéo, mini-quiz (une question à la fois), « Ce que j'ai retenu », nuages liés, **sources toujours à la fin**, puis « Lu le … · 1re lecture · prochaine révision dans X jours ».
- Images et schémas : un toucher (ou un clic) les ouvre en plein écran. Un autre toucher zoome à cet endroit ; on peut aussi pincer, utiliser la molette ou les boutons − et +, et déplacer l'image.
- « ⋯ » : partager, taille du texte, écouter le texte (voix du navigateur, en français), aller aux sources.
- Zone « Ce que j'ai retenu » lignée comme un cahier, enregistrée automatiquement pendant la frappe.
- Statut « lu » manuel : la case « J'ai lu ce nuage » (sous le texte « 1 minute », rappelée avant les sources), le menu « ⋯ » de lecture ou le menu d'un nuage du ciel (clic droit / appui long). Le chronomètre de 60 s n'est qu'un repère : à la fin, la barre s'illumine et propose « Marquer comme lu ? » sans rien cocher.
- La mémoire distingue les **ouvertures** (notées toutes seules, pour l'historique) et le statut **lu** (date de la coche). Les révisions espacées partent de la date de la coche ; un nuage à revoir se valide avec « Je l'ai relu ». Les données des versions précédentes sont migrées sans perte (les nuages déjà lus restent lus).

**Menu principal** : 5 entrées (Ciel, Catégories, Notes, Progrès, Réglages), barre en verre en haut sur PC et en bas sur téléphone.
- Catégories a des onglets : Catégories (« Tous les sujets », types, époques, thèmes, avec progression), Tout le ciel (recherche et filtres), Époques, Favoris.
- **Époques** (`/categories/epoques/`) : une seule frise verticale et continue, de l'Antiquité à l'époque contemporaine, puis les « Intemporels » (nuages sans date). Chaque époque a son adresse (`#antiquite`, `#moyen-age`…) : cliquer sur une époque dans Catégories ouvre la frise à sa place. Pastilles des époques (celle visible est mise en valeur), titre d'époque collé en haut, boutons « Début » et « Aujourd'hui », repères de siècles, repères historiques sourcés (`content/reperes.json`), filtres par type, statut (lu, pas lu, à revoir) et région, case « lu » sur chaque nuage. Au retour d'un nuage, la frise revient à la même position. L'ancienne adresse `/frise/` redirige ici.
- Progrès a des onglets : Progression (série, nuages lus, quiz réussis, époques explorées, calendrier) et Historique.
- Notes : recherche, export et import en Markdown.

**Réglages**
- Ciel selon l'heure ou fixé (aube, jour, coucher de soleil, nuit).
- Ciel 3D, 2D ou automatique. Animations réduites.
- Taille du texte, nombre de nuages sur l'accueil, types de sujets proposés, révisions activées ou non.
- Sujets masqués (à rétablir), nombre de nuages jamais lus.
- Sauvegarde complète à exporter et restaurer (pour changer de téléphone). Réinitialisation de la progression.

**Hors ligne** : l'application s'installe sur l'écran d'accueil (PWA) et fonctionne entièrement sans réseau, sauf les vidéos (« Vidéo disponible avec une connexion »).
- À la première visite, le service worker (`public/sw.js`, généré par `scripts/sw.ts` depuis `scripts/sw-modele.js`) garde toutes les pages : textes, quiz, sources, glossaires, frise et repères, plus les vignettes.
- Ensuite, les grandes images (960 px) de tous les nuages se téléchargent en arrière-plan (sauf si l'appareil demande d'économiser les données). Elles sont dans un cache à part (`nuages-images`), gardé d'une version à l'autre. Hors ligne, si une taille d'image manque, une autre taille déjà enregistrée la remplace.
- Réglages > Hors ligne : « Disponible hors ligne : X / Y nuages », place utilisée, « Textes et images » ou « Textes seulement », « Tout télécharger pour le hors ligne » et « Libérer l'espace » (supprime les grandes images, jamais les textes ni les données).
- Sans connexion : petit bandeau « Hors ligne : tes nuages restent disponibles » ; ciel, catégories, frise, historique, notes, favoris, quiz, case « lu » et chronomètre fonctionnent et s'enregistrent sur l'appareil. Le nuage du jour et le compte à rebours sont calculés avec la date de l'appareil.
- Quand une nouvelle version est publiée, elle s'installe en silence au retour de la connexion, puis un message « Nouveaux nuages disponibles » (ou « Nuages mis à jour ») propose d'afficher la nouvelle version. Les données de l'utilisateur ne sont jamais touchées.
- `public/hors-ligne.json` (généré au build) liste les nuages et leurs grandes images.

## Design et thème

Le design suit « Nuages-guide-design.pdf » :
- **jour** (aube et journée) = version A · Aube : ciel pêche → lavande → bleu, nuages blancs, accents corail ;
- **coucher de soleil** = transition entre A et C (lavande, rose, orangé) ;
- **nuit** = version C · Nuit étoilée : bleu nuit, étoiles, lune, touches dorées. Elle sert aussi de mode sombre ;
- de la version B · Carnet : seulement le surlignage des phrases clés et la zone de notes lignée.

**Logo** : un nuage en bulle de pensée, un croissant de lune qui se lève derrière et une petite étoile. Il est dessiné dans `theme/logo.ts` (tracés SVG, couleurs lues dans le thème) ; le mot « Nuages » est un tracé tiré de Cormorant Garamond italique (`theme/logo-mot.ts`). Dans le site, le logo suit le thème jour / nuit et s'anime doucement (coupé si « réduire les animations »). `npm run logo` régénère :
- `public/logo/` : `logo-symbole.svg`, `logo-complet.svg` (nuit) et leurs versions `-jour` ;
- `public/favicon.svg`, `public/icons/favicon-32.png`, `favicon-16.png` (version simplifiée, lisible en 16 px) ;
- `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (symbole dans les 60 % du centre), `apple-touch-icon.png` (180 × 180, sans transparence) ;
- `public/icons/demarrage-*.png` : écrans de démarrage iPhone. Sur Android, l'écran de démarrage est construit à partir du manifest (fond bleu nuit + icône + nom).

Polices : **Cormorant Garamond** (titres et texte de lecture, en 500, 21 px sur téléphone) et **Outfit** (interface).

**Tout le design se règle dans `theme/theme.ts`** : couleurs du ciel pour chaque moment, couleurs de l'interface (jour et nuit), couleurs par type de sujet, polices, tailles, rayons, ombres et transparences. Ce fichier est transformé en variables CSS (`theme/css.ts`) que lisent toutes les pages et la scène 3D. Changer une couleur = une seule ligne à modifier. Le passage du jour à la nuit se fait en fondu de 3,5 secondes.

Dans le texte d'un nuage : `[[mot]]` crée un mot-clé du glossaire et `==phrase==` la surligne. Le champ optionnel `saviez_vous` d'une section crée l'encadré « Le saviez-vous ? » (uniquement avec une information confirmée par les sources du nuage).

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
theme/                thème jour / nuit (theme.ts) et génération des variables CSS (css.ts)
public/images/<id>/   images WebP en 480, 960 et 1600 px
scripts/image.ts      téléchargement d'une image libre depuis Wikimedia Commons
scripts/schemas.mjs   dessin des schémas originaux (montage, couleurs, informatique, caméras, voitures)
scripts/sw.ts         génération du service worker (hors ligne)
scripts/logo.ts       génération du logo, des icônes et des écrans de démarrage
```

## Ajouter une image depuis Wikimedia Commons

```bash
npm run image -- <id-du-nuage> <nom-court> "File:Nom du fichier.jpg" "texte alternatif"
```

Le script vérifie que la licence est libre, crée les trois tailles WebP et affiche le bloc `image` (auteur, licence, lien) à coller dans le JSON.

## Mise en ligne

Le site est hébergé sur Vercel, relié au dépôt GitHub. Chaque envoi (`git push`) sur la branche `main` publie automatiquement la nouvelle version.

Avant d'envoyer, vérifier que tout passe :

```bash
npm run check-content    # textes, images, sources et liens
npm run build            # construction du site
```
