import type { CSSProperties } from "react";
import { processSteps } from "@/lib/data";
import "./method.css";

/** La méthode en quatre étapes, reliées par un fil qui se trace au défilement. */
export default function Method() {
  return (
    <section className="method" id="methode" aria-labelledby="methode-title">
      <div className="wrap">
        <div className="section-head">
          <p className="label" data-reveal="fade">
            Méthode
          </p>
          <h2 id="methode-title" data-reveal="lines">
            Comment ça se passe
          </h2>
        </div>
        <ol className="steps">
          {processSteps.map((step, i) => (
            <li key={step.title} style={{ "--i": i } as CSSProperties}>
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
