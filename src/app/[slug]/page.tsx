import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getRelatedPublishedArticles,
  isArticlePublished,
} from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ArticleLayout from "@/components/ArticleLayout";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      title: `Página no encontrada | ${SITE_DOMAIN}`,
      robots: { index: false, follow: false },
    };
  }

  const published = isArticlePublished(article);
  const canonical = `${SITE_URL}/${article.slug}/`;
  const hasPhoto = Boolean(article.type === "transactional" && article.requiresImage && article.image);

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonical,
      title: article.title,
      description: article.metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      ...(hasPhoto && article.image ? { images: [{ url: `${SITE_URL}${article.image}` }] } : {}),
    },
    twitter: {
      card: hasPhoto ? "summary_large_image" : "summary",
      title: article.title,
      description: article.metaDescription,
    },
  };
}

export default async function ArticlePage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = getRelatedPublishedArticles(article, 6);
  return <ArticleLayout article={article} related={related} />;
}
