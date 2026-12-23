import ProjectCard from "./ProjectCard";
import { githubRepos, olderProjects, projects } from "@/lib/data";
import "./projects.css";

/** Les projets phares (pile de cartes), puis les autres projets et l'open source. */
export default function Projects() {
  return (
    <section className="projects" id="projets" aria-labelledby="projets-title">
      <div className="wrap">
        <div className="section-head projects-head">
          <p className="label" data-reveal="fade">
            Projets
          </p>
          <h2 id="projets-title" data-reveal="lines">
            Ce que nous avons construit
          </h2>
        </div>

        <div className="project-list">
          {projects.map((p, i) => (
            <ProjectCard project={p} index={i} key={p.id} />
          ))}
        </div>

        <div className="older">
          <div className="section-head">
            <p className="label" data-reveal="fade">
              Et aussi
            </p>
            <h2 data-reveal="lines">Nos autres projets</h2>
          </div>
          <div className="older-grid">
            {olderProjects.map((p, i) => (
              <ProjectCard project={p} index={projects.length + i} compact key={p.id} />
            ))}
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
      </div>
    </section>
  );
}
