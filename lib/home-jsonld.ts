import { SITE, faq, olderProjects, projects, services } from "@/lib/data";
import { projectUrl } from "@/lib/project-meta";

/** Données structurées de la page d'accueil (un seul bloc JSON-LD). */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE.url}/#person`,
      name: "Dan Habib",
      alternateName: ["danhab05"],
      worksFor: { "@id": `${SITE.url}/#organization` },
      url: SITE.url,
      email: `mailto:${SITE.email}`,
      image: `${SITE.url}/opengraph-image`,
      jobTitle: SITE.jobTitle,
      description: SITE.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Paris",
        addressCountry: "FR",
      },
      sameAs: [SITE.links.linkedin, SITE.links.github, SITE.links.twitter],
      knowsAbout: [
        "Python",
        "Next.js",
        "TypeScript",
        "Automatisation de processus",
        "Web scraping",
        "Docker",
        "Flutter",
        "API REST",
        "Flask",
        "Django",
        "MySQL",
        "Rust",
        "Go",
      ],
      hasOccupation: {
        "@type": "Occupation",
        name: "Développeur Fullstack & Automatisation",
        occupationLocation: {
          "@type": "City",
          name: "Paris",
        },
        skills:
          "Automatisation de processus métier, web scraping, développement web fullstack, outils internes, APIs REST",
      },
      makesOffer: services.map((s) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: s.title,
          description: s.text,
          areaServed: "FR",
          provider: { "@id": `${SITE.url}/#organization` },
        },
      })),
    },
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organization`,
      name: SITE.brand,
      url: SITE.url,
      email: `mailto:${SITE.email}`,
      logo: `${SITE.url}/icon.png`,
      description: SITE.description,
      founder: { "@id": `${SITE.url}/#person` },
      sameAs: [SITE.links.linkedin, SITE.links.github, SITE.links.twitter],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: "NovaOr",
      description: SITE.description,
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE.url}/#organization` },
      copyrightHolder: { "@id": `${SITE.url}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE.url}/#page`,
      url: SITE.url,
      name: "NovaOr — Automatisation & développement sur-mesure à Paris",
      isPartOf: { "@id": `${SITE.url}/#website` },
      about: { "@id": `${SITE.url}/#organization` },
      mainEntity: { "@id": `${SITE.url}/#organization` },
      inLanguage: "fr-FR",
      primaryImageOfPage: `${SITE.url}/opengraph-image`,
    },
    {
      "@type": "ItemList",
      "@id": `${SITE.url}/#projets`,
      name: "Projets NovaOr",
      itemListElement: [...projects, ...olderProjects].map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: p.name ? `${p.name} — ${p.title}` : p.title,
          description: p.summary,
          // La page du projet sur ce site ; le site du produit, quand il existe, est cité à part.
          url: projectUrl(p),
          ...(p.link ? { sameAs: p.link } : {}),
          ...(p.year ? { dateCreated: p.year } : {}),
          keywords: p.technologies.join(", "),
          author: { "@id": `${SITE.url}/#organization` },
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}/#faq`,
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};
