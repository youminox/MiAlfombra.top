import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Alfombras | ${SITE_DOMAIN}`,
  description:
    "Explora todas las comparativas activas de alfombras lavables, salón, yute, pelo largo, persas, infantiles, exterior, bases antideslizantes y lava-aspiradoras en Amazon.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage(context: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await context.searchParams;
  const pageNum = Math.max(1, Number(sp.page) || 1);
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      description="Archivo completo de análisis activos y guías técnicas sobre medidas, fibras, combinación de colores, limpieza y mantenimiento textil en español."
      articles={published}
      basePath="/guias/"
      currentPage={pageNum}
      pageSize={24}
    />
  );
}
