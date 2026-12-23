import Link from "next/link";
import type { CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import ProjectMockup from "@/components/ProjectMockup";
import Star from "@/components/Star";
import Words from "@/components/motion/Words";
import { allProjects, nextProject, projectName } from "@/lib/data";
import type { Project } from "@/lib/data";
import { projectJsonLd } from "@/lib/project-meta";
import "./project-page.css";

/**
 * Avance des caractères dans la police de titre (classe .display, interlettrage de la page compris),
 * en em, arrondie au-dessus. Un caractère absent de la table compte pour 0,54 em.
 */
const ADVANCE: [chars: string, em: number][] = [
  [" .,:;'’", 0.17],
  ["ijlîï!", 0.22],
  ["ftI-", 0.3],
  ["rJ1", 0.36],
  ["sz/", 0.39],
  ["cçeéèêëx7?", 0.44],
  ["aàâvyg3", 0.47],
  ["bdhknopqôuùû245689F", 0.52],
  ["0EZÉÈPB", 0.59],
  ["ARÀCÇX%€", 0.64],
  ["KUG&wDN", 0.7],
  ["OQH—", 0.73],
  ["MmW", 0.84],
];

/** Largeur d'un texte composé dans la police de titre, en em (majorée de quelques centièmes). */
const em = (text: string) =>
  [...text].reduce(
    (sum, char) => sum + (ADVANCE.find(([chars]) => chars.includes(char))?.[1] ?? 0.54),
    0,
  );

/**
 * Place que prend un nom sur une ligne (--w1) et sur deux (--w2 : la plus longue des deux lignes, coupées
 * au meilleur espace). La feuille en déduit le corps du texte : un nom long remplit la largeur de l'écran
 * sans jamais être coupé au milieu d'un mot.
 */
const fit = (text: string) => {
  const words = text.split(" ");
  const halves = words
    .slice(1)
    .map((_, i) =>
      Math.max(em(words.slice(0, i + 1).join(" ")), em(words.slice(i + 1).join(" "))),
    );
  const line = em(text);
  return {
    "--w1": (line * 1.03).toFixed(2),
    "--w2": (Math.min(line, ...halves) * 1.03).toFixed(2),
  } as CSSProperties;
};

/**
 * Le chiffre et son orbite : largeur du texte (--wf), largeur du cadre de l'orbite (--wb : le texte et
 * ses marges — les mêmes que dans la feuille —, 2,6 em au moins) et longueur du tracé une fois étiré à
 * ce cadre, haut de 1,64 em (--ring, majorée de 2 à 5 %) : c'est le tiret qui sert à le tracer à l'arrivée.
 */
const ring = (text: string) => {
  const width = em(text);
  const box = Math.max(width + 2 * Math.max(0.5, width * 0.2), 2.6);
  return {
    "--wf": width.toFixed(2),
    "--wb": box.toFixed(2),
    "--ring": ((2.4 * box + 1.65) * 1.02).toFixed(2),
  } as CSSProperties;
};

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Espaces insécables du français, posées à l'affichage : un nombre reste avec ce qui le suit
 * (« 52 000 appartements »), et une ligne ne commence jamais par « : », « ; », « ! », « ? » ou « » ».
 */
const typo = (text: string) =>
  text
    .replace(/(\d) (?=\S)/g, "$1\u00a0")
    .replace(/ ([:;!?»])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0");

/**
 * Page d'un projet. Elle dit ce que dit lib/data.ts, rien de plus :
 * pour qui, le chiffre, le résumé, le point de départ, les fonctionnalités, les technologies.
 */
export default function ProjectPage({ project: p }: { project: Project }) {
  const name = projectName(p);
  const next = nextProject(p);
  const nextName = projectName(next);
  const external = p.link?.includes("github.com") ? "Voir sur GitHub" : "Voir en ligne";
  // La phrase commence par « Avant, » : ce mot porte l'accent de la marque (italique doré).
  const before = /^(Avant,?)\s+(.+)$/.exec(p.before);

  return (
    <main id="content" tabIndex={-1} className={`pp tint-${p.id}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(p)) }}
      />

      <header className="pp-hero" data-intro>
        <div className="wrap pp-hero-inner">
          <div className="pp-top">
            <Link className="pp-back" href="/#projets">
              <Arrow to="left" />
              <span>Tous les projets</span>
            </Link>
            <p className="pp-rank" aria-hidden="true">
              {two(allProjects.indexOf(p) + 1)} / {two(allProjects.length)}
            </p>
          </div>

          <p className="label pp-meta">
            <span>
              {p.sector}
              {p.year && (
                <>
                  {" · "}
                  <time>{p.year}</time>
                </>
              )}
            </span>
          </p>

          <h1 className="pp-title display" style={fit(name)}>
            <Words text={name} />
          </h1>

          <div className="pp-lower">
            {p.name && <p className="pp-subtitle">{typo(p.title)}</p>}
            <p className="pp-gain">
              <strong className="pp-figure display" style={ring(p.gain)}>
                {p.gain}
                {/* Le même trait que l'orbite du premier écran : un tour et un peu plus, au crayon. */}
                <svg
                  className="pp-ring"
                  viewBox="0 0 400 150"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M318 22C262 4 150 2 82 22 24 39-4 76 20 106c26 32 120 42 208 34 84-8 160-34 166-74 5-33-52-58-134-62-58-3-112 3-152 14" />
                </svg>
              </strong>
              <span className="pp-gain-label">{typo(p.gainLabel)}</span>
            </p>
          </div>
        </div>
      </header>

      {/* La capture en scène : elle part réduite et basse, et se cale à sa taille avec le défilement. */}
      <div className="pp-stage">
        <div className={p.screenshot ? "pp-panel" : "pp-panel pp-panel-drawn"} data-scrub="hero">
          <svg
            className="pp-orbits"
            viewBox="0 0 1200 1200"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <g transform="rotate(-16 600 600)">
              <path
                className="pp-orbit pp-orbit-a"
                pathLength={1}
                data-draw
                d="M30 600a570 250 0 1 0 1140 0a570 250 0 1 0-1140 0"
              />
            </g>
            <g transform="rotate(22 600 600)">
              <path
                className="pp-orbit pp-orbit-b"
                pathLength={1}
                data-draw
                d="M100 600a500 190 0 1 1 1000 0a500 190 0 1 1-1000 0"
              />
            </g>
          </svg>
          <Star className="pp-spark" />
          <div className="pp-shot">
            <ProjectMockup id={p.id} screenshot={p.screenshot} />
          </div>
        </div>
      </div>

      <div className="wrap pp-body">
        <section className="pp-block pp-block-summary" aria-labelledby="pp-h-summary">
          <h2 className="label pp-label" id="pp-h-summary" data-reveal="fade">
            Le projet
          </h2>
          <p className="project-summary pp-summary" data-reveal="rise">
            {typo(p.summary)}
          </p>
        </section>

        <div className="pp-sheet">
          <i className="pp-rule" aria-hidden="true" data-reveal="rule" />

          <section className="pp-block pp-block-before" aria-labelledby="pp-h-before">
            <h2 className="label pp-label" id="pp-h-before" data-reveal="fade">
              Le point de départ
            </h2>
            <p className="pp-before" data-reveal="rise">
              {before ? (
                <>
                  <span className="em">{before[1]}</span> {typo(before[2])}
                </>
              ) : (
                typo(p.before)
              )}
            </p>
          </section>

          <section className="pp-block pp-block-features" aria-labelledby="pp-h-features">
            <h2 className="label pp-label" id="pp-h-features" data-reveal="fade">
              Fonctionnalités
            </h2>
            <ul className="pp-features">
              {p.features.map((feature, i) => (
                <li key={feature} data-reveal="rise" style={{ "--i": i } as CSSProperties}>
                  <span className="pp-num" aria-hidden="true">
                    {two(i + 1)}
                  </span>
                  <span>{typo(feature)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="pp-block pp-block-tech" aria-labelledby="pp-h-tech">
            <h2 className="label pp-label" id="pp-h-tech" data-reveal="fade">
              Technologies
            </h2>
            <div className="pp-tech-body" data-reveal="rise">
              <ul className="pp-tech">
                {p.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              {p.link && (
                <a
                  className="btn btn-gold pp-link"
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${external} : ${name} (nouvel onglet)`}
                  data-magnetic
                >
                  <span>{external}</span>
                  <Arrow to="out" />
                </a>
              )}
            </div>
          </section>
        </div>
      </div>

      <nav className="pp-next" aria-label="Suite">
        <Link
          className={`pp-next-link tint-${next.id}`}
          href={`/projets/${next.slug}`}
          data-cursor="view"
          data-cursor-label="Voir"
        >
          <span className="wrap pp-next-inner">
            <span className="label pp-next-label" data-reveal="fade">
              Projet suivant
            </span>
            <strong className="pp-next-name display" style={fit(nextName)} data-reveal="lines">
              {nextName}
            </strong>
            <span className="pp-next-arrow" aria-hidden="true" data-reveal="fade">
              <span className="pp-next-disc">
                <Arrow to="right" />
              </span>
            </span>
          </span>
        </Link>
        <div className="wrap pp-foot" data-reveal="fade">
          <Link className="link pp-foot-link" href="/#projets">
            <Arrow to="left" />
            <span>Tous les projets</span>
          </Link>
          <Link className="link pp-foot-link" href="/#contact">
            <span>Parler de mon besoin</span>
            <Arrow to="right" />
          </Link>
        </div>
      </nav>
    </main>
  );
}
