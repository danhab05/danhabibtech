"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { STAR } from "@/components/Star";
import { SITE } from "@/lib/data";
import "./site.css";

const LINKS = [
  { href: "/#projets", label: "Projets" },
  { href: "/#services", label: "Services" },
  { href: "/#methode", label: "Méthode" },
  { href: "/#faq", label: "FAQ" },
] as const;

/**
 * En-tête commun à toutes les pages. Sur novaor.fr il montre le logo NovaOr, sur danhabib.dev
 * le nom « Dan Habib » (voir le script de marque dans app/layout.tsx).
 * Petit écran : un bouton ouvre le menu plein écran. Sans JavaScript, les liens restent affichés.
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const html = document.documentElement;
    html.toggleAttribute("data-menu", open);
    // Menu ouvert : le reste de la page sort du parcours clavier et des lecteurs d'écran.
    const outside = document.querySelectorAll<HTMLElement>("#content, .footer");
    outside.forEach((el) => (el.inert = open));
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.removeAttribute("data-menu");
      // Pendant une transition de page, c'est le rideau qui tient la page inerte.
      if (!html.hasAttribute("data-transition")) outside.forEach((el) => (el.inert = false));
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="topbar" data-open={open ? "" : undefined}>
      <div className="topbar-inner">
        <Link href="/" className="logo" onClick={close}>
          <span className="brand-novaor">
            <Logo height={48} />
          </span>
          <span className="brand-dan">Dan Habib</span>
          <span className="sr-only">, accueil</span>
        </Link>
        <nav className="topnav" aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link className="btn btn-small topbar-cta" href="/#contact" data-magnetic onClick={close}>
          <span>Contact</span>
        </Link>
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>
      <div className="menu" id="menu" aria-hidden={!open} data-lenis-prevent>
        <nav className="menu-nav" aria-label="Menu">
          {[...LINKS, { href: "/#contact", label: "Contact" }].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={close}
              tabIndex={open ? undefined : -1}
              style={{ "--i": i } as React.CSSProperties}
            >
              <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
        <p className="menu-foot">
          Paris et à distance
          <a href={`mailto:${SITE.email}`} tabIndex={open ? undefined : -1}>
            {SITE.email}
          </a>
        </p>
        <svg
          className="menu-art"
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <g transform="rotate(-24 200 200)">
            <ellipse cx="200" cy="200" rx="190" ry="70" />
          </g>
          <g transform="rotate(38 200 200)">
            <ellipse cx="200" cy="200" rx="160" ry="54" />
          </g>
          <path d={STAR} transform="translate(200 200) scale(30)" />
        </svg>
      </div>
    </header>
  );
}
