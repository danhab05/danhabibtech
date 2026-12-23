export const SITE = {
  url: "https://novaor.fr",
  name: "NovaOr",
  brand: "NovaOr",
  founder: "Dan Habib",
  jobTitle: "Développeur Fullstack & Automatisation",
  email: "danhabibpro@gmail.com",
  location: "Paris, France",
  description:
    "NovaOr, studio de développement à Paris. Nous créons des logiciels et des automatisations pour les entreprises : CRM immobilier, plateforme de cours particuliers, conversion de factures en Excel, publication d'annonces, envoi d'ordonnances.",
  links: {
    github: "https://github.com/danhab05",
    linkedin: "https://www.linkedin.com/in/dan-habib-899b84232",
    twitter: "https://x.com/DanHabib05",
  },
} as const;

export type Project = {
  id:
    | "crm"
    | "cours"
    | "blg"
    | "factures"
    | "seloger"
    | "ordonnances"
    | "extractgrid"
    | "covid"
    | "ecoledirect"
    | "scripts"
    | "notreretraite"
    | "onzman";
  /** Adresse de la page du projet : /projets/<slug>. */
  slug: string;
  /** Nom du produit ou du client, quand il existe. */
  name?: string;
  title: string;
  /** Pour qui. */
  sector: string;
  /** Année de réalisation. */
  year?: string;
  /** Le chiffre ou le fait qui résume le gain. */
  gain: string;
  gainLabel: string;
  summary: string;
  /** Comment ça se passait avant, en une phrase. */
  before: string;
  features: string[];
  technologies: string[];
  link: string | null;
  /** Capture d'écran réelle du produit (dans /public) et, si on veut la montrer, son adresse dans la barre. */
  screenshot?: { src: string; url?: string };
};

export const projects: Project[] = [
  {
    id: "onzman",
    slug: "onzman",
    name: "OnZman",
    title: "Le comptoir connecté des pharmacies",
    sector: "Pharmacies d'officine",
    year: "2026",
    gain: "1 scan",
    gainLabel: "pour déposer une ordonnance, sans appli",
    summary:
      "Le logiciel onzman.fr, pour les pharmacies : une plaque NFC et un QR code au comptoir. Le patient y dépose son ordonnance ou sa mutuelle, laisse un avis Google et prépare son bilan prévention en 14 langues. Le pharmacien retrouve tout dans son espace pro, avec les documents hébergés en France chez un hébergeur certifié HDS, les entretiens pharmaceutiques et la file d'attente.",
    before: "Avant, les ordonnances arrivaient par mail ou par photo sur WhatsApp, et les bilans se remplissaient sur papier au comptoir.",
    features: ["Plaque NFC et QR code", "Documents hébergés HDS", "Bilan prévention en 14 langues", "Entretiens et file d'attente"],
    technologies: ["React", "Node.js", "AWS", "Stripe"],
    link: "https://onzman.fr/",
    screenshot: { src: "/projects/onzman.webp", url: "onzman.fr" },
  },
  {
    id: "notreretraite",
    slug: "notre-retraite",
    name: "Notre Retraite",
    title: "Simulateurs retraite et courtage",
    sector: "Courtier en assurance",
    year: "Octobre 2026",
    gain: "37",
    gainLabel: "simulateurs gratuits, 270 guides",
    summary:
      "Le site notreretraite.com, pour un cabinet de courtage à Paris : 37 calculatrices sur les barèmes 2026 (pension, PER, impôts, assurance-vie, immobilier) qui tournent dans le navigateur, 270 guides, et le rapport de chaque simulation envoyé par email. Un conseiller prend ensuite le relais.",
    before: "Avant, il fallait chercher les barèmes et faire les calculs soi-même avant d'appeler un conseiller.",
    features: ["37 simulateurs", "Rapport envoyé par email", "270 guides"],
    technologies: ["React", "Brevo"],
    link: "https://notreretraite.com/",
    screenshot: { src: "/projects/notreretraite.webp", url: "notreretraite.com" },
  },
  {
    id: "blg",
    slug: "blg-immobilier",
    name: "BLG Immobilier",
    title: "Site d'immobilier neuf",
    sector: "Agence immobilière",
    year: "2024",
    gain: "52 228",
    gainLabel: "logements neufs en ligne",
    summary:
      "Le site blgimmobilier.fr : plus de 52 000 appartements et maisons neufs de plus de 500 promoteurs dans 1 064 villes, une recherche par ville et budget, des simulateurs (capacité d'emprunt, PTZ, frais de notaire) et un formulaire qui transmet chaque demande à un conseiller.",
    before: "Avant, l'acheteur devait appeler l'agence pour savoir quels programmes étaient disponibles.",
    features: ["Recherche par ville et budget", "Simulateurs PTZ et emprunt", "Demandes envoyées aux conseillers"],
    technologies: ["PHP", "Supabase"],
    link: "https://www.blgimmobilier.fr/",
    screenshot: { src: "/projects/blg.webp", url: "blgimmobilier.fr" },
  },
  {
    id: "crm",
    slug: "crm-immobilier",
    title: "CRM immobilier",
    sector: "Agence immobilière",
    year: "2026",
    gain: "1 outil",
    gainLabel: "au lieu de 4 pour suivre l'agence",
    summary:
      "Les biens, les propriétaires, les acheteurs et les visites sont au même endroit. Quand un bien arrive, on voit tout de suite quels acheteurs le cherchent, et les relances partent seules.",
    before: "Avant, tout était réparti entre un tableur, un agenda, les mails et des carnets.",
    features: ["Biens et mandats", "Acheteurs proposés automatiquement", "Relances et visites"],
    technologies: ["Next.js", "Rust", "Supabase", "Docker"],
    link: null,
    screenshot: { src: "/projects/crm.webp" },
  },
  {
    id: "seloger",
    slug: "facilitimo",
    name: "Facilitimo",
    title: "Annonces SeLoger en 1 clic",
    sector: "Agence immobilière",
    year: "2024",
    gain: "1 clic",
    gainLabel: "pour mettre une annonce en ligne",
    summary:
      "Facilitimo publie les annonces sur SeLoger à la place de l'agent. L'agent remplit la fiche du bien une fois et clique sur Publier : le robot met l'annonce en ligne, photos comprises, puis envoie un mail de confirmation. Utilisé par l'agence BLG Immobilier.",
    before: "Avant, chaque annonce était ressaisie à la main sur le portail.",
    features: ["Une seule saisie", "Photos envoyées par le robot", "Mail de confirmation"],
    technologies: ["Next.js", "Python", "Supabase", "Docker"],
    link: null,
    screenshot: { src: "/projects/seloger.webp" },
  },
  {
    id: "cours",
    slug: "assia",
    name: "Assia",
    title: "Plateforme de cours particuliers",
    sector: "Soutien scolaire",
    year: "2026",
    gain: "3 comptes",
    gainLabel: "prof, élève et parent",
    summary:
      "Pour Assia, un institut de maths et physique-chimie qui suit plus de 130 élèves. Le prof ouvre ses créneaux, l'élève réserve, le parent paie en ligne. Les devoirs sont déposés et rendus sur la plateforme.",
    before: "Avant, tout passait par SMS, virements à relancer et photos de devoirs sur WhatsApp.",
    features: ["Réservation", "Paiement en ligne", "Devoirs et suivi"],
    technologies: ["Astro", "Supabase", "Vercel"],
    link: "https://www.assia.school",
    screenshot: { src: "/projects/cours.webp", url: "assia.school" },
  },
  {
    id: "covid",
    slug: "tests-antigeniques",
    name: "Tests antigéniques",
    title: "Inscription et résultats automatiques",
    sector: "Une quinzaine de pharmacies",
    year: "2020",
    gain: "100 000",
    gainLabel: "tests gérés en deux ans",
    summary:
      "Pendant le Covid, les pharmacies étaient débordées. Près de 15 pharmacies ont utilisé l'outil : les patients s'inscrivaient en ligne, recevaient leur résultat par mail automatiquement, et chaque pharmacien suivait tout depuis un seul écran. L'outil était relié à SI-DEP, la plateforme du gouvernement : chaque résultat y était déclaré directement, et le patient recevait son certificat officiel de test.",
    before: "Avant, tout se faisait au comptoir, avec la file d'attente qui va avec.",
    features: ["Inscription en ligne", "Résultat envoyé par mail", "SI-DEP intégré", "Suivi pour chaque pharmacie"],
    technologies: ["Flutter", "Python", "Flask", "Docker"],
    link: null,
    screenshot: { src: "/projects/covid.webp" },
  },
];

/** Autres projets, affichés en bas. */
export const olderProjects: Project[] = [
  {
    id: "factures",
    slug: "factures-vers-excel",
    title: "Factures vers Excel",
    sector: "Comptable",
    gain: "1 s",
    gainLabel: "au lieu de 10 min par facture",
    summary:
      "Le comptable glisse ses factures dans le logiciel. Il récupère un fichier Excel déjà rempli, au format qu'il utilise : date, fournisseur, HT, TVA, TTC.",
    before: "Avant, il ouvrait chaque PDF et recopiait les montants à la main.",
    features: ["Plusieurs factures d'un coup", "Son modèle Excel à lui", "Montants vérifiés"],
    technologies: ["Python", "OCR", "Excel"],
    link: null,
    screenshot: { src: "/projects/factures.webp" },
  },
  {
    id: "ordonnances",
    slug: "ordonnance-pharmacie",
    title: "Ordonnance à la pharmacie",
    sector: "Pharmacie",
    gain: "1 clic",
    gainLabel: "pour envoyer une ordonnance",
    summary:
      "Le patient prend son ordonnance en photo, choisit sa pharmacie et envoie. Le pharmacien la reçoit, prépare la commande et prévient quand elle est prête. Les ordonnances sont stockées en accord avec les règles d'hébergement de données de santé (HDS).",
    before: "Avant, il fallait écrire un mail avec un scan, ou attendre au comptoir.",
    features: ["Photo et envoi", "Espace pharmacien", "Alerte « commande prête »", "Hébergement HDS"],
    technologies: ["Flutter", "Python", "Flask"],
    link: null,
  },
  {
    id: "extractgrid",
    slug: "extractgrid",
    name: "ExtractGrid",
    title: "Relevés bancaires vers Excel",
    sector: "Comptables et PME",
    gain: "Multi-banques",
    gainLabel: "la banque est reconnue toute seule",
    summary:
      "On dépose un relevé bancaire en PDF, on récupère un fichier Excel propre avec les dates, les libellés, les débits et les crédits.",
    before: "Avant, on recopiait le relevé ligne par ligne dans un tableur.",
    features: ["Détection de la banque", "Débits et crédits séparés", "Export Excel"],
    technologies: ["Next.js", "TypeScript", "Node.js"],
    link: "https://github.com/danhab05/ExtractGrid",
    screenshot: { src: "/projects/extractgrid.webp" },
  },
  {
    id: "ecoledirect",
    slug: "ecoledirect",
    name: "EcoleDirect",
    title: "Librairie Python open source",
    sector: "Parents et étudiants",
    gain: "3 lignes",
    gainLabel: "de Python pour avoir notes et devoirs",
    summary:
      "EcoleDirecte n'a pas d'API publique. Cette librairie permet de récupérer les devoirs, les notes et les infos d'un élève en quelques lignes. Elle est publiée sur PyPI.",
    before: "Avant, il fallait se connecter au site et tout regarder à la main.",
    features: ["Devoirs", "Notes", "Installation avec pip"],
    technologies: ["Python", "PyPI"],
    link: "https://github.com/danhab05/ecoledirect",
  },
  {
    id: "scripts",
    slug: "automatisation-scraping",
    name: "Automatisation & scraping",
    title: "Missions sur mesure",
    sector: "Agences et back-offices",
    gain: "0 copier-coller",
    gainLabel: "les données arrivent prêtes",
    summary:
      "Remplir un back-office, récupérer des données sur des sites qui ne les fournissent pas proprement, refaire cent fois la même manipulation : des scripts qui le font à la place de l'équipe.",
    before: "Avant, quelqu'un y passait des heures chaque semaine.",
    features: ["Robots web", "Collecte de données", "Fichiers prêts à l'emploi"],
    technologies: ["Python", "Go", "Selenium"],
    link: null,
  },
];

/** Les 12 projets, dans l'ordre d'affichage : projets phares puis autres projets. */
export const allProjects: Project[] = [...projects, ...olderProjects];

/** Nom affiché d'un projet : celui du produit ou du client, sinon son titre. */
export const projectName = (p: Project) => p.name ?? p.title;

export const projectBySlug = (slug: string) =>
  allProjects.find((p) => p.slug === slug);

/** Projet suivant dans la liste (le dernier renvoie au premier). */
export const nextProject = (p: Project) =>
  allProjects[(allProjects.indexOf(p) + 1) % allProjects.length];

/** Projet précédent dans la liste (le premier renvoie au dernier). */
export const previousProject = (p: Project) =>
  allProjects[
    (allProjects.indexOf(p) - 1 + allProjects.length) % allProjects.length
  ];

/** Entreprises avec qui nous travaillons. `logo` : chemin dans /public, sinon logo texte. */
export const partners: {
  name: string;
  tagline: string;
  work: string;
  url: string | null;
  logo: string | null;
  /** Couleurs du logo texte : fond et trait d'accent. */
  colors: { bg: string; accent: string };
}[] = [
  {
    name: "Notre Retraite",
    tagline: "Courtier retraite",
    work: "Cabinet de courtage à Paris, immatriculé à l'ORIAS. Nous avons fait leur site : 37 simulateurs et 270 guides.",
    url: "https://notreretraite.com/",
    logo: null,
    colors: { bg: "#123326", accent: "#d9a35b" },
  },
  {
    name: "BLG Immobilier",
    tagline: "Vivre & investir",
    work: "Agence reconnue depuis 2002 : 5 agences, plus de 500 promoteurs partenaires. Nous avons fait leur site et Facilitimo.",
    url: "https://blgimmobilier.fr/",
    logo: null,
    colors: { bg: "#032f4a", accent: "#f68a1f" },
  },
  {
    name: "Assia",
    tagline: "Soutien scolaire",
    work: "Site et plateforme de cours particuliers",
    url: "https://www.assia.school",
    logo: null,
    colors: { bg: "#0c111b", accent: "#ff7a45" },
  },
  {
    name: "Pharmacie Centrale de l'Est",
    tagline: "Pharmacie",
    work: "Tests antigéniques : inscription en ligne, résultats par mail et déclaration SI-DEP",
    url: null,
    logo: null,
    colors: { bg: "#0b5d45", accent: "#3ddc97" },
  },
];

export const stack = [
  "Python",
  "Next.js",
  "TypeScript",
  "React",
  "Flutter",
  "Flask",
  "Django",
  "MySQL",
  "Docker",
  "Selenium",
  "Rust",
  "Go",
  "Astro",
  "Supabase",
] as const;

export const services = [
  {
    title: "Automatisations",
    text: "Un robot ou un script qui fait à votre place ce que vous refaites tous les jours.",
  },
  {
    title: "Logiciels métier",
    text: "CRM, back-office, outil interne : ce que vous gérez aujourd'hui dans un tableur.",
  },
  {
    title: "Plateformes web",
    text: "Comptes clients, réservation, paiement en ligne.",
  },
  {
    title: "Sites internet",
    text: "Rapides, clairs et bien référencés sur Google.",
  },
  {
    title: "Applications mobiles",
    text: "iPhone et Android, avec Flutter.",
  },
  {
    title: "Connexion entre outils",
    text: "Vos logiciels s'échangent les données, vous arrêtez de recopier.",
  },
] as const;

export const processSteps = [
  {
    title: "On s'appelle",
    text: "Vous nous montrez comment vous faites aujourd'hui. 30 minutes, gratuit.",
  },
  {
    title: "On vous fait une proposition",
    text: "Ce que nous construisons, en combien de temps et pour quel prix.",
  },
  {
    title: "On développe",
    text: "Vous testez des versions au fur et à mesure et on ajuste.",
  },
  {
    title: "Mise en ligne",
    text: "Nous nous occupons de l'installation et restons disponibles après. Le code est à vous.",
  },
] as const;

/** Options du formulaire de contact. */
export const needTypes = [
  "Automatisation",
  "Logiciel métier / CRM",
  "Plateforme web",
  "Site internet",
  "Application mobile",
  "Autre",
] as const;

export const faq = [
  {
    question: "Combien ça coûte ?",
    answer:
      "Ça dépend de ce qu'il faut construire. Après un premier appel, nous vous envoyons un prix fixe. Une petite automatisation coûte beaucoup moins cher qu'une plateforme complète.",
  },
  {
    question: "Combien de temps ça prend ?",
    answer:
      "Quelques jours pour une automatisation simple, quelques semaines pour un logiciel. Vous avez une première version à tester rapidement.",
  },
  {
    question: "Je n'y connais rien en technique, c'est un problème ?",
    answer:
      "Non. Vous nous expliquez votre travail avec vos mots, on s'occupe du reste. Vous testez l'outil et vous nous dites ce qui ne va pas.",
  },
  {
    question: "Vous travaillez à distance ?",
    answer:
      "Oui, avec des clients partout en France. Nous sommes à Paris si on doit se voir. Nous répondons du lundi au vendredi et le dimanche, de 8 h à 20 h.",
  },
  {
    question: "Qu'est-ce qui se passe après la livraison ?",
    answer:
      "Le code vous appartient. Nous restons disponibles pour corriger un problème ou ajouter quelque chose plus tard.",
  },
] as const;

export const githubRepos = [
  {
    name: "ExtractGrid",
    description: "Relevé bancaire PDF vers Excel.",
    language: "TypeScript",
    url: "https://github.com/danhab05/ExtractGrid",
  },
  {
    name: "ecoledirect",
    description: "Notes et devoirs EcoleDirecte en Python.",
    language: "Python",
    url: "https://github.com/danhab05/ecoledirect",
  },
  {
    name: "pdf2excel",
    description: "Extraire les tableaux d'un PDF.",
    language: "Python",
    url: "https://github.com/danhab05/pdf2excel",
  },
  {
    name: "PdfSplitter",
    description: "Découper des PDF dans le navigateur.",
    language: "TypeScript",
    url: "https://github.com/danhab05/PdfSplitter",
  },
] as const;
