// Données reprises de pcdeclic.fr (prix indicatifs relevés le 4 décembre 2026, tour seule).
window.PCD = {
  site: "https://pcdeclic.fr",
  priceDate: "4 décembre 2026",
  stats: { composants: 136, configs: 7 },
  configs: [
    {
      slug: "bureautique", name: "Bureautique", price: 730, level: 0,
      usage: ["bureau"], res: null,
      tagline: "Études, télétravail, multimédia. Pas de carte graphique dédiée.",
      parts: { "Processeur": "AMD Ryzen 5 5600GT", "Carte mère": "B550M WiFi", "Mémoire": "16 Go DDR4", "Stockage": "SSD 1 To" }
    },
    {
      slug: "mini-prix", name: "Mini-prix", price: 920, level: 1,
      usage: ["gaming"], res: "1080p",
      tagline: "Jouer en 1080p avec un budget serré.",
      parts: { "Processeur": "Intel Core i3-14100F", "Carte graphique": "Intel Arc B570 10 Go" }
    },
    {
      slug: "essentiel", name: "Essentiel", price: 1490, level: 2,
      usage: ["gaming", "streaming"], res: "1080p",
      tagline: "Le 1080p confortable, sans compromis inutile.",
      parts: { "Processeur": "AMD Ryzen 5 5600", "Carte graphique": "AMD RX 9060 XT 16 Go" }
    },
    {
      slug: "equilibre", name: "Équilibre", price: 1900, level: 3,
      usage: ["gaming", "streaming"], res: "1440p",
      tagline: "Le bon dosage pour jouer en 1440p.",
      parts: { "Processeur": "AMD Ryzen 5 9600X", "Carte graphique": "AMD RX 9070 GRE 12 Go", "Mémoire": "DDR5" }
    },
    {
      slug: "creation", name: "Création", price: 1990, level: 3,
      usage: ["creation", "streaming"], res: "1440p",
      tagline: "Montage vidéo, 3D, streaming et jeu en 1440p.",
      parts: { "Processeur": "Intel Core i5-14600K", "Carte graphique": "AMD RX 9070 XT 16 Go", "Mémoire": "32 Go" }
    },
    {
      slug: "performance", name: "Performance", price: 2040, level: 4,
      usage: ["gaming", "streaming"], res: "1440p",
      tagline: "Pour les jeux exigeants en 1440p et plus.",
      parts: { "Processeur": "AMD Ryzen 5 9600X", "Carte graphique": "AMD RX 9070 XT 16 Go" }
    },
    {
      slug: "ultime-4k", name: "Ultime 4K", price: 2490, level: 5,
      usage: ["gaming", "streaming", "creation"], res: "4K",
      tagline: "Le haut de gamme pour jouer en 4K.",
      parts: { "Processeur": "AMD Ryzen 7 9800X3D", "Carte graphique": "AMD RX 9070 XT 16 Go", "Mémoire": "32 Go DDR5" }
    }
  ],
  links: [
    { title: "Configurateur", desc: "Monte ton PC pièce par pièce, compatibilité vérifiée.", path: "/configurateur", icon: "🛠" },
    { title: "Composants", desc: "136 composants, filtrables par plateforme.", path: "/composants", icon: "🧩" },
    { title: "Conseils", desc: "Le guide pas à pas pour choisir et monter son PC.", path: "/conseils", icon: "📘" },
    { title: "Quelle alimentation ?", desc: "Guide : bien dimensionner son alimentation.", path: "/guide-alimentation", icon: "⚡" },
    { title: "AM4, AM5 ou Intel ?", desc: "Guide : choisir sa plateforme.", path: "/guide-plateforme", icon: "🧠" },
    { title: "Conseiller IA", desc: "Décris ton projet, l'IA te propose une config (version test).", path: "/conseiller", icon: "💬" },
    { title: "Notre méthode", desc: "Comment les listes et les prix sont établis.", path: "/notre-methode", icon: "🔎" },
    { title: "Contact", desc: "Signaler une erreur de prix, suggérer un composant…", path: "/contact", icon: "✉" },
    { title: "Mentions légales", desc: "", path: "/mentions-legales", icon: "§" },
    { title: "Confidentialité", desc: "", path: "/confidentialite", icon: "🔒" }
  ],
  checklist: [
    "Le socket du processeur correspond à celui de la carte mère (AM4, AM5 ou LGA1700).",
    "Le type de mémoire (DDR4 ou DDR5) est celui supporté par la carte mère.",
    "Le format de la carte mère (ATX, micro-ATX, mini-ITX) entre dans le boîtier.",
    "La carte graphique tient dans le boîtier (longueur maximale).",
    "Le ventirad tient en hauteur dans le boîtier et est compatible avec le socket.",
    "L'alimentation a assez de puissance et les bons connecteurs pour la carte graphique.",
    "Le SSD M.2 a un emplacement libre sur la carte mère.",
    "Le BIOS de la carte mère supporte le processeur choisi."
  ]
};
