import type { CSSProperties } from "react";
import Star from "@/components/Star";
import { processSteps } from "@/lib/data";
import "./method.css";

/**
 * L'orbite qui relie les étapes sur grand écran : un arc d'une grande ellipse dont le sommet est juste après
 * la dernière colonne. Elle part de la première étoile, passe par les trois suivantes et sort par le bord droit
 * de l'écran (`to` : assez loin pour un écran de 2 560 px de large).
 * Repère du tracé : 1000 × 100, posé sur la piste (toute sa largeur ; hauteur = un dixième de cette largeur).
 * Une colonne mesure 250 : chaque étoile est à `from` du bord gauche de la sienne.
 */
const ORBIT = { cx: 1060, cy: 152, rx: 1120, ry: 150, from: 8, to: 1350 } as const;
const COLUMN = 250;

const orbitY = (x: number) =>
  ORBIT.cy - ORBIT.ry * Math.sqrt(1 - ((x - ORBIT.cx) / ORBIT.rx) ** 2);

/** Longueur de l'arc, de son départ jusqu'à l'abscisse x (somme de petites cordes). */
const orbitLength = (x: number) => {
  const pieces = 400;
  const step = (x - ORBIT.from) / pieces;
  let length = 0;
  for (let k = 0; k < pieces; k++) {
    const a = ORBIT.from + step * k;
    length += Math.hypot(step, orbitY(a + step) - orbitY(a));
  }
  return length;
};

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** Typographie : un nombre ne se sépare pas du mot qui le suit (« 30 minutes »). */
const keepNumbers = (text: string) => text.replace(/(\d) (?=\S)/g, "$1\u00a0");

const ORBIT_PATH = `M${ORBIT.from} ${round(orbitY(ORBIT.from), 2)}A${ORBIT.rx} ${ORBIT.ry} 0 0 1 ${ORBIT.to} ${round(orbitY(ORBIT.to), 2)}`;

/** Pour chaque étape : la hauteur de son étoile sur l'arc (0 à 100) et la part du tracé déjà dessinée quand le trait l'atteint. */
const STARS = processSteps.map((_, i) => {
  const x = ORBIT.from + i * COLUMN;
  return { y: round(orbitY(x), 2), at: round(orbitLength(x) / orbitLength(ORBIT.to), 4) };
});

/**
 * La méthode en quatre étapes, reliées par un tracé qui se dessine au défilement : une orbite qui traverse
 * l'écran sur ordinateur, un fil qui descend le long du bord gauche sur téléphone et tablette.
 * Les étoiles s'allument une à une quand le trait les atteint. Sans animation, tout est tracé et allumé.
 */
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

        <div
          className="method-track"
          data-scrub="top 85%, bottom 70%"
          style={{ "--from": ORBIT.from / 10 } as CSSProperties}
        >
          <svg
            className="method-orbit"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path className="method-ghost" d={ORBIT_PATH} />
            <path className="method-line" d={ORBIT_PATH} pathLength={1} data-draw />
          </svg>

          <ol className="steps" role="list">
            {processSteps.map((step, i) => (
              <li
                className="method-step"
                key={step.title}
                style={{ "--i": i, "--y": STARS[i].y, "--s": STARS[i].at } as CSSProperties}
              >
                {i < processSteps.length - 1 && (
                  <svg className="method-rail" fill="none" aria-hidden="true" focusable="false">
                    <line className="method-ghost" x1="50%" y1="0" x2="50%" y2="100%" />
                    <line className="method-line" x1="50%" y1="0" x2="50%" y2="100%" pathLength={1} data-draw />
                  </svg>
                )}
                <Star className="method-star" />
                <div className="method-body" data-reveal="rise">
                  <span className="method-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{keepNumbers(step.text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
