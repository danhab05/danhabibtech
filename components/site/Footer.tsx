import Link from "next/link";
import type { CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import Star from "@/components/Star";
import { SITE } from "@/lib/data";

/** Le nom, lettre par lettre : la seconde partie en italique doré (« Or », « Habib »). */
const NAMES = {
  novaor: [
    { text: "Nova", em: false },
    { text: "Or", em: true },
  ],
  dan: [
    { text: "Dan", em: false },
    { text: "Habib", em: true },
  ],
} as const;

function Wordmark({ brand }: { brand: keyof typeof NAMES }) {
  let rank = 0;
  return (
    <span className={`footer-name brand-${brand}`} aria-hidden="true">
      {NAMES[brand].map((part) => (
        <span className={part.em ? "footer-part em" : "footer-part"} key={part.text}>
          {[...part.text].map((letter) => (
            <span className="footer-letter" style={{ "--i": rank++ } as CSSProperties} key={rank}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * Pied de page commun à toutes les pages : les liens, puis le nom en très grand, traversé par une
 * orbite qui se trace pendant que le pied de page entre à l'écran.
 */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <p className="footer-meta">
            <span className="brand-novaor">NovaOr</span>
            <span className="brand-dan">Dan Habib</span> · Paris · © {new Date().getFullYear()}
          </p>
          <a className="footer-mail" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          <div className="footer-links">
            <a href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <Arrow to="out" />
            </a>
            <a href={SITE.links.github} target="_blank" rel="noopener noreferrer">
              GitHub <Arrow to="out" />
            </a>
            <a href={SITE.links.twitter} target="_blank" rel="noopener noreferrer">
              X <Arrow to="out" />
            </a>
          </div>
        </div>

        <Link
          className="footer-word"
          href="/"
          data-scrub="top 100%, bottom 100%"
        >
          <svg
            className="footer-orbit"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              pathLength={1}
              data-draw
              d="M988 96C930 20 640-14 380 18 150 46-6 120 14 196c22 82 250 112 520 82 250-28 452-104 454-182"
            />
          </svg>
          <Wordmark brand="novaor" />
          <Wordmark brand="dan" />
          <Star className="footer-star" />
          <span className="sr-only">
            <span className="brand-novaor">NovaOr</span>
            <span className="brand-dan">Dan Habib</span>, accueil
          </span>
        </Link>
      </div>
    </footer>
  );
}
