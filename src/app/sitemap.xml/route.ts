import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const published = getPublishedArticleIndex();
  const corePaths = [
    "/",
    "/simulador-medidas-alfombra/",
    "/guias/",
    "/carlos-eden-lingan-borja/",
    "/mapa-del-sitio/",
    "/sobre-nosotros/",
    "/aviso-afiliados-amazon/",
    "/politica-de-privacidad/",
    "/terminos-y-condiciones/",
    "/aviso-legal/",
  ];

  const urls = [
    ...corePaths.map((p) => ({ loc: `${SITE_URL}${p}`, lastmod: LAUNCH_DATE_ISO })),
    ...CLUSTERS.map((c) => ({
      loc: `${SITE_URL}/categoria/${c.id}/`,
      lastmod: published
        .filter((a) => a.cluster === c.id)
        .reduce((acc, a) => (a.updatedAt > acc ? a.updatedAt : acc), LAUNCH_DATE_ISO),
    })),
    ...published.map((a) => ({
      loc: `${SITE_URL}/${a.slug}/`,
      lastmod: a.updatedAt || a.releaseAt,
    })),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
