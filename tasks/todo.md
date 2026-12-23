# Refonte « pilotée par le défilement » (style landonorris.com) — 23/12/2026

Demande de Dan (23/12/2026) : refaire le site dans le style du site de Lando Norris.
Six mécaniques demandées : scroll-scrubbing, smooth scroll, tracés SVG qui se dessinent,
text reveal, parallaxe + micro-interactions, transitions de page.
Cette demande remplace la leçon « pas de scroll piloté ni de textes révélés » (voir `tasks/lessons.md`).

## Décisions

- On reprend les mécaniques, pas le design : identité NovaOr (noir, or, étoile et orbites).
- Contenu de `lib/data.ts` inchangé (textes, ordre des projets). Seul ajout : un champ technique `slug`.
- Transitions de page ⇒ nouvelles routes `/projets/[slug]` : 12 pages construites uniquement avec les champs
  existants (aucun chiffre ni affirmation nouvelle). Variante danhabib.dev (`/dan/projets/[slug]`),
  canonical, sitemap et llms.txt mis à jour.
- Double marque : tout moment qui affiche le nom (rideau, pied de page, 404) a sa variante « Dan Habib » ;
  le motif étoile/orbites est commun aux deux domaines.
- Toujours pas de préchargeur. Le hero est lisible dès le premier rendu (animation CSS, sans attendre le JS).
  Contenu complet sans JavaScript et en mouvement réduit.
- Aucune boucle d'animation au repos : rien ne tourne quand on ne défile pas (piège constaté sur assia.school).
- Pile (revue après mesures) : moteur maison `components/motion/engine.ts` + `gsap/SplitText` seul + Lenis.
  Ni cœur de GSAP ni ScrollTrigger : ScrollTrigger laisse 64 appels d'animation par seconde tourner au repos
  et pèse 52 Ko de plus. Le moteur écrit une progression `--p` (0 → 1) sur `[data-scrub]`, le CSS interpole.
  Scènes épinglées en `position: sticky` ; ni canvas ni vidéo.
- Direction « Orbite d'or » : noir chaud, encre ivoire, or en accent seulement ; Fraunces (titres, chiffres,
  italique or) + Inter (texte) ; une seule famille de formes (orbite + étoile à quatre branches) ; des filets
  plutôt que des cartes ; vraies captures en grand ; un panneau « papier » ivoire pour les services ; le nom
  de la marque en très grand dans le pied de page.
- Deux régimes de mouvement, jamais mélangés sur un même élément : lié au défilement (linéaire, réversible)
  ou révélé une fois (courbe qui décélère). Une idée de mouvement par section. Rien ne bouge au repos.
- Budget de longueur : 13 500 px au plus sur ordinateur (15 écrans), 15 500 px sur mobile (pas plus long
  qu'avant). Une seule pile épinglée (les 7 projets phares).
- Tracés SVG : à épaisseur constante, les navigateurs comptent les tirets en pixels d'écran ; le moteur pose
  `--k` sur chaque `[data-draw]` pour que le tracé se dessine juste à toute taille (mesuré le 23/12/2026 sur
  Chrome 154, Firefox 155 et WebKit 26.6 : même comportement).

## Étapes

- [x] Recherche : site de référence (ordinateur, mobile, technique), bonnes pratiques, historique du dépôt.
- [x] Contrat de tests réécrit, rouge d'abord (unitaires + navigateur) — commit `a8be80f`.
- [x] Mesure « avant » : fluidité mobile de la production (60 images/s, CPU bridé ÷4), hauteur de page
      (11 403 px ordinateur, 15 521 px mobile).
- [x] Direction artistique (3 maquettes, choix « Orbite d'or »).
- [x] Socle : tokens, moteur d'animation, primitives, en-tête/menu, curseur, rideau de transition — commit `fecfbf6`.
- [x] Premier écran, phrase de présentation, pied de page, menu mobile.
- [x] Sections : partenaires, projets, autres projets, services, méthode, FAQ, contact (un agent par section).
      En cours le 23/12 à 15 h 20 : six agents au travail, « autres projets » en file d'attente.
- [x] Moteur, pendant ce temps : tracés à épaisseur constante (`--k`), décor qui suit la souris (`data-tilt`),
      révélations calculées sur la position de défilement (l'observateur seul répondait en retard sous
      WebKit), premier écran en paysage sur téléphone, page 404, tests ajoutés (tracé fermé, parallaxe,
      hauteur de page identique avec et sans animation, budget de longueur).
- [x] Revue contradictoire du moteur (mesures, navigation, accessibilité) : lancée le 23/12 à 15 h 05.
- [x] Pages projet, variantes danhabib.dev, SEO (sitemap, canonical, llms.txt, JSON-LD).
- [x] Intégration : lint, build, tests unitaires et navigateur au vert (total attendu vérifié).
- [x] Revue contradictoire (performance mobile, accessibilité, SEO, rendu, Firefox et WebKit) et corrections.
- [x] Mesure « après » : fluidité au défilement (CPU bridé, 344/390/800 px), Lighthouse mobile.
- [ ] PR, fusion, déploiement Coolify, vérification de novaor.fr et danhabib.dev.
- [ ] Docs : `tasks/lessons.md` (fait), README (fait), `.opencode/codebase_map.md` (fait), `vercel.json` retiré (fait) ; reste le coffre.

## Review

Mesuré le 23/12/2026 sur le build de production local (Chrome, Firefox, WebKit ; pas de vrai téléphone).

- Tests : 66/66 navigateur (33 ordinateur, 33 mobile), 7/7 unitaires, lint et build propres.
- Fluidité au doigt, processeur ralenti ÷4, 390 et 344 px : 60 images/s, aucune tâche longue, comme l'ancien site.
- Lighthouse mobile, ancien / nouveau en alternance : performance 80 et 84 / 89 et 79, accessibilité 96 / 97, SEO 100 / 100.
- Reste signalé par Lighthouse : contraste des mots de la phrase de présentation tant que le défilement ne les a pas allumés.
- Corrigé en revue : rideau bloqué sur les liens de section quand l'adresse porte « ?utm_source=… », rideau fermé après un retour arrière pendant un chargement, démarrage deux fois plus lent (mesure des tracés SVG).
- Retour en arrière : annuler la PR de la refonte (une seule fusion).
