import Link from "next/link";
import Arrow from "@/components/Arrow";
import ProjectMockup from "@/components/ProjectMockup";
import { projectName } from "@/lib/data";
import type { Project } from "@/lib/data";

/**
 * L'orbite qui entoure le chiffre : le même trait que celle du premier écran,
 * un tour et un peu plus, comme un coup de crayon qui ne se referme pas tout à fait.
 */
const ORBIT =
  "M318 22C262 4 150 2 82 22 24 39-4 76 20 106c26 32 120 42 208 34 84-8 160-34 166-74 5-33-52-58-134-62-58-3-112 3-152 14";

/**
 * Feuille d'un projet phare sur la page d'accueil : l'essentiel (pour qui, quoi, le chiffre, la capture).
 * Le détail (résumé, « avant », fonctionnalités, technologies) est sur la page du projet.
 *
 * Deux progressions au défilement, sur deux éléments :
 * - la feuille (`stack`) : collée sous l'en-tête, elle recule pendant que la suivante la recouvre ;
 * - son contenu (`project-sheet`) : l'arrivée, terminée avant que la feuille se colle
 *   (la capture se cale dans sa fenêtre, l'orbite se trace autour du chiffre).
 */
export default function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const num = String(index + 1).padStart(2, "0");
  const name = projectName(p);
  const github = p.link?.includes("github.com");
  return (
    <article
      className={`project-card tint-${p.id}`}
      id={`p-${p.id}`}
      aria-labelledby={`t-${p.id}`}
      data-sticky
      data-measure
      data-scrub="stack"
    >
      <div className="project-sheet" data-scrub="top 100%, top 22%">
        <p className="project-meta">
          <span className="project-num">{num}</span>
          <span className="project-sector">{p.sector}</span>
          {p.year && <time className="project-year">{p.year}</time>}
        </p>

        <div className="project-heading">
          <h3 id={`t-${p.id}`} className="project-name">
            {name}
          </h3>
          {p.name && <p className="project-title">{p.title}</p>}
        </div>

        <div className="project-visual">
          <ProjectMockup id={p.id} screenshot={p.screenshot} />
        </div>

        <p className="project-gain">
          <strong className="project-figure display">
            {p.gain}
            <svg
              className="project-orbit"
              viewBox="0 0 400 150"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path data-draw pathLength={1} d={ORBIT} />
            </svg>
          </strong>{" "}
          <span className="project-gain-label">{p.gainLabel}</span>
        </p>

        <div className="project-actions">
          {/* Le seul lien vers la page du projet : il couvre toute la feuille, son libellé reste en bas à gauche. */}
          <Link
            className="project-open"
            href={`/projets/${p.slug}`}
            aria-label={`Voir le projet ${name}`}
            data-cursor="view"
            data-cursor-label="Voir"
          >
            <span className="project-open-label">
              Voir le projet
              <Arrow to="right" className="project-open-arrow" />
            </span>
          </Link>
          {p.link && (
            <a
              className="project-link link"
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${github ? "Voir sur GitHub" : "Voir en ligne"} : ${name} (nouvel onglet)`}
            >
              {github ? "GitHub" : "En ligne"}
              <Arrow to="out" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
