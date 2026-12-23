# NovaOr

Site de NovaOr (studio de Dan Habib) : logiciels sur mesure et automatisations. Le même site sert deux domaines :
novaor.fr (marque « NovaOr ») et danhabib.dev (marque « Dan Habib »).

## Design

Refonte du 23/12/2026, « pilotée par le défilement » : noir chaud, encre ivoire, or en accent. Titres en Fraunces
(avec un italique or pour l'emphase), texte en Inter, via `next/font`. Une seule famille de formes : l'orbite et
l'étoile à quatre branches du logo. Les projets sont montrés avec de vraies captures (`public/projects/`) ou, pour
trois anciens projets, une maquette dessinée en HTML/CSS (`components/ProjectMockup.tsx`).

Les six mécaniques du site :

| Mécanique | Où |
|---|---|
| Défilement synchronisé (réversible) | premier écran, phrase de présentation, pile des projets phares, panneau des services, pied de page |
| Défilement amorti | Lenis, sur ordinateur seulement (au doigt, le défilement reste celui du téléphone) |
| Tracés SVG qui se dessinent | orbites du premier écran, arcs des sections, chemin de la méthode, boucle du pied de page |
| Titres révélés | chaque titre sort d'un masque, ligne par ligne, à son entrée dans l'écran |
| Parallaxe et micro-interactions | captures des projets, boutons magnétiques, curseur « Voir », motif du premier écran qui suit la souris |
| Transitions de page | rideau or entre l'accueil et les pages projet (`/projets/<slug>`) |

Garde-fous, tous sous test : pas de préchargeur ; le titre du premier écran est lisible dès le premier rendu ;
la page est complète sans JavaScript et en « mouvement réduit » ; rien ne s'anime quand on ne défile pas.

## Animations : comment ça marche

Tout passe par `components/motion/` :

- `engine.ts` : le moteur, sans React. Il écrit une progression `--p` (de 0 à 1) sur chaque `[data-scrub]` selon sa
  position à l'écran ; le CSS en déduit `transform`, `opacity`, `clip-path` ou `stroke-dashoffset`. L'état est une
  fonction du défilement : on remonte, tout se rejoue à l'envers. Il gère aussi les révélations (`[data-reveal]` →
  `[data-in]`), la découpe des titres (`gsap/SplitText`, seule partie de GSAP embarquée), le défilement amorti
  (Lenis), les boutons magnétiques (`[data-magnetic]`), le curseur (`[data-cursor]`), le décor qui suit la souris
  (`[data-tilt]`) et le rideau de transition.
- `motion.css` : les règles communes. Tout est écrit sous `html[data-motion]` : sans cet attribut, la page est
  immobile et complète.
- `MotionRoot.tsx` : monté une fois dans `app/layout.tsx`, il démarre le moteur (jamais en mouvement réduit).
- `Words.tsx` : découpe un titre en mots côté serveur, pour l'animer en CSS sans attendre le JavaScript.

Attributs utilisables dans une section :

| Attribut | Effet |
|---|---|
| `data-scrub="view"` (ou `enter`, `in`, `exit`, `center`, `hero`, `pin`, `stack`, `page`, ou `"top 80%, bottom 20%"`) | pose `--p` sur l'élément |
| `data-draw` sur un `<path pathLength="1">` | le tracé se dessine avec `--p` (ou `--draw`) de son ancêtre |
| `data-reveal="lines"` (ou `words`, `chars`, `fade`, `rise`, `clip`, `rule`) | révélé une fois à l'entrée dans l'écran ; `--d` pour un délai |
| `data-pin` + `data-pin-sticky`, `data-sticky` | scène épinglée en `position: sticky` |
| `data-magnetic`, `data-cursor="view"` + `data-cursor-label`, `data-tilt` | micro-interactions, sur ordinateur seulement |

Règles : jamais `data-reveal` et `data-scrub` sur le même élément ; pas de transition CSS sur une propriété pilotée
par le défilement ; un seul décalage d'ancre (`scroll-padding-top` sur `<html>`). Les pièges rencontrés sont dans
`tasks/lessons.md`.

## Stack et contenu

Next.js 15 App Router, React 18, TypeScript, CSS global (pas de Tailwind). `lib/data.ts` porte tout le contenu
(projets, partenaires, services, méthode, FAQ, contacts) : les pages n'affichent rien d'autre. `app/page.tsx`
assemble l'accueil à partir de `components/sections/` ; `app/projets/[slug]/page.tsx` sert les 12 pages projet
(`components/pages/ProjectPage.tsx`). `middleware.ts` sert la variante « Dan Habib » (`app/dan/…`) sur
danhabib.dev.

Le formulaire de contact (`components/Contact.tsx`) est envoyé par `app/api/contact/route.ts` via Brevo
(expéditeur contact@novaor.fr) ; il faut la variable `BREVO_API_KEY`. L'adresse directe reste accessible sans
JavaScript.

Metadata, canonical, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml` et `llms.txt` sont générés par `app/`.

## Développement et vérification

```bash
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run start -- --port 3147
npm run test:e2e
```

Les tests navigateur (`tests/browser/`) se lancent contre le build de production (`next start`, port 3147), avec
Chrome installé à `/usr/bin/google-chrome` (variable `CHROME_PATH` pour un autre chemin). Deux formats : ordinateur
1440×900 et mobile 390×844. Ne pas lancer `npm run build` pendant que `npm run dev` tourne : les deux écrivent dans
`.next`.

## Mise en ligne

Coolify (application `danhabibtech`) déploie la branche `main` à chaque push. Rien n'est déployé sur Vercel.
