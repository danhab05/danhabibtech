import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import "@/components/motion/motion.css";
import "@/components/mock.css";
import MotionRoot from "@/components/motion/MotionRoot";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

/** Sérif italique des mots mis en avant dans les titres. */
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#121315",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://novaor.fr"),
  title: {
    default: "NovaOr — Automatisation & développement sur-mesure à Paris",
    template: "%s | NovaOr",
  },
  description:
    "Automatisation, assistants IA, intégrations et développement sur-mesure pour les entreprises. NovaOr, studio de développement à Paris : CRM immobilier, plateformes, factures vers Excel, robots de publication. Réponse sous 24 h.",
  keywords: [
    "NovaOr",
    "Nova Or",
    "novaor",
    "NovaOr Paris",
    "Dan Habib",
    "développeur fullstack Paris",
    "développeur freelance Paris",
    "automatisation processus métier",
    "web scraping France",
    "développeur Python Paris",
    "Next.js",
    "Flutter",
    "outils internes sur-mesure",
    "API REST",
    "Docker",
    "agent IA entreprise",
    "assistant IA sur-mesure",
    "chatbot WhatsApp entreprise",
    "intégration CRM API",
    "automatisation PME",
  ],
  authors: [{ name: "NovaOr", url: "https://novaor.fr" }],
  creator: "NovaOr",
  publisher: "NovaOr",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "NovaOr — Automatisation & développement sur-mesure",
    description:
      "Automatisation, assistants IA, intégrations et applications sur-mesure pour les entreprises. Paris, remote partout en France.",
    url: "https://novaor.fr",
    siteName: "NovaOr",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NovaOr — Automatisation & développement sur-mesure",
    description:
      "Automatisation, assistants IA et développement sur-mesure. Paris · Remote.",
    creator: "@DanHabib05",
    site: "@DanHabib05",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${sans.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sur danhabib.dev, l'en-tête affiche « Dan Habib » : posé avant le rendu, sans clignotement. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(/(^|\\.)danhabib\\.dev$/.test(location.hostname))document.documentElement.dataset.brand="dan"`,
          }}
        />
        {/* Animations : le drapeau est posé avant le premier rendu, sauf en mouvement réduit.
            Garde-fou : si l'application ne démarre pas, il retombe et tout le contenu s'affiche. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(d){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.dataset.motion="on";setTimeout(function(){if(d.dataset.motion==="on")delete d.dataset.motion},4000)})(document.documentElement)`,
          }}
        />
        {/* Sans JavaScript, le bouton de menu ne peut rien ouvrir : les liens restent affichés. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html: `.menu-toggle{display:none}.topnav{display:flex}`,
            }}
          />
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#content">
          Aller au contenu
        </a>
        <Header />
        {children}
        <Footer />
        <MotionRoot />
      </body>
    </html>
  );
}
