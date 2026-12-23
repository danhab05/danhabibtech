import type { MetadataRoute } from "next";
import { allProjects } from "@/lib/data";
import { projectUrl } from "@/lib/project-meta";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    {
      url: "https://novaor.fr/",
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...allProjects.map((p) => ({
      url: projectUrl(p),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
