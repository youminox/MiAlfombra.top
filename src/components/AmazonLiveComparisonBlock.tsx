"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTagUrl,
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatFetchedAtEs,
  type LiveAmazonItem,
  type LiveAmazonVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
  sectionId?: string;
  compact?: boolean;
  showRank?: boolean;
}

interface ResolvedProductState {
  liveItem: LiveAmazonItem | null;
  alternatives: LiveAmazonItem[];
  variations: LiveAmazonVariation[];
  variationDimensions: string[];
}

export default function AmazonLiveComparisonBlock({
  products,
  heading,
  sectionId,
  compact = false,
  showRank = true,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [loading, setLoading] = useState(false);
  const [resolvedMap, setResolvedMap] = useState<Record<string, ResolvedProductState>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const productsKey = useMemo(
    () => products.map((p) => `${p.name}|${p.asinES || ""}|${p.queryES || ""}`).join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setResolvedMap({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    (async () => {
      const asins = products.map((p) => p.asinES).filter(Boolean) as string[];
      const searchQueries = products
        .filter((p) => !p.asinES && p.queryES)
        .map((p) => p.queryES);
      const firstAsin = asins[0] || null;

      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: firstAsin,
        country: "ES",
      });

      if (cancelled) return;

      const nextMap: Record<string, ResolvedProductState> = {};
      const outOfStockAsinProducts: ArticleProduct[] = [];
      const variationCandidates: { productName: string; asin: string }[] = [];

      for (const prod of products) {
        const cleanAsin = prod.asinES?.trim().toUpperCase();
        const searchHits = prod.queryES ? bundle.searches[prod.queryES.trim().replace(/\s+/g, " ")] || [] : [];

        let liveItem: LiveAmazonItem | null = null;
        if (cleanAsin && bundle.items[cleanAsin]) {
          liveItem = bundle.items[cleanAsin];
        } else if (searchHits.length > 0) {
          liveItem = searchHits.find((it) => it.in_stock && !it.is_out_of_stock) || searchHits[0];
        }

        const alternatives = searchHits.filter(
          (it) => it.in_stock && !it.is_out_of_stock && it.asin !== liveItem?.asin
        );

        const initialVars =
          cleanAsin && cleanAsin === firstAsin ? bundle.variations : [];
        const initialDims =
          cleanAsin && cleanAsin === firstAsin ? bundle.dimensions : [];

        nextMap[prod.name] = {
          liveItem,
          alternatives,
          variations: initialVars,
          variationDimensions: initialDims,
        };

        if (liveItem?.is_out_of_stock && alternatives.length === 0 && prod.queryES) {
          outOfStockAsinProducts.push(prod);
        }

        if (
          !compact &&
          liveItem?.asin &&
          initialVars.length === 0 &&
          variationCandidates.length < 2
        ) {
          variationCandidates.push({ productName: prod.name, asin: liveItem.asin });
        }
      }

      setResolvedMap(nextMap);
      setLoading(false);

      // Follow-up in background: out-of-stock alternatives (if matched by ASIN) & GetVariations for top resolved items
      const extraTasks: Promise<void>[] = [];

      for (const prod of outOfStockAsinProducts.slice(0, 3)) {
        extraTasks.push(
          fetchAmazonSearch(prod.queryES, 3, "ES").then((alts) => {
            if (cancelled || alts.length === 0) return;
            setResolvedMap((prev) => {
              const cur = prev[prod.name];
              if (!cur) return prev;
              return {
                ...prev,
                [prod.name]: {
                  ...cur,
                  alternatives: alts.filter(
                    (it) => it.in_stock && !it.is_out_of_stock && it.asin !== cur.liveItem?.asin
                  ),
                },
              };
            });
          })
        );
      }

      for (const cand of variationCandidates) {
        extraTasks.push(
          fetchAmazonVariations(cand.asin, "ES").then((vRes) => {
            if (cancelled || vRes.variations.length <= 1) return;
            setResolvedMap((prev) => {
              const cur = prev[cand.productName];
              if (!cur) return prev;
              return {
                ...prev,
                [cand.productName]: {
                  ...cur,
                  variations: vRes.variations,
                  variationDimensions: vRes.dimensions,
                },
              };
            });
          })
        );
      }

      if (extraTasks.length > 0) {
        await Promise.allSettled(extraTasks);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [region, productsKey, compact, products]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    let latest: string | null = null;
    for (const st of Object.values(resolvedMap)) {
      if (st.liveItem?.price_display && st.liveItem?.fetched_at) {
        if (!latest || st.liveItem.fetched_at > latest) {
          latest = st.liveItem.fetched_at;
        }
      }
    }
    return formatFetchedAtEs(latest);
  }, [region, resolvedMap]);

  if (!products || products.length === 0) return null;

  return (
    <section id={sectionId} className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="ravel-h text-3xl sm:text-4xl">{heading}</h2>
          {region === "ES" && latestFetchedAt && (
            <p className="mt-1.5 font-mono text-[11px] font-semibold text-[#100d0c]/60">
              Catálogo sincronizado con Amazon.es · Actualizado {latestFetchedAt}
            </p>
          )}
        </div>

        {products.length >= 2 && (
          <div
            role="tablist"
            aria-label="Modo de visualización de comparativa"
            className="inline-flex items-center rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-black shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        )}
      </div>

      {viewMode === "cards" ? (
        <div className={compact ? "space-y-5" : "space-y-6"}>
          {products.map((prod, idx) => {
            const st = resolvedMap[prod.name];
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                rankIndex={showRank ? idx : undefined}
                compact={compact}
                liveItem={st?.liveItem || null}
                alternatives={st?.alternatives || []}
                variations={st?.variations || []}
                variationDimensions={st?.variationDimensions || []}
                loadingLive={loading}
              />
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  Especificaciones
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  {region === "ES" ? "Precio / Stock" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 text-right font-mono text-xs font-bold uppercase">
                  Oferta
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {products.map((prod, idx) => {
                const st = resolvedMap[prod.name];
                const live = region === "ES" ? st?.liveItem || null : null;
                const hasLivePrice = Boolean(live && live.price_display);
                const imgUrl = live?.image_medium_url || live?.image_large_url || null;
                const liveUrl = live
                  ? ensurePartnerTagUrl(live.detail_page_url, live.asin, "ES")
                  : null;
                const specsSummary = [
                  prod.dimensionsSpec,
                  prod.materialSpec,
                  prod.pileSpec,
                  prod.careSpec,
                ]
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(" · ");

                return (
                  <tr key={prod.name} className="align-middle hover:bg-[#faf6f3]">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={imgUrl}
                              alt={prod.name}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {showRank && (
                              <span className="inline-flex rounded-full bg-[#100d0c] px-2 py-0.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                                #{idx + 1}
                              </span>
                            )}
                            {prod.badge && (
                              <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-[#0a2a9c]">
                      {prod.bestFor}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#100d0c]/80">
                      {specsSummary || prod.keySpecs?.slice(0, 2).join(" · ") || "—"}
                    </td>

                    <td className="px-4 py-4">
                      {hasLivePrice && live ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-base font-black text-[#100d0c]">
                              {live.price_display}
                            </span>
                            {live.list_price_display &&
                              live.list_price_display !== live.price_display && (
                                <span className="text-xs text-[#100d0c]/45 line-through">
                                  {live.list_price_display}
                                </span>
                              )}
                            {typeof live.savings_percentage === "number" &&
                              live.savings_percentage > 0 && (
                                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                          </div>
                          {live.is_out_of_stock ? (
                            <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                              Sin stock
                            </span>
                          ) : live.in_stock ? (
                            <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                              ✓ En stock
                            </span>
                          ) : null}
                        </div>
                      ) : live?.is_out_of_stock ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-[#100d0c]/60">
                          Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={live?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        liveUrl={liveUrl}
                        liveAsin={live?.asin}
                        isLiveES={Boolean(live)}
                        label="Ver oferta"
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-1.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {region === "ES" && latestFetchedAt && (
            <div className="border-t border-[#100d0c]/10 bg-[#faf6f3] px-4 py-2.5 text-[11px] text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es comprobados el {latestFetchedAt}. Sujetos a
              cambios en el momento de la compra.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
