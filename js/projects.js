/* ==========================================================================
   ⬇️  C'EST ICI QUE TU MODIFIES TON CONTENU  ⬇️
   --------------------------------------------------------------------------
   Pour chaque projet :
   - youtubeId   : l'identifiant YouTube de la vidéo.
                   Dans https://youtu.be/2rMSFUkG7C4 → c'est "2rMSFUkG7C4"
                   Dans https://youtube.com/shorts/W-9VuntvOms → "W-9VuntvOms"
   - videos      : (à la place de youtubeId) pour un DUO ou une SÉRIE :
                   plusieurs vidéos regroupées dans une seule vignette.
                   label = le nom de chaque version, affiché dans le lecteur.
                   La vignette affiche l'image de la PREMIÈRE vidéo de la liste.
                   videos: [
                     { youtubeId: "xxxx", label: "Christmas" },
                     { youtubeId: "yyyy", label: "August" }
                   ]
   - client      : la marque ou la production
   - title       : le titre du film
   - role        : ton rôle (ex : "Direction · Cinematography · Post-production", séparés par " · ")
   - category    : "commercial" (Commercial & Brand) ou "narrative" (Narrative)
                   ou les deux : ["commercial", "narrative"]
   - format      : "horizontal" (16:9) ou "vertical" (9:16)
   - year        : l'année
   - description : 1 ou 2 phrases sur le projet (affichées dans le lecteur)
   - featured    : true = le projet apparaît dans "Selected works" sur la Home
                   (les 6 premiers marqués true sont affichés)
   - thumbnail   : (optionnel) chemin d'une image perso, ex : "assets/chanel.jpg"
   - preview     : (optionnel) court extrait muet (4–8 s, MP4) qui s'anime au survol
                   (ou au défilement sur téléphone), ex : "assets/previews/chanel.mp4"
                   Si vide, la miniature YouTube est utilisée automatiquement.

   L'ordre de la liste = l'ordre d'affichage sur le site.
   Les textes entre [crochets] sont à compléter.
   ========================================================================== */

const SHOWREEL = {
  youtubeId: "2rMSFUkG7C4",
  // (optionnel) Une boucle courte de 15–30 s, muette, en .mp4, pour le fond de
  // la Home. Si vide, la bande-démo YouTube est utilisée en fond.
  // Exemple : "assets/showreel-loop.mp4"
  loopVideo: "assets/showreel-loop.mp4",
  // (optionnel) Image affichée le temps que la boucle charge (1re image de la vidéo)
  loopPoster: "assets/showreel-loop-poster.jpg",
  // (optionnel) Version allégée (720p) de la même boucle, chargée sur les petits
  // écrans (téléphones, petites tablettes) pour économiser les données mobiles
  loopVideoLight: "assets/showreel-loop-light.mp4",
  // (optionnel) Version verticale 9:16 de la boucle, affichée sur téléphone
  // (écran en mode portrait). Si vide, la version 16:9 est utilisée partout.
  // Exemple : "assets/showreel-loop-mobile.mp4"
  loopVideoMobile: "",
  loopPosterMobile: "",
  // Comportement du nom sur la vidéo d'accueil :
  // "blend"  : le nom est blanc à l'arrivée, puis devient translucide (mélangé
  //            à la vidéo) quand elle démarre ; les autres textes s'effacent.
  // "cinema" : après quelques secondes, tout s'efface (nom compris) pour
  //            laisser la vidéo seule.
  // ""       : rien ne bouge.
  // Dans les deux cas, tout revient dès qu'on bouge la souris.
  heroMode: "cinema"
};

const PROJECTS = [
  {
    // Le showreel complet, en tête des Selected works
    youtubeId: "2rMSFUkG7C4",
    client: "Showreel",
    title: "Filmmaker Showreel",
    role: "Direction · Cinematography · Post-production",
    category: "",   // vide = visible seulement dans "All"
    format: "horizontal",
    year: "",
    description: "Commercials, brand content and narrative work — from direction and cinematography to editing and motion design.",
    featured: true,
    preview: "assets/previews/showreel.mp4?v=202612202154",
    thumbnail: "assets/thumb-showreel.jpg?v=202612191125"
  },
  {
    youtubeId: "iTnPeitEMEY",
    client: "OCUS",
    title: "Behind The Lens — A Photographer's Journey",
    role: "Production · Art Direction",
    category: ["commercial", "narrative"],
    format: "horizontal",
    year: "2022",
    description: "A documentary-style brand film for OCUS, following a photographer at work.",
    featured: true,
    preview: "assets/previews/behind-the-lens.mp4?v=202612202201",
    thumbnail: ""
  },
  {
    // DUO : une même pub, deux versions
    videos: [
      { youtubeId: "HaUALdnqMPQ", label: "Christmas" },
      { youtubeId: "bvGEuuMzJfc", label: "August" }
    ],
    client: "Cheerz",
    title: "Advertising Campaign 2025",
    role: "Direction · Post-production",
    category: "commercial",
    format: "horizontal",
    year: "2025",
    description: "One commercial, two variants: Cheerz's 2025 campaign, released in August and adapted for Christmas — family moments shared around a photo book.",
    featured: true,
    preview: "assets/previews/campaign-2025.mp4?v=202612211107",
    thumbnail: "assets/thumb-campaign-2025.jpg?v=202612211113"
  },
  {
    youtubeId: "CWvtndda9Po",
    client: "Showreel",
    title: "DOP Showreel — Narrative",
    role: "Cinematography",
    category: "narrative",
    format: "horizontal",
    year: "",
    description: "A selection of narrative work as director of photography.",
    featured: true,
    preview: "assets/previews/dop-showreel.mp4?v=202612211057",
    thumbnail: ""
  },
  {
    // SÉRIE : 3 films d'une même campagne
    videos: [
      { youtubeId: "1FB9Vsziw8E", label: "Part 1" },
      { youtubeId: "_Nxv8w2eLZo", label: "Part 2" },
      { youtubeId: "diE9L-Hoy6o", label: "Part 3" }
    ],
    client: "Cheerz",
    title: "Advertising Campaign 2022",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "horizontal",
    year: "2022",
    description: "A three-film campaign for Cheerz, built around family celebrations.",
    featured: true,
    preview: "assets/previews/campaign-2022.mp4?v=202612211202",
    thumbnail: ""
  },
  {
    youtubeId: "BoLHNZwhsgc",
    client: "Cheerz",
    title: "Christmas Collection Teaser 2026",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "vertical",
    year: "2026",
    description: "A vertical teaser for Cheerz's Christmas Collection 2026.",
    featured: false,
    preview: "assets/previews/christmas-teaser-2026.mp4?v=202612221221",
    thumbnail: ""
  },
  {
    youtubeId: "ikjCUe_uwpg",
    client: "Chanel",
    title: "7L by Chanel — Stéphane Guénier's Talk",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "vertical",
    year: "2023",
    description: "A vertical talk format for 7L, the Paris bookshop by Chanel.",
    featured: false,
    preview: "assets/previews/chanel-7l.mp4?v=202612211224",
    thumbnail: "assets/thumb-chanel-7l.jpg?v=202612211224"
  },
  {
    youtubeId: "QAbq5SVr-Zc",
    client: "AI Short Film",
    title: "2026, A Space Oddy-Slay",
    role: "Direction",
    category: "narrative",
    format: "horizontal",
    year: "2026",
    description: "A narrative short film made 100% with AI.",
    featured: true,
    preview: "assets/previews/space-oddy-slay.mp4?v=202612211157",
    thumbnail: "assets/thumb-space-oddy-slay.jpg"
  },
  {
    // DUO : deux billboards TV
    videos: [
      { youtubeId: "LCYOaPnVBcE", label: "TV Billboard" },
      { youtubeId: "sushl65LQkM", label: "Christmas TV Billboard" }
    ],
    client: "Cheerz",
    title: "TV Billboards 2024",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "horizontal",
    year: "2024",
    description: "Two TV billboards for Cheerz, including a Christmas edition.",
    featured: false,
    preview: "assets/previews/tv-billboards.mp4?v=202612211210",
    thumbnail: "assets/thumb-tv-billboards.jpg?v=202612211214"
  },
  {
    // DUO vertical : les deux films Valentine's Day 2025
    videos: [
      { youtubeId: "nQYpMlLfgDU", label: "Part 1" },
      { youtubeId: "Z1CrYCUAU88", label: "Part 2" }
    ],
    client: "Cheerz",
    title: "Valentine's Day Digital Campaign 2025",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "vertical",
    year: "2025",
    description: "Two vertical films for Cheerz's Valentine's Day 2025 social media campaign.",
    featured: false,
    preview: "assets/previews/valentines-2025.mp4?v=202612211230",
    thumbnail: ""
  },
  {
    youtubeId: "0EWEM9fN7tk",
    client: "Cheerz",
    title: "Valentine's Day Teaser 2026",
    role: "Direction · Cinematography · Post-production",
    category: "commercial",
    format: "vertical",
    year: "2026",
    description: "A vertical teaser for Cheerz's Valentine's Day 2026 campaign.",
    featured: false,
    preview: "assets/previews/valentines-teaser-2026.mp4?v=202612211218",
    thumbnail: ""
  }
];
