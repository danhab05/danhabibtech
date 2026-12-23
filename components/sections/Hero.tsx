import Link from "next/link";
import type { CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import Words from "@/components/motion/Words";
import { STAR } from "@/components/Star";
import "./hero.css";

/**
 * Le titre, découpé en demi-lignes : trois lignes sur grand écran, six sur téléphone.
 * Chaque demi-ligne garde ses mots ensemble ; le rang sert à la cascade d'entrée.
 */
const LINES: [string, string][] = [
  ["Nous créons", "les outils"],
  ["qui font", "le travail"],
  ["répétitif", "à votre place."],
];

/** Premier écran : le titre, lisible tout de suite, et le motif du logo (orbites et étoile). */
export default function Hero() {
  let rank = 0;
  return (
    <section className="hero" id="accueil" aria-labelledby="hero-title" data-intro>
      {/* Orbites du logo : deux se tracent à l'arrivée, les autres au fil du défilement. Sur ordinateur,
          le motif suit légèrement le pointeur (data-tilt). */}
      <div className="hero-art" aria-hidden="true" data-scrub="hero" data-tilt>
        <svg className="hero-orbits" viewBox="0 0 1200 1200" fill="none" focusable="false">
          <g transform="rotate(-24 600 600)">
            <path
              className="orbit orbit-a"
              pathLength={1}
              d="M70 600a530 196 0 1 0 1060 0a530 196 0 1 0-1060 0"
            />
          </g>
          <g transform="rotate(-78 600 600)">
            <path
              className="orbit orbit-c"
              pathLength={1}
              d="M330 600a270 92 0 1 0 540 0a270 92 0 1 0-540 0"
            />
          </g>
          <g transform="rotate(34 600 600)">
            <path
              className="orbit orbit-b"
              pathLength={1}
              data-draw
              d="M150 600a450 150 0 1 1 900 0a450 150 0 1 1-900 0"
            />
          </g>
          <g transform="rotate(82 600 600)">
            <path
              className="orbit orbit-d"
              pathLength={1}
              data-draw
              d="M40 600a560 236 0 1 1 1120 0a560 236 0 1 1-1120 0"
            />
          </g>
          <g className="hero-sparks">
            <path d={STAR} transform="translate(1046 392) scale(26)" style={{ "--i": 0 } as CSSProperties} />
            <path d={STAR} transform="translate(236 838) scale(18)" style={{ "--i": 1 } as CSSProperties} />
            <path d={STAR} transform="translate(330 268) scale(12)" style={{ "--i": 2 } as CSSProperties} />
            <path d={STAR} transform="translate(905 905) scale(10)" style={{ "--i": 3 } as CSSProperties} />
          </g>
        </svg>
        {/* L'étoile a son propre calque : elle suit le pointeur dans l'autre sens que les orbites (profondeur). */}
        <svg className="hero-star-layer" viewBox="0 0 1200 1200" focusable="false">
          <path className="hero-star" d={STAR} transform="translate(600 600) scale(54)" />
        </svg>
      </div>

      <div className="wrap hero-inner">
        <p className="label hero-kicker">Studio de développement · Paris</p>

        <h1 id="hero-title" className="hero-title" data-scrub="hero">
          {LINES.map(([a, b], l) => {
            const first = rank;
            rank += a.split(" ").length;
            const second = rank;
            rank += b.split(" ").length;
            const ringed = a === "répétitif";
            return (
              <span className={`hero-line hero-line-${l + 1}`} key={a}>
                <span className={ringed ? "hl hl-ringed" : "hl"}>
                  <Words text={a} em={["répétitif"]} start={first} />
                  {ringed && (
                    <svg
                      className="hero-ring"
                      viewBox="0 0 400 150"
                      preserveAspectRatio="none"
                      fill="none"
                      aria-hidden="true"
                      focusable="false"
                    >
                      {/* Un tour et un peu plus, comme un trait de crayon qui ne se referme pas tout à fait. */}
                      <path
                        pathLength={1}
                        d="M318 22C262 4 150 2 82 22 24 39-4 76 20 106c26 32 120 42 208 34 84-8 160-34 166-74 5-33-52-58-134-62-58-3-112 3-152 14"
                      />
                    </svg>
                  )}
                </span>{" "}
                <span className="hl">
                  <Words text={b} start={second} />
                </span>
                {l < LINES.length - 1 ? " " : null}
              </span>
            );
          })}
        </h1>

        <div className="hero-foot" data-scrub="hero">
          <div className="hero-actions">
            <Link className="btn btn-gold" href="/#projets" data-magnetic>
              <span>Explorer nos projets</span>
              <Arrow to="down" className="btn-arrow" />
            </Link>
            <Link className="btn btn-outline" href="/#contact" data-magnetic>
              <span>Parler de mon besoin</span>
            </Link>
          </div>
        </div>
      </div>
      <p className="hero-scroll" aria-hidden="true" data-scrub="hero">
        <span>Défiler</span>
        <i />
      </p>
    </section>
  );
}
