import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return CLUSTERS.flatMap((c) => [
    { slug: c.id, page: "2" },
    { slug: c.id, page: "3" },
  ]);
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string; page: string }>;
}): Promise<Metadata> {
  const { slug, page } = await context.params;
  const cluster = getClusterById(slug);
  const pageNum = Number(page);
  if (!cluster || !Number.isInteger(pageNum) || pageNum < 2) {
    return { robots: { index: false, follow: false } };
  }
  return {
    title: `${cluster.shortName} — Página ${pageNum}`,
    description: `${cluster.description} (Página ${pageNum}).`,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/pagina/${pageNum}/` },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPaginatedPage(context: {
  params: Promise<{ slug: string; page: string }>;
}) {
  const { slug, page } = await context.params;
  const cluster = getClusterById(slug);
  const pageNum = Number(page);
  if (!cluster || !Number.isInteger(pageNum) || pageNum < 2) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / 24));
  if (pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      cluster={cluster}
      title={cluster.name}
      description={cluster.description}
      articles={articles}
      basePath={`/categoria/${cluster.id}/`}
      currentPage={pageNum}
      pageSize={24}
    />
  );
}
