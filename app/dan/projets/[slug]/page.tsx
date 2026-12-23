import type { Metadata } from "next";
import { projectMetadata, projectParams } from "@/lib/project-meta";

/** Variante servie sur danhabib.dev (voir middleware.ts) : même page, titre signé « Dan Habib ». */
export { default } from "../../../projets/[slug]/page";

export const dynamicParams = false;
export const generateStaticParams = projectParams;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  return projectMetadata((await params).slug, "Dan Habib");
}
