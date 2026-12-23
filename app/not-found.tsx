import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="not-found">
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
