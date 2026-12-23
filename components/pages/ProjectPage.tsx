import Link from "next/link";
import type { CSSProperties } from "react";
import ProjectMockup from "@/components/ProjectMockup";
import Words from "@/components/motion/Words";
import { nextProject, projectName } from "@/lib/data";
import type { Project } from "@/lib/data";
import { projectJsonLd } from "@/lib/project-meta";
import "./project-page.css";

/**
 * Page d'un projet. Elle dit ce que dit lib/data.ts, rien de plus :
 * pour qui, le chiffre, le résumé, le point de départ, les fonctionnalités, les technologies.
 */
export default function ProjectPage({ project: p }: { project: Project }) {
  const name = projectName(p);
  const next = nextProject(p);
  const external = p.link?.includes("github.com") ? "Voir sur GitHub" : "Voir en ligne";
  return (
    <main id="content" tabIndex={-1} className={`pp tint-${p.id}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(p)) }}
      />

      <header className="pp-hero" data-intro>
        <div className="wrap pp-hero-inner">
          <Link className="pp-back" href="/#projets">
            <span aria-hidden="true">←</span> Tous les projets
          </Link>
          <p className="label pp-meta">
            {p.sector}
            {p.year && (
              <>
                {" "}
                · <time>{p.year}</time>
              </>
            )}
          </p>
          <h1 className="pp-title">
            <Words text={name} />
          </h1>
          {p.name && <p className="pp-subtitle">{p.title}</p>}
          <p className="pp-gain">
            <strong>{p.gain}</strong>
            <span>{p.gainLabel}</span>
          </p>
        </div>
      </header>

      <div className="wrap pp-visual" data-scrub="enter">
        <ProjectMockup id={p.id} screenshot={p.screenshot} />
      </div>

      <div className="wrap pp-body">
        <section className="pp-block pp-summary" aria-labelledby="pp-summary">
          <h2 className="label" id="pp-summary">
            Le projet
          </h2>
          <p data-reveal="lines">{p.summary}</p>
        </section>

        <section className="pp-block pp-before" aria-labelledby="pp-before">
          <h2 className="label" id="pp-before">
            Le point de départ
          </h2>
          <p data-reveal="lines">{p.before}</p>
        </section>

        <section className="pp-block pp-features" aria-labelledby="pp-features">
          <h2 className="label" id="pp-features">
            Fonctionnalités
          </h2>
          <ul>
            {p.features.map((f, i) => (
              <li key={f} data-reveal="rise" style={{ "--i": i } as CSSProperties}>
                {f}
              </li>
            ))}
          </ul>
        </section>

        <section className="pp-block pp-tech" aria-labelledby="pp-tech">
          <h2 className="label" id="pp-tech">
            Technologies
          </h2>
          <ul>
            {p.technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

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
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      <nav className="pp-next" aria-label="Suite">
        <Link
          className="pp-next-link"
          href={`/projets/${next.slug}`}
          data-cursor="view"
          data-cursor-label="Voir"
        >
          <span className="label">Projet suivant</span>
          <strong>{projectName(next)}</strong>
          <span className="pp-next-arrow" aria-hidden="true">
            →
          </span>
        </Link>
        <div className="wrap pp-next-foot">
          <Link className="link" href="/#projets">
            Tous les projets
          </Link>
          <Link className="link" href="/#contact">
            Parler de mon besoin
          </Link>
        </div>
      </nav>
    </main>
  );
}
