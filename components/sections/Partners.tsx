import type { CSSProperties } from "react";
import { partners } from "@/lib/data";
import "./partners.css";

/** Les partenaires : qui nous confie ses outils, et ce que nous avons fait pour eux. */
export default function Partners() {
  return (
    <section className="partners" aria-labelledby="partners-title">
      <div className="wrap">
        <p className="label" id="partners-title" data-reveal="fade">
          Ils nous font confiance
        </p>
        <ul className="partner-list">
          {partners.map((pt, i) => {
            const inner = (
              <>
                {pt.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="partner-logo"
                    src={pt.logo}
                    alt={`Logo ${pt.name}`}
                    width={280}
                    height={130}
                  />
                ) : (
                  <span
                    className="partner-wordmark"
                    aria-label={pt.name}
                    style={
                      {
                        "--pbg": pt.colors.bg,
                        "--paccent": pt.colors.accent,
                      } as CSSProperties
                    }
                  >
                    <b>{pt.name}</b>
                    <small>{pt.tagline}</small>
                  </span>
                )}
                <span className="partner-work">
                  {pt.work}
                  {pt.url && (
                    <em>
                      {pt.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}{" "}
                      <span aria-hidden="true">↗</span>
                    </em>
                  )}
                </span>
              </>
            );
            return (
              <li key={pt.name} data-reveal="rise" style={{ "--i": i } as CSSProperties}>
                {pt.url ? (
                  <a
                    className="partner-card"
                    href={pt.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="partner-card">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
