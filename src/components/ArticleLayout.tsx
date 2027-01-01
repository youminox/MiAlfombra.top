import Link from "next/link";
import type { ArticleCardDTO, ArticleData } from "@/lib/types";
import { SUBTYPE_LABELS } from "@/lib/types";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import ReadingProgress from "@/components/ReadingProgress";

function isStaticPriceColumn(header: string, colValues: string[]): boolean {
  const h = (header || "").trim();
  if (/precio|coste|rango\s+orientativo|rango\s+de\s+precio|gama\s+de\s+precio/i.test(h)) {
    return true;
  }
  const currencyHits = colValues.filter((v) => /€|\$/.test(String(v || ""))).length;
  if (currencyHits > 0 && currencyHits >= Math.ceil(colValues.length / 2)) {
    return true;
  }
  return false;
}

function sanitizeTableWithoutPrices(table: ArticleData["comparisonTable"]) {
  if (!table || !table.headers?.length || !table.rows?.length) return null;
  const keepIndices: number[] = [];
  table.headers.forEach((h, idx) => {
    const colValues = table.rows.map((r) => r[idx] || "");
    if (!isStaticPriceColumn(h, colValues)) {
      keepIndices.push(idx);
    }
  });
  if (keepIndices.length === 0) return null;
  return {
    ...table,
    headers: keepIndices.map((i) => table.headers[i]),
    rows: table.rows.map((row) => keepIndices.map((i) => row[i] ?? "")),
  };
}

interface ArticleLayoutProps {
  article: ArticleData;
  related: ArticleCardDTO[];
}

function slugifyHeading(text: string, idx: number): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `seccion-${idx + 1}`
  );
}

export default function ArticleLayout({ article, related }: ArticleLayoutProps) {
  const cluster = getClusterById(article.cluster);
  const isTx = article.type === "transactional";
  const hasPhoto = Boolean(isTx && article.requiresImage && article.image);

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (isTx && article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-recomendados",
      label:
        article.transactionalSubtype === "single-product"
          ? "Ficha técnica y alternativas en Amazon"
          : "Análisis de los mejores modelos en Amazon",
    });
  }
  (article.sections || []).forEach((s, idx) => {
    const id = s.id || slugifyHeading(s.heading, idx);
    tocItems.push({ id, label: s.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.name,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: cluster ? 3 : 2,
          name: article.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: canonicalUrl,
      ...(hasPhoto && article.image ? { image: `${SITE_URL}${article.image}` } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_DOMAIN,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (isTx && article.products && article.products.length >= 2) {
    graph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
        }}
      />

      <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
        <div className="wrap">
          <nav
            aria-label="Ruta de navegación"
            className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c]">{article.primaryKeyword}</span>
          </nav>

          {/* Dual Header Template: Photo Variant (20 tx) vs Clean Editorial Variant (340 articles) */}
          <header
            className={`mt-6 rounded-[2rem] border border-[#100d0c]/15 p-6 sm:p-10 ${
              hasPhoto ? "bg-white/90" : "bg-[#100d0c] text-[#ece0d8]"
            }`}
          >
            <div className={hasPhoto ? "grid items-center gap-8 lg:grid-cols-12" : "max-w-4xl"}>
              <div className={hasPhoto ? "min-w-0 lg:col-span-7" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                        hasPhoto ? "bg-[#100d0c] text-[#ece0d8]" : "bg-[#c8101a] text-white"
                      }`}
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      hasPhoto ? "bg-[#c8101a]/12 text-[#c8101a]" : "bg-white/12 text-[#ece0d8]"
                    }`}
                  >
                    {isTx && article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía Práctica"}
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      hasPhoto ? "text-[#100d0c]/65" : "text-[#ece0d8]/70"
                    }`}
                  >
                    {article.readTime} · Actualizado {article.updatedAt}
                  </span>
                </div>

                <h1
                  className={`mt-5 font-black tracking-[-0.045em] ${
                    hasPhoto ? "text-[#100d0c]" : "text-white"
                  }`}
                  style={{ fontSize: "clamp(32px, 4.4vw, 58px)", lineHeight: 0.98 }}
                >
                  {article.title}
                </h1>

                <p
                  className={`mt-4 text-base leading-relaxed sm:text-lg ${
                    hasPhoto ? "text-[#100d0c]/80" : "text-[#ece0d8]/82"
                  }`}
                >
                  {article.metaDescription}
                </p>

                {article.rugSpecBadge && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {article.rugSpecBadge.dimensionsRange && (
                      <span
                        className={`rounded-xl px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto ? "bg-[#ece0d8] text-[#100d0c]" : "bg-white/10 text-[#ece0d8]"
                        }`}
                      >
                        Medidas: {article.rugSpecBadge.dimensionsRange}
                      </span>
                    )}
                    {article.rugSpecBadge.material && (
                      <span
                        className={`rounded-xl px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto ? "bg-[#0a2a9c]/10 text-[#0a2a9c]" : "bg-[#0a2a9c]/60 text-white"
                        }`}
                      >
                        Fibra: {article.rugSpecBadge.material}
                      </span>
                    )}
                    {article.rugSpecBadge.pileHeightMm && (
                      <span
                        className={`rounded-xl px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto ? "bg-[#c8101a]/10 text-[#c8101a]" : "bg-[#c8101a]/50 text-white"
                        }`}
                      >
                        Altura/Nivel: {article.rugSpecBadge.pileHeightMm}
                      </span>
                    )}
                    {article.rugSpecBadge.careOrBacking && (
                      <span
                        className={`rounded-xl px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto ? "bg-[#f5ede7] text-[#7a4a00]" : "bg-white/12 text-[#ece0d8]"
                        }`}
                      >
                        {article.rugSpecBadge.careOrBacking}
                      </span>
                    )}
                  </div>
                )}

                <p
                  className={`mt-5 text-xs ${
                    hasPhoto ? "text-[#100d0c]/60" : "text-[#ece0d8]/60"
                  }`}
                >
                  Aviso de transparencia: como Afiliado de Amazon, {SITE_DOMAIN} puede percibir una
                  comisión por compras realizadas mediante los enlaces comerciales de esta guía, sin
                  coste adicional para ti.
                </p>
              </div>

              {hasPhoto && article.image && (
                <div className="min-w-0 overflow-hidden rounded-3xl border border-[#100d0c]/12 bg-[#e0d4ce] lg:col-span-5">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="aspect-[3/2] w-full object-cover"
                  />
                </div>
              )}
            </div>
          </header>

          {/* Main 12-col Content Grid */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-10 lg:col-span-8">
              {/* Direct Answer / Verdict Box */}
              <section
                aria-label="Puntos clave y veredicto rápido"
                className="rounded-3xl border-l-4 border-[#c8101a] bg-white p-6 shadow-sm sm:p-8"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  {isTx ? "Veredicto Rápido" : "Respuesta Directa y Puntos Clave"}
                </p>
                <p className="mt-2.5 text-[17px] leading-[1.68] text-[#100d0c]">
                  {article.directAnswer}
                </p>
              </section>

              {/* Comparison Table Above the Fold (Strict Hybrid: static price columns stripped) */}
              {(() => {
                const safeComparison = sanitizeTableWithoutPrices(article.comparisonTable);
                if (!safeComparison || !safeComparison.rows.length) return null;
                return (
                  <section id="tabla-comparativa" className="scroll-mt-28 space-y-4">
                    <h2 className="ravel-h text-3xl sm:text-4xl">
                      {safeComparison.caption || "Tabla comparativa rápida."}
                    </h2>
                    <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
                      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                        <thead className="bg-[#100d0c] text-[#ece0d8]">
                          <tr>
                            {safeComparison.headers.map((h) => (
                              <th key={h} className="px-4 py-3 font-mono text-xs font-bold uppercase">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#100d0c]/10">
                          {safeComparison.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#f7efe9]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 ${
                                    cIdx === 0 ? "font-black text-[#100d0c]" : "text-[#100d0c]/85"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })()}

              {/* Transactional Live Amazon Comparison Block (Cards / Comparison Table toggle + ES Creators API) */}
              {isTx && article.products && article.products.length > 0 && (
                <AmazonLiveComparisonBlock
                  sectionId="modelos-recomendados"
                  heading={
                    article.transactionalSubtype === "single-product"
                      ? "Ficha técnica y alternativas en Amazon."
                      : "Análisis de los mejores modelos en Amazon."
                  }
                  products={article.products}
                  showRank
                />
              )}

              {/* Organic Editorial Sections */}
              {(article.sections || []).map((sec, idx) => {
                const secId = sec.id || slugifyHeading(sec.heading, idx);
                return (
                  <section key={secId} id={secId} className="scroll-mt-28 space-y-4">
                    {sec.level === 3 ? (
                      <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c]">
                        {sec.heading}
                      </h3>
                    ) : (
                      <h2 className="ravel-h text-3xl sm:text-4xl">{sec.heading}</h2>
                    )}

                    {(sec.paragraphs || []).map((p, pIdx) => (
                      <p key={pIdx} className="text-[17px] leading-[1.68] text-[#100d0c]/90">
                        {p}
                      </p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2.5 rounded-3xl border border-[#100d0c]/12 bg-white/85 p-6">
                        {sec.bullets.map((b, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex gap-3 text-[16px] leading-relaxed text-[#100d0c]/88"
                          >
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.callout && (
                      <div className="rounded-3xl border border-[#0a2a9c]/25 bg-[#0a2a9c]/[0.06] p-5">
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                          {sec.callout.label}
                        </p>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-[#100d0c]/90">
                          {sec.callout.text}
                        </p>
                      </div>
                    )}

                    {(() => {
                      const safeSecTable = sanitizeTableWithoutPrices(sec.table);
                      if (!safeSecTable || !safeSecTable.rows.length) return null;
                      return (
                        <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
                          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                            <thead className="bg-[#100d0c] text-[#ece0d8]">
                              <tr>
                                {safeSecTable.headers.map((h) => (
                                  <th
                                    key={h}
                                    className="px-4 py-3 font-mono text-xs font-bold uppercase"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#100d0c]/10">
                              {safeSecTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-[#f7efe9]">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-4 py-3 ${
                                        cIdx === 0
                                          ? "font-black text-[#100d0c]"
                                          : "text-[#100d0c]/85"
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </section>
                );
              })}

              {/* Informational Contextual Live Amazon Products */}
              {!isTx && article.products && article.products.length > 0 && (
                <AmazonLiveComparisonBlock
                  heading="Productos recomendados en Amazon para esta guía."
                  products={article.products}
                  compact
                  showRank={false}
                />
              )}

              {/* Buyer's Guide */}
              {article.buyersGuide && (
                <section
                  id="guia-de-compra"
                  className="scroll-mt-28 rounded-3xl border border-[#100d0c]/15 bg-white p-6 sm:p-8"
                >
                  <h2 className="ravel-h text-3xl sm:text-4xl">{article.buyersGuide.heading}</h2>
                  <div className="mt-4 space-y-4">
                    {(article.buyersGuide.paragraphs || []).map((p, idx) => (
                      <p key={idx} className="text-[17px] leading-[1.68] text-[#100d0c]/90">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {/* FAQs */}
              {article.faqs && article.faqs.length > 0 && (
                <section id="preguntas-frecuentes" className="scroll-mt-28 space-y-4">
                  <h2 className="ravel-h text-3xl sm:text-4xl">Preguntas frecuentes.</h2>
                  <div className="space-y-3">
                    {article.faqs.map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-3xl border border-[#100d0c]/15 bg-white p-5 open:border-[#c8101a]/45"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-black tracking-tight text-[#100d0c]">
                          <span>{faq.question}</span>
                          <span className="shrink-0 font-mono text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* E-E-A-T Editorial Author Box */}
              <section className="rounded-3xl border border-[#100d0c]/15 bg-[#100d0c] p-6 text-[#ece0d8] sm:p-8">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Equipo Editorial y Metodología E-E-A-T
                </p>
                <p className="mt-2 text-lg font-black text-white">
                  Revisado por el equipo técnico de {SITE_DOMAIN} · Responsable:{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="underline decoration-[#c8101a] underline-offset-4 hover:text-[#ff9da2]"
                  >
                    {LEGAL_OWNER.name}
                  </Link>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#ece0d8]/80">
                  Contrastamos gramajes, altura de pelo, certificaciones OEKO-TEX, compatibilidad
                  con suelo radiante (TOG) y potencia de extracción real en marcas líderes de Amazon.{" "}
                  <Link href="/sobre-nosotros/" className="font-bold text-white underline">
                    Ver metodología completa
                  </Link>
                  .
                </p>
              </section>
            </div>

            {/* Sticky Sidebar: TOC + Simulator CTA + Related */}
            <aside className="min-w-0 space-y-6 lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                {tocItems.length > 0 && (
                  <nav
                    aria-label="Tabla de contenidos"
                    className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 shadow-sm"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                      En este artículo
                    </p>
                    <ol className="mt-4 space-y-2.5 text-sm">
                      {tocItems.map((item, idx) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="flex gap-2.5 font-semibold text-[#100d0c]/85 transition-colors hover:text-[#c8101a]"
                          >
                            <span className="font-mono text-xs font-bold text-[#c8101a]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{item.label}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                <div className="rounded-3xl bg-[#100d0c] p-6 text-[#ece0d8]">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                    Simulador Interactivo 2D
                  </p>
                  <p className="mt-2 text-xl font-black tracking-tight text-white">
                    ¿Qué medida exacta encaja en tu estancia?
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#ece0d8]/75">
                    Calcula al centímetro según tu sofá, cama, mesa de comedor o escritorio, con
                    vista cenital a escala y equivalencia en cm y pies.
                  </p>
                  <Link
                    href="/simulador-medidas-alfombra/"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#c8101a] px-5 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  >
                    Abrir Simulador de Medidas →
                  </Link>
                </div>

                {related.length > 0 && (
                  <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                      Guías y Análisis Relacionados
                    </p>
                    <ul className="mt-4 space-y-3">
                      {related.map((rel) => (
                        <li
                          key={rel.slug}
                          className="border-b border-[#100d0c]/10 pb-3 last:border-0 last:pb-0"
                        >
                          <Link
                            href={`/${rel.slug}/`}
                            className="block text-sm font-black leading-snug text-[#100d0c] transition-colors hover:text-[#c8101a]"
                          >
                            {rel.title}
                          </Link>
                          <span className="mt-1 block font-mono text-[11px] text-[#100d0c]/55">
                            {rel.type === "transactional" && rel.transactionalSubtype
                              ? SUBTYPE_LABELS[rel.transactionalSubtype]
                              : "Guía Práctica"}{" "}
                            · {rel.readTime}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
