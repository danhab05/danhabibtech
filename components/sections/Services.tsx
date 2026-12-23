import type { CSSProperties } from "react";
import { services, stack } from "@/lib/data";
import "./services.css";

/** Ce que nous faisons, et avec quelles technologies. */
export default function Services() {
  return (
    <section className="services-section" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head">
          <p className="label" data-reveal="fade">
            Services
          </p>
          <h2 id="services-title" data-reveal="lines">
            Ce que nous pouvons faire pour vous
          </h2>
        </div>
        <ul className="services">
          {services.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as CSSProperties}>
              <span className="service-rule" aria-hidden="true" data-reveal="rule" />
              <span className="service-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
        <p className="stack">
          <span>Avec</span> {stack.join(", ")}.
        </p>
      </div>
    </section>
  );
}
