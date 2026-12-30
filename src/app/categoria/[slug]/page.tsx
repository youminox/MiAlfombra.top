import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ slug: c.id }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const cluster = getClusterById(slug);
  if (!cluster) return { robots: { index: false, follow: false } };

  return {
    title: cluster.name,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/` },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: `${SITE_URL}/categoria/${cluster.id}/`,
      title: cluster.name,
      description: cluster.description,
    },
  };
}

export default async function CategoryPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const cluster = getClusterById(slug);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  return (
    <ClusterHubView
      cluster={cluster}
      title={cluster.name}
      description={cluster.description}
      articles={articles}
      basePath={`/categoria/${cluster.id}/`}
      currentPage={1}
      pageSize={24}
    />
  );
}
