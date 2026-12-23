import type { Metadata } from "next";
import { SITE, allProjects, projectBySlug, projectName } from "@/lib/data";
import type { Project } from "@/lib/data";

/** Titre d'onglet d'un projet, sans la marque : « BLG Immobilier — Site d'immobilier neuf ». */
export const projectTitle = (p: Project) =>
  p.name ? `${p.name} — ${p.title}` : p.title;

export const projectUrl = (p: Project) => `${SITE.url}/projets/${p.slug}`;

export const projectParams = () => allProjects.map((p) => ({ slug: p.slug }));

/**
 * Métadonnées d'une page projet. La page existe sous deux adresses internes
 * (/projets/x pour novaor.fr, /dan/projets/x pour danhabib.dev) : seule la signature
 * du titre change, l'adresse canonique reste celle de novaor.fr.
 */
export function projectMetadata(slug: string, brand: "NovaOr" | "Dan Habib"): Metadata {
  const p = projectBySlug(slug);
  if (!p) return {};
  const title = projectTitle(p);
  const image = p.screenshot
    ? [{ url: p.screenshot.src, width: 1200, height: 750, alt: `Capture de ${projectName(p)}` }]
    : undefined;
  return {
    title: brand === "NovaOr" ? title : { absolute: `${title} | ${brand}` },
    description: p.summary,
    alternates: { canonical: `/projets/${p.slug}` },
    openGraph: {
      title,
      description: p.summary,
      url: projectUrl(p),
      siteName: "NovaOr",
      locale: "fr_FR",
      type: "article",
      ...(image ? { images: image } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: p.summary,
      creator: "@DanHabib05",
      site: "@DanHabib05",
    },
  };
}

/** Données structurées d'une page projet : la réalisation et son fil d'Ariane. */
export function projectJsonLd(p: Project) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${projectUrl(p)}#projet`,
        name: projectTitle(p),
        description: p.summary,
        url: projectUrl(p),
        ...(p.link ? { sameAs: p.link } : {}),
        ...(p.year ? { dateCreated: p.year } : {}),
        ...(p.screenshot ? { image: `${SITE.url}${p.screenshot.src}` } : {}),
        keywords: p.technologies.join(", "),
        audience: { "@type": "Audience", audienceType: p.sector },
        inLanguage: "fr-FR",
        author: { "@id": `${SITE.url}/#organization` },
        isPartOf: { "@id": `${SITE.url}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE.url}/` },
          { "@type": "ListItem", position: 2, name: "Projets", item: `${SITE.url}/#projets` },
          { "@type": "ListItem", position: 3, name: projectName(p), item: projectUrl(p) },
        ],
      },
    ],
  };
}
