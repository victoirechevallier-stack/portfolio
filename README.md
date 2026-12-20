# Portfolio — Victoire Chevallier

Site statique (HTML, CSS, JavaScript) : aucun outil à installer, aucune « compilation ».

## Structure

```
index.html      → Accueil (showreel plein écran + 6 Selected works)
work.html       → Tous les projets + filtres
about.html      → Bio + contact
css/style.css   → Tout le design (couleurs, typo, tailles)
js/projects.js  → ⭐ TES PROJETS : c'est le seul fichier à modifier au quotidien
js/main.js      → Le fonctionnement (halo, grilles, lecteur vidéo)
assets/         → Tes images (portrait, miniatures perso, boucle vidéo)
```

## Ajouter ou modifier un projet

Ouvre `js/projects.js`. Chaque projet est un bloc entre `{ }` :

```js
{
  client: "Chanel",
  title: "Nom du film",
  role: "Director, DoP",
  category: "commercial",     // "commercial" ou "narrative"
  format: "horizontal",       // "horizontal" (16:9) ou "vertical" (9:16)
  year: "2025",
  description: "Une ou deux phrases sur le projet.",
  youtubeId: "2rMSFUkG7C4",   // ce qui suit youtu.be/ dans le lien
  featured: true,             // true = apparaît sur l'accueil (les 6 premiers)
  thumbnail: ""               // vide = miniature YouTube automatique
},
```

- **Duo ou série** : remplace `youtubeId` par une liste `videos` :
  ```js
  videos: [
    { youtubeId: "bvGEuuMzJfc", label: "August" },
    { youtubeId: "HaUALdnqMPQ", label: "Christmas" }
  ],
  ```
  La vignette montre les images côte à côte, et le lecteur affiche un bouton par version.
- **ID YouTube** : dans `https://youtu.be/2rMSFUkG7C4`, l'ID est `2rMSFUkG7C4`. Pour un Short (`youtube.com/shorts/W-9VuntvOms`), c'est `W-9VuntvOms`. Les vidéos « non répertoriées » fonctionnent.
- **Ordre** : les projets s'affichent dans l'ordre du fichier.
- **Miniature perso** : mets l'image dans `assets/` et écris `thumbnail: "assets/mon-image.jpg"`.
- **Aperçu animé** : un extrait muet de 4 à 8 s (MP4, environ 1 Mo) dans `assets/previews/`, puis `preview: "assets/previews/mon-extrait.mp4"`. Il s'anime au survol sur ordinateur, et quand la vignette passe au milieu de l'écran sur téléphone.
- Attention aux virgules entre les blocs et aux guillemets `"…"`.

## Portrait

Mets ta photo dans `assets/portrait.jpg` (format vertical 4:5 idéal, environ 1200 × 1500 px).

## Boucle vidéo du hero (recommandé)

Par défaut, l'accueil lit le showreel YouTube en fond (le logo YouTube et un petit temps de chargement peuvent apparaître).
Pour un rendu plus « cinéma » : exporte une boucle muette de 10 à 20 s (MP4, 1920 px, moins de 8 Mo), mets-la dans `assets/`, puis dans `js/projects.js` :

```js
loopVideo: "assets/showreel-loop.mp4"
```

Sur les petits écrans (téléphones), le site charge une version allégée en 720p (`loopVideoLight: "assets/showreel-loop-light.mp4"`). Si tu changes la boucle, pense à refaire aussi cette version légère (ou demande-moi de le faire), sinon les téléphones afficheront l'ancienne boucle.

## Voir le site sur ton Mac

Ouvre le Terminal dans le dossier du site, puis lance :

```
python3 -m http.server 8000
```

Ensuite, va sur http://localhost:8000 dans ton navigateur.

## Textes à compléter

- `about.html` : la phrase sur ta vision et le détail « Post » (`[Editing, color grading…]`)
- `js/projects.js` : vrais titres, rôles, années, IDs YouTube, descriptions

## Mise à jour du site

À chaque modification, mets à jour le numéro `?v=…` à la fin des liens vers `css/style.css`, `js/projects.js` et `js/main.js` dans les 3 pages HTML (n'importe quel nouveau nombre). Sinon, les navigateurs peuvent garder l'ancienne version jusqu'à 10 minutes.
Pour voir tout de suite la dernière version sur ton Mac : **Cmd + Maj + R** dans le navigateur.
