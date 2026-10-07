# Ajouter des nuages

Chaque nuage est un fichier JSON dans `content/nuages/<id>.json`. Le format exact est décrit (et vérifié) dans `content/schema.ts`. Le plus simple est de copier un nuage existant et de le modifier.

## Règles de vérification (obligatoires)

- **Au moins 2 sources fiables et indépendantes** par nuage, hors Wikipédia : Stanford Encyclopedia of Philosophy (plato.stanford.edu), Internet Encyclopedia of Philosophy (iep.utm.edu), textes originaux (Wikisource, Perseus, LacusCurtius), BnF, sites universitaires, musées, éditeurs, presse reconnue. Wikipédia seulement en appui.
- **Chaque source a vraiment été ouverte** et le lien fonctionne. On n'invente jamais une source ni un lien.
- **Chaque affirmation est confirmée** par au moins une source. Sinon, on la retire.
- Pour chaque source, le champ `sert_a` dit ce qu'elle a servi à vérifier (dates, résumé, citation…).
- **Citations courtes et attribuées**, jamais de longs passages recopiés.
- **Les réponses du quiz se trouvent dans le texte** du nuage.
- **Images** : Wikimedia Commons uniquement, licence libre ou domaine public, avec auteur et licence (le script `npm run image` s'en charge).
- **Vidéo** (facultative) : seulement si elle est fiable, en français ou sous-titrée, et correspond vraiment au sujet. Sinon, pas de champ `video`.
- `verifie_le` et `consulte_le` : la date du jour de la vérification (AAAA-MM-JJ).

## Contenu d'un nuage

| Champ | Contenu |
|---|---|
| `id` | identifiant en minuscules avec tirets (`le-rasoir-d-ockham`), identique au nom du fichier |
| `ordre` | place dans le calendrier du nuage du jour (1, 2, 3…) : un nouveau nuage se met à la suite |
| `type` | `philosophe`, `concept`, `question`, `livre`, `courant`, `experience`, `citation` ou `culture` |
| `titre`, `accroche` | titre court et une phrase qui donne envie (200 caractères max) |
| `image` | bloc produit par `npm run image` (voir plus bas) |
| `minute` | texte « 1 minute » : **150 à 180 mots**, simple et clair |
| `approfondissement` | « Aller plus loin » : **400 à 800 mots** en tout, en 3 ou 4 sections (`intertitre`, `texte`, et en option `image`, `citation`, `saviez_vous`) |
| `video` | facultatif : `youtube_id`, `titre`, `chaine`, `duree`, `url`, `verifie_le` |
| `quiz` | 2 ou 3 questions : `question`, `choix` (2 à 4), `reponse` (numéro du bon choix, en commençant à 0), `explication` |
| `complete` | mini-jeu « Complète la suite », 2 ou 3 phrases tirées du texte : `phrase` (avec un trou `___`), `choix` (3 ou 4 propositions crédibles et liées au sujet), `reponse` (numéro du bon choix, en commençant à 0 : on met la bonne réponse en premier, le site mélange les boutons), `explication` (1 ou 2 phrases qui prolongent le texte). Plusieurs trous possibles : chaque choix remplit alors tous les trous, mots séparés par `\|` (ex. `"Platon \| Aristote"`). La bonne réponse doit se trouver telle quelle dans le texte du nuage |
| `glossaire` | mots-clés et leur définition |
| `date_debut`, `date_fin` | années pour placer le nuage sur la frise (négatives avant J.-C., pas d'année 0). `date_fin` est facultative. Vies d'un philosophe, parution d'un livre, période d'un courant, date d'un événement |
| `date_affichee` | la date telle qu'on l'écrit : `"v. 470 – 399 av. J.-C."`, `"1843"`, `"XVIIIe siècle"`. Les nombres doivent correspondre à `date_debut` / `date_fin` |
| `afficher_date` | `true` pour montrer `date_affichee` sur la frise et la page de lecture, `false` pour seulement placer le nuage |
| `epoque` | **facultatif** : l'époque est calculée à partir de `date_debut` (Antiquité jusqu'à 476, Moyen Âge 476–1492, Renaissance 1492–1600, puis XVIIe, Lumières (1700–1800), XIXe, XXe, Contemporain dès 2000). À écrire seulement pour corriger un cas particulier (ex. l'humanisme, commencé vers 1350, rangé en Renaissance) ou pour placer un nuage **sans date** à l'époque de son origine. Sans date ni époque, le nuage va dans « Intemporels » |
| `region` | lieu court : `Grèce`, `Chine`, `Inde`, `France`, `Allemagne`… (affiché en badge et utilisé par le filtre de la frise) |
| `themes`, `tags` | grands thèmes (liste fixe dans `content/schema.ts`) et mots-clés libres |
| `lies` | 2 à 4 identifiants d'autres nuages |
| `sources` | `titre`, `url`, `site`, `consulte_le`, `sert_a` |
| `verifie_le` | date de vérification |

**Dates : on n'invente rien.** Chaque année doit être confirmée par une des sources du nuage (le dire dans `sert_a`). Date incertaine : écrire « v. » (vers) dans `date_affichee`. Aucune date sûre : laisser les champs de date vides.

Dans les textes (Markdown) :
- `*italique*` et `**gras**` ;
- `[[mot]]` ou `[[texte affiché|mot du glossaire]]` : mot-clé cliquable (il doit exister dans `glossaire`) ;
- `==phrase clé==` : phrase surlignée (une ou deux par nuage, pas plus).

## Repères historiques de la frise

`content/reperes.json` contient les repères discrets de la frise (3 à 5 par époque, non cliquables) :

```json
{
  "annee": -399,
  "date_affichee": "399 av. J.-C.",
  "texte": "Procès et mort de Socrate à Athènes",
  "source": { "titre": "Socrates", "url": "https://plato.stanford.edu/entries/socrates/", "site": "Stanford Encyclopedia of Philosophy", "consulte_le": "2026-09-28", "sert_a": "…" }
}
```

Chaque repère est vérifié dans une source fiable (pas Wikipédia), réellement ouverte. Les sources des repères sont listées en bas de la frise.

## Publier une mise à jour (« Quoi de neuf ? »)

Toutes les mises à jour sont dans `content/changelog.json`, la plus récente **en premier**. Pour en publier une, ajoute une entrée en tête du fichier :

```json
{
  "version": "1.2.0",
  "date": "2026-10-20",
  "titre": "Titre court",
  "changements": ["2 à 4 phrases courtes, en mots simples, qui disent ce que ça apporte."]
}
```

- La première entrée est la version actuelle : la pop-up « Quoi de neuf ? » l'affiche une fois à chaque visiteur (mémorisé dans son navigateur), et Réglages → « Historique des mises à jour » liste toutes les versions.
- Reporte le même numéro dans `package.json` (`"version"`).
- Le site vérifie le fichier au moment du build (version `1.2.3`, date `AAAA-MM-JJ`, 1 à 6 changements).

## Ajouter une image

```bash
npm run image -- <id-du-nuage> <nom-court> "File:Nom du fichier sur Commons.jpg" "texte alternatif"
```

Le script vérifie la licence, crée les fichiers WebP en 480, 960 et 1600 px dans `public/images/<id>/`, et affiche le bloc `image` à coller dans le JSON (relis le champ `credit` : Commons indique parfois l'auteur de l'œuvre et non le photographe).

## Vérifier avant de publier

```bash
npm run check-content              # tout, y compris les liens en ligne
npm run check-content -- --rapide  # sans les vérifications réseau
```

Le script contrôle : le format, les longueurs de texte, les 2 sources minimum (hors Wikipédia), les liens qui répondent, les images et leurs crédits, les vidéos, le quiz, le mini-jeu « Complète la suite » (réponse présente dans le texte), le glossaire, les nuages liés, les doublons, les dates (pas d'année 0, fin après début, `date_affichee` cohérente, « av. J.-C. » au bon endroit) et les repères historiques (format, source, liens). Il faut **0 erreur** avant de publier. Les avertissements sont à relire à la main (par exemple un site qui refuse les robots).

Ensuite : `npm run build` puis un commit sur `main`.

## Garder une trace des sources

Pour chaque lot, un récapitulatif (titres créés et sources de chacun) est enregistré dans `content/sources-lots/lot-XX.md`.

## Prompt prêt à l'emploi pour Claude Code

Copie ce texte dans Claude Code, dans le dossier du projet, en changeant la liste des sujets :

```
Ajoute un lot de nuages à l'appli « Nuages » (dossier content/nuages/).

Sujets du lot : [liste de 10 sujets, avec leur type].

Avant de commencer :
- lis 2 nuages existants pour respecter exactement le format, le ton et la longueur ;
- relis AJOUTER-DU-CONTENU.md et applique toutes les règles de vérification ;
- vérifie qu'aucun sujet n'existe déjà (sinon propose un sujet proche).

Pour chaque nuage :
- fais une vraie recherche web : au moins 2 sources fiables hors Wikipédia, réellement
  ouvertes, et ne garde que les affirmations confirmées par ces sources ;
- texte « 1 minute » de 150 à 180 mots, « Aller plus loin » de 400 à 800 mots en sections,
  un encadré « Le saviez-vous ? » vérifié, des mots du glossaire, une ou deux phrases
  surlignées, un quiz de 2 ou 3 questions dont les réponses sont dans le texte ;
- un mini-jeu « Complète la suite » (champ complete) : 2 ou 3 phrases à trou tirées du
  texte, 3 ou 4 propositions crédibles, la bonne en premier, une courte explication ;
- au moins une image Wikimedia Commons avec npm run image ;
- une vidéo YouTube seulement si elle est fiable et en français (vérifie qu'elle existe) ;
- 2 à 4 nuages liés existants, les sources à la fin avec ce que chacune a vérifié ;
- un champ « ordre » à la suite des nuages existants.

À la fin du lot : lance npm run check-content et corrige toutes les erreurs, enregistre
un récapitulatif (titres + sources) dans content/sources-lots/lot-XX.md, montre-le-moi,
puis fais un commit « Ajout lot XX ».
```
