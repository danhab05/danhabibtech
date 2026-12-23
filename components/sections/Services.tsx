import type { CSSProperties } from "react";
import { services, stack } from "@/lib/data";
import "./services.css";

/** Les technologies, en une phrase ; une espace insécable retient la dernière : jamais un mot seul sur la dernière ligne. */
const STACK_LINE = `${stack.slice(0, -1).join(", ")},\u00a0${stack[stack.length - 1]}.`;

/**
 * Ce que nous faisons, et avec quelles technologies : le passage clair de la page.
 * Un panneau de papier ivoire posé sur le noir, dont les bords haut et bas sont bombés
 * puis s'aplatissent avec le défilement (voir services.css).
 */
export default function Services() {
  return (
    <section className="services-section on-paper" id="services" aria-labelledby="services-title">
      {/* Bord haut : calotte de papier logée dans la marge du panneau, côté section précédente ; aplatie quand le bord est à 40 % de l'écran. */}
      <div
        className="services-arc services-arc-top"
        aria-hidden="true"
        data-scrub="top 100%, center 40%"
      />
      <div className="wrap services-inner">
        <div className="section-head">
          <p className="label" data-reveal="fade">
            Services
          </p>
          <h2 id="services-title" data-reveal="lines">
            Ce que nous pouvons faire <span className="em">pour vous</span>
          </h2>
        </div>
        <ul className="services">
          {services.map((s, i) => (
            // Rang dans la ligne (deux colonnes) : la cellule de droite suit celle de gauche.
            <li key={s.title} style={{ "--i": i % 2 } as CSSProperties}>
              <span className="service-rule" aria-hidden="true" data-reveal="rule" />
              <div className="service-body" data-reveal="rise">
                <span className="service-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="services-stack">
          <span className="services-stack-rule" aria-hidden="true" data-reveal="rule" />
          <span className="label" data-reveal="fade">
            Avec
          </span>{" "}
          <span className="services-stack-list serif" data-reveal="rise">
            {STACK_LINE}
          </span>
        </p>
      </div>
      {/* Bord bas : la même calotte, vers le bas, dans la marge côté section suivante ; aplatie quand le bord est à 35 % de l'écran. */}
      <div
        className="services-arc services-arc-bottom"
        aria-hidden="true"
        data-scrub="center 100%, center 35%"
      />
    </section>
  );
}
