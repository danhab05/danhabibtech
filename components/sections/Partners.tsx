import type { CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import Star from "@/components/Star";
import { partners } from "@/lib/data";
import "./partners.css";

/** L'adresse telle qu'on la lit : sans protocole, sans « www », sans barre finale. */
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Espace insécable, et gluon sans largeur (interdit la coupure là où il est posé). */
const NBSP = "\u00a0";
const JOINER = "\u2060";

/**
 * Coupures de ligne d'une phrase de lib/data.ts (écrite avec des espaces ordinaires) : jamais de « : » en début
 * de ligne, jamais un petit nombre seul en fin de ligne (« 5 agences », « 37 simulateurs » ; à trois chiffres il
 * reste libre, sinon les colonnes étroites se creusent), et le dernier mot reste avec le précédent — pas de mot
 * seul sur la dernière ligne, même s'il porte un trait d'union (« SI-DEP »).
 */
const keepTogether = (text: string) =>
  text
    .replace(/ ([:;!?])/g, `${NBSP}$1`)
    .replace(/(^|\D)(\d{1,2}) (?=\S)/g, `$1$2${NBSP}`)
    .replace(/ (\S+)$/, (_, last: string) => NBSP + last.replace(/-/g, `-${JOINER}`));

/**
 * Les partenaires : qui nous confie ses outils, et ce que nous avons fait pour eux.
 * Un passage calme : quatre noms séparés par des filets, sous un arc d'orbite qui se trace avec le défilement.
 */
export default function Partners() {
  return (
    <section className="partners" aria-labelledby="partners-title">
      <div className="wrap">
        <p className="label" id="partners-title" data-reveal="fade">
          Ils nous font confiance
        </p>

        {/* Le filet-orbite : il entre par le bas de l'écran et finit de se tracer dans le tiers haut. */}
        <div className="partner-orbit" aria-hidden="true" data-scrub="top 95%, top 30%">
          <svg viewBox="0 0 1200 48" preserveAspectRatio="none" fill="none" focusable="false">
            {/* Le haut d'une grande ellipse (rayons 960 × 115) : elle monte vers la droite, comme une orbite inclinée. */}
            <path data-draw pathLength={1} d="M0 47A960 115 0 0 1 1200 13.3" />
          </svg>
        </div>

        <ul className="partner-list">
          {partners.map((pt, i) => {
            // Le nom se coupe entre deux mots pleins : un mot court (« de ») reste avec le mot qui le suit,
            // et l'étoile avec le dernier mot — elle ne passe jamais seule à la ligne.
            const words = pt.name.split(" ");
            const cut = words.length > 2 && words[words.length - 2].length <= 3 ? words.length - 2 : words.length - 1;
            const head = words.slice(0, cut).join(" ");
            const tail = words.slice(cut).join(" ");
            const inner = (
              <>
                {pt.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="partner-logo" src={pt.logo} alt={pt.name} width={280} height={130} />
                ) : (
                  <p className="partner-name">
                    {head && `${head} `}
                    <span className="partner-name-end">
                      {tail}
                      <Star className="partner-star" />
                    </span>
                  </p>
                )}
                <p className="partner-tagline">{pt.tagline}</p>
                <p className="partner-work">{keepTogether(pt.work)}</p>
                {pt.url && (
                  <p className="partner-url">
                    {host(pt.url)}
                    <Arrow to="out" className="partner-arrow" />
                    <span className="sr-only"> (nouvel onglet)</span>
                  </p>
                )}
              </>
            );
            return (
              <li
                key={pt.name}
                data-reveal="rise"
                style={{ "--i": i, "--partner-accent": pt.colors.accent } as CSSProperties}
              >
                {pt.url ? (
                  <a className="partner" href={pt.url} target="_blank" rel="noopener noreferrer">
                    {inner}
                  </a>
                ) : (
                  <div className="partner">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
