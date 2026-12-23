import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectPage from "@/components/pages/ProjectPage";
import { projectBySlug } from "@/lib/data";
import { projectMetadata, projectParams } from "@/lib/project-meta";

type Props = { params: Promise<{ slug: string }> };

/** Une page par projet de lib/data.ts ; toute autre adresse répond 404. */
export const dynamicParams = false;
export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return projectMetadata((await params).slug, "NovaOr");
}

export default async function Page({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  return <ProjectPage project={project} />;
}
