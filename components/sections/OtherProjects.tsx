import Link from "next/link";
import Arrow from "@/components/Arrow";
import ProjectMockup from "@/components/ProjectMockup";
import { githubRepos, olderProjects, projectName, projects } from "@/lib/data";
import "./other-projects.css";

/**
 * Les autres projets, en liste : une ligne par projet, sous un filet qui se trace à l'entrée.
 * La capture glisse un peu dans son cadre pendant le défilement (voir other-projects.css).
 * Puis les dépôts open source, repliés.
 */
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
                className="project-card older-item"
                id={`p-${p.id}`}
                aria-labelledby={`t-${p.id}`}
                key={p.id}
              >
                <span className="older-rule" aria-hidden="true" data-reveal="rule" />
                <div className="older-row" data-reveal="rise">
                  <p className="older-meta">
                    <span className="older-num">
                      {String(projects.length + i + 1).padStart(2, "0")}
                    </span>
                    <span className="older-sector">{p.sector}</span>
                  </p>
                  <div className="older-heading">
                    <h3 id={`t-${p.id}`}>{name}</h3>
                    {p.name && <p>{p.title}</p>}
                  </div>
                  <p className="older-gain">
                    <strong className="serif">{p.gain}</strong> <span>{p.gainLabel}</span>
                  </p>
                  <div className="older-visual" data-scrub="view">
                    <ProjectMockup id={p.id} screenshot={p.screenshot} />
                  </div>
                  {/* Le lien couvre toute la ligne. */}
                  <Link
                    className="older-open"
                    href={`/projets/${p.slug}`}
                    aria-label={`Voir le projet ${name}`}
                    data-cursor="view"
                    data-cursor-label="Voir"
                  >
                    <Arrow to="right" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <details className="open-source" data-reveal="fade">
          <summary>
            <span>Nos autres projets open source</span>
            <span className="open-source-mark" aria-hidden="true" />
          </summary>
          <ul>
            {githubRepos.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  <strong>
                    {r.name} <Arrow to="out" />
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
