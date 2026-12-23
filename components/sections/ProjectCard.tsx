import Link from "next/link";
import type { CSSProperties } from "react";
import ProjectMockup from "@/components/ProjectMockup";
import { projectName } from "@/lib/data";
import type { Project } from "@/lib/data";

/**
 * Carte d'un projet sur la page d'accueil : l'essentiel (pour qui, quoi, le chiffre, un aperçu).
 * Le détail (résumé, « avant », fonctionnalités, technologies) est sur la page du projet.
 */
export default function ProjectCard({
  project: p,
  index,
  compact = false,
}: {
  project: Project;
  index: number;
  compact?: boolean;
}) {
  const num = String(index + 1).padStart(2, "0");
  const name = projectName(p);
  return (
    <article
      className={`project-card tint-${p.id}${compact ? " compact" : ""}`}
      id={`p-${p.id}`}
      aria-labelledby={`t-${p.id}`}
      style={{ "--i": index } as CSSProperties}
    >
      <div className="project-text">
        <p className="project-meta">
          <span className="project-num">{num}</span>
          <span className="project-sector">{p.sector}</span>
          {p.year && <time className="project-year">{p.year}</time>}
        </p>
        <h3 id={`t-${p.id}`} className="project-name">
          {p.name ?? p.title}
          {p.name && <small>{p.title}</small>}
        </h3>
        <p className="project-gain">
          <strong>{p.gain}</strong>
          <span>{p.gainLabel}</span>
        </p>
        <div className="project-foot">
          <Link
            className="project-open"
            href={`/projets/${p.slug}`}
            aria-label={`Voir le projet ${name}`}
            data-cursor="view"
            data-cursor-label="Voir"
          >
            <span>Voir le projet</span>
            <span className="project-open-arrow" aria-hidden="true">
              →
            </span>
          </Link>
          {p.link && (
            <a
              className="project-link"
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.link.includes("github.com") ? "Voir sur GitHub" : "Voir en ligne"} : ${name} (nouvel onglet)`}
            >
              {p.link.includes("github.com") ? "GitHub" : "En ligne"}{" "}
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <div className="project-visual">
        <ProjectMockup id={p.id} screenshot={p.screenshot} />
      </div>
    </article>
  );
}
