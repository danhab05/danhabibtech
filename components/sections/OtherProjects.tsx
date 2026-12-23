import Link from "next/link";
import type { CSSProperties } from "react";
import ProjectMockup from "@/components/ProjectMockup";
import { githubRepos, olderProjects, projectName, projects } from "@/lib/data";
import "./other-projects.css";

/** Les autres projets (format compact) et les dépôts open source. */
export default function OtherProjects() {
  return (
    <section className="older" aria-labelledby="autres-title">
      <div className="wrap">
        <div className="section-head">
          <p className="label" data-reveal="fade">
            Et aussi
          </p>
          <h2 id="autres-title" data-reveal="lines">
            Nos autres projets
          </h2>
        </div>
        <div className="older-list">
          {olderProjects.map((p, i) => {
            const name = projectName(p);
            return (
              <article
                className={`project-card compact tint-${p.id}`}
                id={`p-${p.id}`}
                aria-labelledby={`t-${p.id}`}
                style={{ "--i": i } as CSSProperties}
                key={p.id}
              >
                <p className="project-meta">
                  <span className="project-num">
                    {String(projects.length + i + 1).padStart(2, "0")}
                  </span>
                  <span className="project-sector">{p.sector}</span>
                </p>
                <h3 id={`t-${p.id}`} className="project-name">
                  {p.name ?? p.title}
                  {p.name && <small>{p.title}</small>}
                </h3>
                <p className="project-gain">
                  <strong>{p.gain}</strong>
                  <span>{p.gainLabel}</span>
                </p>
                <div className="project-visual">
                  <ProjectMockup id={p.id} screenshot={p.screenshot} />
                </div>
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
              </article>
            );
          })}
        </div>
        <details className="open-source">
          <summary>
            <span>Nos autres projets open source</span>
            <span className="open-source-mark" aria-hidden="true" />
          </summary>
          <ul>
            {githubRepos.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  <strong>
                    {r.name} <span aria-hidden="true">↗</span>
                  </strong>
                  <span>{r.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
