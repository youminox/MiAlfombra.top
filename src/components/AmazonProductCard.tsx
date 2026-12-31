"use client";

import { useEffect, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  ensurePartnerTagUrl,
  formatFetchedAtEs,
  type LiveAmazonItem,
  type LiveAmazonVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  liveItem?: LiveAmazonItem | null;
  alternatives?: LiveAmazonItem[];
  variations?: LiveAmazonVariation[];
  variationDimensions?: string[];
  loadingLive?: boolean;
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  liveItem = null,
  alternatives = [],
  variations = [],
  variationDimensions = [],
  loadingLive = false,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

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

  const activeVariation =
    region === "ES" && variations.length > 1 && selectedVarAsin
      ? variations.find((v) => v.asin === selectedVarAsin) || null
      : null;

  const isLiveES = region === "ES" && Boolean(activeVariation || liveItem);

  const effectiveAsin = activeVariation?.asin || liveItem?.asin || product.asinES || null;
  const effectiveUrl = isLiveES
    ? ensurePartnerTagUrl(
        activeVariation?.detail_page_url || liveItem?.detail_page_url,
        effectiveAsin,
        "ES"
      )
    : null;
  const effectiveImage = isLiveES
    ? activeVariation?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
    : null;

  // Strict Hybrid Mode: ONLY show price, list price, discount, stock, and fetched_at when region === "ES" and live === true with price_display
  const effectivePriceDisplay = isLiveES
    ? activeVariation?.price_display || liveItem?.price_display || null
    : null;
  const hasLivePrice = isLiveES && Boolean(effectivePriceDisplay);

  const effectiveListPrice = hasLivePrice
    ? activeVariation?.list_price_display || liveItem?.list_price_display || null
    : null;
  const showCrossedListPrice =
    Boolean(effectiveListPrice) && effectiveListPrice !== effectivePriceDisplay;

  const effectiveSavingsPct = hasLivePrice
    ? (activeVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null)
    : null;
  const showDiscountBadge =
    typeof effectiveSavingsPct === "number" && effectiveSavingsPct > 0;

  const effectiveInStock = isLiveES
    ? Boolean(activeVariation ? activeVariation.in_stock : liveItem?.in_stock)
    : false;
  const effectiveOutOfStock = isLiveES
    ? Boolean(activeVariation ? activeVariation.is_out_of_stock : liveItem?.is_out_of_stock)
    : false;

  const fetchedLabel = hasLivePrice ? formatFetchedAtEs(liveItem?.fetched_at) : null;

  const inStockAlternatives =
    region === "ES" && effectiveOutOfStock
      ? alternatives
          .filter((alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== effectiveAsin)
          .slice(0, 3)
      : [];

  useEffect(() => {
    setImgError(false);
  }, [effectiveImage]);

  const dimTitle =
    variationDimensions.length > 0
      ? variationDimensions.join(" / ")
      : "Opciones disponibles en Amazon.es";

  return (
    <article
      data-reveal=""
      className="group rounded-3xl border border-[#100d0c]/15 bg-white/95 p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* HD Product Photo in Clean White Frame (only when ES live image is available) */}
        {effectiveImage && !imgError && (
          <a
            href={effectiveUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs transition-transform duration-300 hover:scale-[1.02] ${
              compact ? "h-32 w-full sm:w-32" : "h-44 w-full sm:w-44"
            }`}
          >
            <img
              src={effectiveImage}
              alt={activeVariation?.title || liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rankIndex === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                    #{rankIndex + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {hasLivePrice && effectiveInStock && !effectiveOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    ✓ En stock
                  </span>
                )}
                {showDiscountBadge && (
                  <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-black text-white">
                    -{effectiveSavingsPct}%
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-[26px]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para: {product.bestFor}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              {hasLivePrice ? (
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {effectivePriceDisplay}
                  </span>
                  {showCrossedListPrice && (
                    <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                      {effectiveListPrice}
                    </span>
                  )}
                </div>
              ) : loadingLive && region === "ES" ? (
                <span className="inline-block h-6 w-24 animate-pulse rounded-full bg-[#ece0d8]" />
              ) : null}

              <AmazonButton
                queryES={product.queryES}
                queryUS={product.queryUS}
                asinES={effectiveAsin || product.asinES}
                asinUS={product.asinUS}
                liveUrl={effectiveUrl}
                liveAsin={effectiveAsin}
                isLiveES={isLiveES}
                label={hasLivePrice ? "Comprar en Amazon" : "Ver precio en Amazon"}
              />
            </div>
          </div>

          {/* Interactive GetVariations Selector (only when ES live & variations.length > 1) */}
          {region === "ES" && variations.length > 1 && (
            <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] p-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                {dimTitle}:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected = (selectedVarAsin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVarAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                      }`}
                    >
                      <span className="max-w-[160px] truncate">{v.label}</span>
                      {v.price_display && !v.is_out_of_stock && (
                        <span
                          className={`font-mono text-[10px] ${
                            isSelected ? "text-[#ff9da2]" : "text-[#100d0c]/65"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                      {v.is_out_of_stock && (
                        <span className="font-mono text-[10px] text-amber-600">Sin stock</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-stock amber alert + automatic in-stock alternatives via SearchItems */}
          {effectiveOutOfStock && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <p className="flex items-center gap-2 font-mono text-xs font-black uppercase tracking-wider text-amber-900">
                <span>⚠</span>
                <span>Temporalmente sin stock en Amazon.es</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/85">
                Esta variante no tiene disponibilidad inmediata ahora mismo. Puedes revisar otras
                tallas en Amazon o elegir una alternativa equivalente con stock verificado:
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {inStockAlternatives.map((alt) => {
                    const altUrl = ensurePartnerTagUrl(alt.detail_page_url, alt.asin, "ES");
                    const altImg = alt.image_medium_url || alt.image_large_url;
                    return (
                      <a
                        key={alt.asin}
                        href={altUrl || "#"}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-amber-300/80 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {altImg && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                            <img
                              src={altImg}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black text-[#100d0c]">
                            {alt.title || "Alternativa disponible"}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#c8101a]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.dimensionsSpec ||
        product.materialSpec ||
        product.pileSpec ||
        product.careSpec) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.dimensionsSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Medidas: {product.dimensionsSpec}
            </span>
          )}
          {product.materialSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Material: {product.materialSpec}
            </span>
          )}
          {product.pileSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Altura/Potencia: {product.pileSpec}
            </span>
          )}
          {product.careSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Cuidado: {product.careSpec}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#faf6f3] px-3 py-1 text-xs font-semibold text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#0a2a9c]">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="font-black text-[#c8101a]">–</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs text-[#100d0c]/60">
          {fetchedLabel
            ? `Precio y disponibilidad comprobados el ${fetchedLabel} en Amazon.es. Pueden variar.`
            : "Enlace directo geolocalizado · Comprueba precio y disponibilidad actualizados en Amazon."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={effectiveAsin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={effectiveUrl}
          liveAsin={effectiveAsin}
          isLiveES={isLiveES}
          label="Comprobar oferta"
        />
      </div>
    </article>
  );
}
