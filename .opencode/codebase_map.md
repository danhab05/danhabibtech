# Carte du code — NovaOr (mise à jour : 23/12/2026, refonte « pilotée par le défilement »)

Site vitrine en Next.js 15 (App Router), React 18, TypeScript, CSS global (pas de Tailwind). Pas de base de données.
Production : https://novaor.fr et https://danhabib.dev (même code, deux marques). Dépôt GitHub `danhab05/danhabibtech`,
déployé par Coolify (application `danhabibtech`, branche `main`). Rien sur Vercel.

## Pages et routes (`app/`)

| Fichier | Rôle |
|---|---|
| `layout.tsx` | polices (`next/font` : Fraunces + Inter), métadonnées, scripts en ligne (marque, drapeau `data-motion`, garde-fou 4 s), en-tête, pied de page, `MotionRoot` |
| `page.tsx` | accueil : Hero, Statement, Partners, Projects, OtherProjects, Services, Method, Faq, Contact + JSON-LD (`lib/home-jsonld.ts`) |
| `projets/[slug]/page.tsx` | les 12 pages projet (statiques), rendues par `components/pages/ProjectPage.tsx` ; métadonnées dans `lib/project-meta.ts` |
| `dan/page.tsx`, `dan/projets/[slug]/page.tsx` | variante « Dan Habib » (titres d'onglet), servie par `middleware.ts` sur danhabib.dev |
| `not-found.tsx` | page 404 |
| `api/contact/route.ts`, `api/contact/email.ts` | envoi du formulaire par Brevo (`BREVO_API_KEY`, expéditeur contact@novaor.fr) |
| `robots.ts`, `sitemap.ts`, `llms.txt/route.ts`, `manifest.ts`, icônes, `opengraph-image.png` | SEO / GEO |
| `globals.css` | jetons (couleurs, tailles, courbes, durées), base, boutons, `.wrap`, page 404 |

## Contenu

`lib/data.ts` porte tout le contenu : `projects` (7 projets phares), `olderProjects` (5), partenaires, services, pile
technique, étapes de la méthode, FAQ, contacts. Les captures sont dans `public/projects/` ; trois anciens projets
utilisent une maquette HTML/CSS (`components/ProjectMockup.tsx`, `components/mock.css`).

## Composants

- `components/site/` : `Header.tsx` (en-tête, menu plein écran sur petit écran), `Footer.tsx`, `site.css`.
- `components/sections/` : une section = un fichier `.tsx` + un fichier `.css` (hero, statement, partners, projects,
  other-projects, services, method, faq, contact). `ProjectCard.tsx` sert aux deux listes de projets.
- `components/pages/ProjectPage.tsx` + `project-page.css` : gabarit des pages projet.
- `components/Contact.tsx` : formulaire (états : envoi, envoyé, erreur), poste vers `/api/contact`.
- `components/Arrow.tsx` (flèches dessinées : les polices du site n'ont pas « → ↗ ↓ »), `components/Star.tsx`
  (étoile à quatre branches), `components/Logo.tsx`.

## Animations (`components/motion/`)

- `engine.ts` : moteur sans React. Écrit `--p` (0 à 1) sur `[data-scrub]`, révèle `[data-reveal]` (→ `[data-in]`),
  découpe les titres (`gsap/SplitText`), défilement amorti (Lenis, pointeur fin seulement), `[data-magnetic]`,
  `[data-cursor]`, `[data-tilt]`, tracés `[data-draw]` (variable `--k` pour les traits à épaisseur constante),
  rideau de transition entre `/` et `/projets/<slug>`. Pas de ScrollTrigger, aucune boucle au repos.
- `motion.css` : règles communes, toutes sous `html[data-motion]`.
- `MotionRoot.tsx` : démarre le moteur (jamais en mouvement réduit), rideau et curseur.
- `Words.tsx` : découpe d'un titre en mots côté serveur (animation CSS sans attendre le JavaScript).
- Mode d'emploi des attributs : `README.md`. Pièges : `tasks/lessons.md`.

## Double marque

`app/layout.tsx` pose `data-brand="dan"` sur `<html>` quand l'hôte est danhabib.dev ; les classes `.brand-novaor` /
`.brand-dan` affichent le bon nom (en-tête, pied de page). `middleware.ts` réécrit danhabib.dev vers `/dan…` (titres
d'onglet) et redirige `/dan` vers `/` ailleurs. Tests : `tests/brand.test.mjs`, `tests/browser/brand.spec.ts`.

## Tests

- `npm test` : tests unitaires (`tests/*.test.mjs`).
- `npm run test:e2e` : Playwright (`tests/browser/*.spec.ts`), deux formats (ordinateur 1440×900, mobile 390×844),
  contre `next start -p 3147`, Chrome local `/usr/bin/google-chrome`. `motion.spec.ts` fixe le contrat des
  animations (réversible, rien au repos, mouvement réduit, sans JavaScript, longueur de page).
- Ne pas lancer `npm run build` pendant `npm run dev` (même dossier `.next`).
