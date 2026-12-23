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
- Pile : GSAP (ScrollTrigger, SplitText) + Lenis ; scènes épinglées en `position: sticky` ; ni canvas ni vidéo.

## Étapes

- [ ] Recherche : site de référence (ordinateur, mobile, technique), bonnes pratiques, historique du dépôt.
- [ ] Contrat de tests réécrit, rouge d'abord (unitaires + navigateur).
- [ ] Mesure « avant » : Lighthouse mobile de la production actuelle.
- [ ] Direction artistique et storyboard (3 concepts, jury, synthèse).
- [ ] Socle : tokens, moteur d'animation, primitives, en-tête/menu, curseur, rideau de transition.
- [ ] Sections : hero, partenaires, projets, autres projets, services, méthode, FAQ, contact, pied de page.
- [ ] Pages projet, variantes danhabib.dev, SEO (sitemap, canonical, llms.txt, JSON-LD).
- [ ] Intégration : lint, build, tests unitaires et navigateur au vert (total attendu vérifié).
- [ ] Revue contradictoire (performance mobile, accessibilité, SEO, rendu) et corrections.
- [ ] Mesure « après » : Lighthouse mobile, fluidité au défilement (CPU bridé, 360/390/800 px).
- [ ] PR, fusion, déploiement Coolify, vérification de novaor.fr et danhabib.dev.
- [ ] Docs : `tasks/lessons.md`, README, `.opencode/codebase_map.md`, coffre, mémoire.

## Review

(à remplir à la livraison)
