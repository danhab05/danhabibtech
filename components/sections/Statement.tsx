import type { CSSProperties } from "react";
import "./statement.css";

/**
 * La phrase de présentation, en grand : les mots s'allument un à un avec le défilement,
 * et s'éteignent si on remonte. Sans animation, la phrase est simplement affichée.
 */
const TEXT =
  "Logiciels sur mesure et automatisations pour les entreprises, aux côtés de partenaires reconnus qui nous confient leurs outils.";
const EM = new Set(["sur", "mesure", "partenaires", "reconnus"]);

export default function Statement() {
  const words = TEXT.split(" ");
  return (
    <section className="statement" aria-label="Présentation">
      <div
        className="wrap statement-inner"
        data-scrub="top 78%, bottom 58%"
        style={{ "--n": words.length } as CSSProperties}
      >
        <svg className="statement-arc" viewBox="0 0 1200 400" fill="none" aria-hidden="true" focusable="false">
          <path pathLength={1} data-draw d="M-40 372C210 96 640-34 1240 46" />
        </svg>
        <p className="statement-text serif">
          {words.map((word, i) => (
            <span key={i}>
              <span
                className={EM.has(word.replace(/[.,;:!?]+$/, "")) ? "sw em" : "sw"}
                style={{ "--i": i } as CSSProperties}
              >
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
