"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTagUrl,
  fetchAmazonBundle,
  formatFetchedAtEs,
  type LiveAmazonItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseStarItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  specChip: string;
  queryES: string;
  queryUS: string;
}

const STAR_RUG_PRODUCTS: ShowcaseStarItem[] = [
  {
    id: "lavable-salon",
    badge: "Lavable en lavadora",
    title: "Alfombra Lavable Salón 160×230",
    subtitle: "Tejido plano antideslizante ideal para casas con mascotas, niños y tráfico diario.",
    specChip: "Lavadora 30°C · Base TPR",
    queryES: "alfombra lavable lavadora salon 160x230 antideslizante",
    queryUS: "machine washable living room rug 5x8 non slip",
  },
  {
    id: "yute-natural",
    badge: "Fibra Natural",
    title: "Alfombra de Yute Natural Trenzado",
    subtitle: "Trama artesanal transpirable y resistente para salón comedor nórdico o mediterráneo.",
    specChip: "100% Yute · Suelo radiante",
    queryES: "alfombra yute natural trenzado salon 160x230",
    queryUS: "braided natural jute area rug 5x8 living room",
  },
  {
    id: "pelo-corto-nordica",
    badge: "Más Vendida Salón",
    title: "Alfombra Pelo Corto Nórdica Bereber",
    subtitle: "Diseño geométrico crema y antracita de fácil aspirado con certificación OEKO-TEX.",
    specChip: "Pelo corto · Fácil aspirado",
    queryES: "Paco Home alfombra salon pelo corto nordica bereber 160x230",
    queryUS: "scandinavian berber geometric low pile living room rug 5x8",
  },
  {
    id: "base-antideslizante",
    badge: "Imprescindible",
    title: "Base Antideslizante Bajo Alfombra",
    subtitle: "Fija cualquier alfombra sobre parquet o tarima sin adhesivos y alarga la vida del tejido.",
    specChip: "Recortable · Protege parquet",
    queryES: "base antideslizante bajo alfombra suelo parquet 160x230",
    queryUS: "non slip rug pad gripper hardwood floors 5x8",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [loading, setLoading] = useState(false);
  const [itemsById, setItemsById] = useState<
    Record<string, { item: LiveAmazonItem | null; alternatives: LiveAmazonItem[] }>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") {
      setItemsById({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchAmazonBundle({
      searchQueries: STAR_RUG_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    })
      .then((bundle) => {
        if (cancelled) return;
        const map: Record<
          string,
          { item: LiveAmazonItem | null; alternatives: LiveAmazonItem[] }
        > = {};
        for (const prod of STAR_RUG_PRODUCTS) {
          const hits = bundle.searches[prod.queryES] || [];
          const primary = hits.find((h) => h.in_stock && !h.is_out_of_stock) || hits[0] || null;
          const alts = hits.filter(
            (h) => h.in_stock && !h.is_out_of_stock && h.asin !== primary?.asin
          );
          map[prod.id] = { item: primary, alternatives: alts };
        }
        setItemsById(map);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestFetchedLabel = useMemo(() => {
    if (region !== "ES") return null;
    let latest: string | null = null;
    for (const entry of Object.values(itemsById)) {
      if (entry.item?.price_display && entry.item?.fetched_at) {
        if (!latest || entry.item.fetched_at > latest) {
          latest = entry.item.fetched_at;
        }
      }
    }
    return formatFetchedAtEs(latest);
  }, [region, itemsById]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f5ede7] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Viva en {region === "ES" ? "Amazon.es" : "Amazon.com"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              Esenciales del catálogo textil.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#100d0c]/80">
              Cuatro categorías estrella que resuelven el 90% de los salones y hogares: lavable en
              lavadora, yute natural trenzado, pelo corto nórdico y base antideslizante protectora.
            </p>
          </div>
          {region === "ES" && latestFetchedLabel && (
            <span className="font-mono text-[11px] font-semibold text-[#100d0c]/60">
              Datos en vivo Amazon.es · {latestFetchedLabel}
            </span>
          )}
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STAR_RUG_PRODUCTS.map((prod) => {
            const resolved = region === "ES" ? itemsById[prod.id] : undefined;
            const live = resolved?.item || null;
            const isLiveES = region === "ES" && Boolean(live);
            const hasLivePrice = isLiveES && Boolean(live?.price_display);
            const imgUrl =
              isLiveES && !failedImages[prod.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const liveUrl = isLiveES
              ? ensurePartnerTagUrl(live?.detail_page_url, live?.asin, "ES")
              : null;
            const fallbackUrl = buildAmazonAffiliateUrl(
              { queryES: prod.queryES, queryUS: prod.queryUS },
              region
            );
            const altInStock =
              isLiveES && live?.is_out_of_stock ? resolved?.alternatives?.[0] || null : null;

            return (
              <article
                key={prod.id}
                data-reveal=""
                className="flex flex-col rounded-3xl border border-[#100d0c]/15 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {prod.badge}
                  </span>
                  {hasLivePrice &&
                    typeof live?.savings_percentage === "number" &&
                    live.savings_percentage > 0 && (
                      <span className="inline-flex rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                </div>

                {imgUrl && (
                  <a
                    href={liveUrl || fallbackUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="mt-4 flex h-40 w-full items-center justify-center rounded-2xl border border-[#100d0c]/8 bg-white p-3"
                  >
                    <img
                      src={imgUrl}
                      alt={live?.title || prod.title}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [prod.id]: true }))
                      }
                      className="h-full w-full object-contain"
                    />
                  </a>
                )}

                <h3 className="mt-4 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c]">
                  {prod.title}
                </h3>

                {isLiveES && live?.title && (
                  <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#0a2a9c]">
                    {live.title}
                  </p>
                )}

                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75">
                  {prod.subtitle}
                </p>

                <div className="mt-3">
                  <span className="inline-flex rounded-xl bg-[#f5ede7] px-2.5 py-1 font-mono text-[10px] font-bold text-[#100d0c]">
                    {prod.specChip}
                  </span>
                </div>

                {/* Strict Hybrid Price/Stock Block (ONLY ES + live + price_display) */}
                {hasLivePrice && live ? (
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-[#100d0c]/10 pt-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display &&
                        live.list_price_display !== live.price_display && (
                          <span className="text-xs text-[#100d0c]/45 line-through">
                            {live.list_price_display}
                          </span>
                        )}
                    </div>
                    {live.is_out_of_stock ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                        Sin stock
                      </span>
                    ) : live.in_stock ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                        ✓ En stock
                      </span>
                    ) : null}
                  </div>
                ) : loading && region === "ES" ? (
                  <div className="mt-4 border-t border-[#100d0c]/10 pt-3">
                    <span className="inline-block h-5 w-24 animate-pulse rounded-full bg-[#ece0d8]" />
                  </div>
                ) : null}

                {altInStock && (
                  <a
                    href={ensurePartnerTagUrl(altInStock.detail_page_url, altInStock.asin, "ES") || fallbackUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-950 hover:border-[#c8101a]"
                  >
                    Alternativa en stock: {altInStock.title?.slice(0, 46)}…
                    {altInStock.price_display ? ` (${altInStock.price_display})` : ""}
                  </a>
                )}

                <div className="mt-4">
                  <AmazonButton
                    queryES={prod.queryES}
                    queryUS={prod.queryUS}
                    asinES={live?.asin}
                    liveUrl={liveUrl}
                    liveAsin={live?.asin}
                    isLiveES={isLiveES}
                    label={hasLivePrice ? "Ver oferta" : "Ver en Amazon"}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {region === "ES" && latestFetchedLabel && (
          <p className="mt-6 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon.es comprobados el {latestFetchedLabel}. Los importes
            y el stock mostrados en Amazon en el momento de la compra prevalecen sobre esta ficha.
          </p>
        )}
      </div>
    </section>
  );
}
