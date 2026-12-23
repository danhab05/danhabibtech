import ProjectCard from "./ProjectCard";
import { projects } from "@/lib/data";
import "./projects.css";

/**
 * Les projets phares : une pile de grandes feuilles. Chaque feuille se colle sous l'en-tête
 * et la suivante vient la recouvrir (voir projects.css) ; sans animation, elles se suivent simplement.
 */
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

        {/* Les feuilles restent sœurs, dans un bloc ordinaire : c'est ce qui leur permet de se recouvrir. */}
        <div className="project-list">
          {projects.map((p, i) => (
            <ProjectCard project={p} index={i} key={p.id} />
          ))}
        </div>
      </div>
    </section>
  );
}
