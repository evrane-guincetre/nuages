# Nuages

Une application web de culture générale et de philosophie. Chaque jour, un ciel en 3D propose un « nuage du jour » et plusieurs suggestions. Chaque nuage s'ouvre sur une page de lecture : lecture d'une minute, approfondissement, vidéo, mini-quiz, nuages liés et sources.

Le site est entièrement statique : pas de serveur, pas de base de données, pas d'API d'IA. Tout le contenu est écrit à l'avance dans `content/nuages/`.

## Lancer le site en local

Prérequis : [Node.js](https://nodejs.org) 20 ou plus récent.

```bash
npm install      # une seule fois
npm run dev      # puis ouvrir http://localhost:3000
```

Pour voir le site sur ton téléphone pendant le développement, lance `npm run dev -- -H 0.0.0.0`, puis ouvre `http://<adresse-IP-du-PC>:3000` sur le téléphone (même réseau Wi-Fi).

Astuce : ajoute `?heure=21` à l'adresse pour voir le ciel à 21 h (aube, jour, couchant, nuit). `?heure=` sans valeur revient à l'heure réelle.

## Construire la version publiable

```bash
npm run build    # crée le dossier out/ (site statique)
```

## Organisation

```
app/                  pages (accueil, page de lecture /nuage/<id>/)
components/sky/       ciel 3D (React Three Fiber) et version 2D de secours
components/reader/    blocs de la page de lecture
content/nuages/       un fichier JSON par nuage
content/schema.ts     format exact d'un nuage (vérifié au build)
lib/                  logique du jour, ciel selon l'heure, sauvegarde locale
public/images/<id>/   images WebP en 480, 960 et 1600 px
scripts/image.ts      téléchargement d'une image libre depuis Wikimedia Commons
```

## Ajouter une image depuis Wikimedia Commons

```bash
npm run image -- <id-du-nuage> <nom-court> "File:Nom du fichier.jpg" "texte alternatif"
```

Le script vérifie que la licence est libre, crée les trois tailles WebP et affiche le bloc `image` (auteur, licence, lien) à coller dans le JSON.

## Mise en ligne

Le site est hébergé sur Vercel. Un guide pas à pas complet (GitHub + déploiement automatique) sera ajouté à la fin du projet.
