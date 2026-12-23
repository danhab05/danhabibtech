import type { CSSProperties } from "react";
import { faq } from "@/lib/data";
import "./faq.css";

/**
 * Questions fréquentes : un passage calme, sans mouvement lié au défilement.
 * Des <details> natifs (utilisables sans JavaScript) ; chaque ligne monte à son tour à l'entrée dans l'écran.
 */
export default function Faq() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div className="section-head faq-head">
          <p className="label" data-reveal="fade">
            FAQ
          </p>
          <h2 id="faq-title" data-reveal="lines">
            Questions fréquentes
          </h2>
        </div>
        <div className="faq-list">
          {faq.map((item, i) => (
            <details
              className="faq-item"
              key={item.question}
              data-reveal="rise"
              style={{ "--i": i } as CSSProperties}
            >
              <summary className="faq-question">
                <span className="faq-question-text">{item.question}</span>
                {/* Deux traits fins : « + » fermé, « × » ouvert. */}
                <span className="faq-mark" aria-hidden="true" />
              </summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
