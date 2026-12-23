import Link from "next/link";
import Words from "@/components/motion/Words";
import "./hero.css";

/** Premier écran : le titre, lisible tout de suite, et le motif du logo (orbites et étoile). */
export default function Hero() {
  return (
    <section className="hero" id="accueil" aria-labelledby="hero-title" data-intro>
      <div className="hero-art" aria-hidden="true" data-scrub="hero">
        <svg viewBox="0 0 1200 1200" fill="none">
          <g className="hero-orbits">
            <path
              className="orbit orbit-a"
              pathLength={1}
              d="M90 600a510 190 0 1 0 1020 0a510 190 0 1 0-1020 0"
              transform="rotate(-24 600 600)"
            />
            <path
              className="orbit orbit-b"
              pathLength={1}
              d="M180 600a420 150 0 1 0 840 0a420 150 0 1 0-840 0"
              transform="rotate(38 600 600)"
            />
            <path
              className="orbit orbit-c"
              pathLength={1}
              d="M300 600a300 300 0 1 0 600 0a300 300 0 1 0-600 0"
            />
          </g>
          <path
            className="hero-star"
            d="M600 470c6 86 44 124 130 130-86 6-124 44-130 130-6-86-44-124-130-130 86-6 124-44 130-130Z"
          />
          <g className="hero-sparks">
            <path d="M1052 372c2 24 12 34 36 36-24 2-34 12-36 36-2-24-12-34-36-36 24-2 34-12 36-36Z" />
            <path d="M228 846c1.500 18 9 25.500 27 27-18 1.500-25.500 9-27 27-1.500-18-9-25.500-27-27 18-1.500 25.500-9 27-27Z" />
            <path d="M318 262c1 12 6 17 18 18-12 1-17 6-18 18-1-12-6-17-18-18 12-1 17-6 18-18Z" />
          </g>
        </svg>
      </div>

      <div className="wrap hero-inner">
        <p className="label hero-kicker">Studio de développement · Paris</p>
        <h1 id="hero-title" className="hero-title">
          <Words
            text="Nous créons les outils qui font le travail répétitif à votre place."
            em={["travail", "répétitif"]}
          />
        </h1>
        <div className="hero-foot">
          <p className="lead hero-lead">
            Logiciels sur mesure et automatisations pour les entreprises, aux côtés de partenaires
            reconnus qui nous confient leurs outils.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-gold" href="/#projets" data-magnetic>
              <span>Explorer nos projets</span>
              <span className="btn-arrow" aria-hidden="true">
                ↓
              </span>
            </Link>
            <Link className="btn btn-outline" href="/#contact" data-magnetic>
              <span>Parler de mon besoin</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
