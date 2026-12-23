import Link from "next/link";
import Logo from "@/components/Logo";
import { SITE } from "@/lib/data";

/** Pied de page commun à toutes les pages. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link className="logo" href="/" aria-label="Accueil">
          <span className="brand-novaor">
            <Logo height={96} />
          </span>
          <span className="brand-dan">Dan Habib</span>
        </Link>
        <p className="footer-meta">
          <span className="brand-novaor">NovaOr</span>
          <span className="brand-dan">Dan Habib</span> · Paris · © {new Date().getFullYear()}
        </p>
        <div className="footer-links">
          <a href={SITE.links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={SITE.links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={SITE.links.twitter} target="_blank" rel="noopener noreferrer">
            X
          </a>
        </div>
      </div>
    </footer>
  );
}
