import { faq } from "@/lib/data";
import "./faq.css";

/** Questions fréquentes : des <details> natifs, utilisables sans JavaScript. */
export default function Faq() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div className="section-head">
          <p className="label" data-reveal="fade">
            FAQ
          </p>
          <h2 id="faq-title" data-reveal="lines">
            Questions fréquentes
          </h2>
        </div>
        <div className="faq-list">
          {faq.map((item) => (
            <details key={item.question}>
              <summary>
                <span>{item.question}</span>
                <span className="faq-mark" aria-hidden="true" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
