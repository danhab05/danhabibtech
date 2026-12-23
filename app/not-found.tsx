import type { Metadata } from "next";
import Link from "next/link";
import { STAR } from "@/components/Star";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="not-found">
      <svg
        className="not-found-art"
        viewBox="0 0 600 600"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <g transform="rotate(-24 300 300)">
          <ellipse cx="300" cy="300" rx="285" ry="104" />
        </g>
        <g transform="rotate(38 300 300)">
          <ellipse cx="300" cy="300" rx="240" ry="82" />
        </g>
        <g transform="rotate(84 300 300)">
          <ellipse cx="300" cy="300" rx="196" ry="58" />
        </g>
        <path d={STAR} transform="translate(300 300) scale(34)" />
      </svg>
      <div className="wrap">
        <p className="label">Erreur 404</p>
        <h1>Cette page n’existe pas.</h1>
        <p className="lead">L’adresse a peut-être changé. Le reste du site est à un clic.</p>
        <div className="not-found-actions">
          <Link className="btn btn-gold" href="/">
            Retour à l’accueil
          </Link>
          <Link className="btn btn-outline" href="/#projets">
            Voir les projets
          </Link>
        </div>
      </div>
    </main>
  );
}
