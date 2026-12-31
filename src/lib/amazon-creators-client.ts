import { AMAZON_TAG_ES, AMAZON_TAG_US, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface LiveAmazonItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface LiveAmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  live: boolean;
  country: AmazonRegion;
  partner_tag: string;
  items: Record<string, LiveAmazonItem>;
  searches: Record<string, LiveAmazonItem[]>;
  dimensions: string[];
  variations: LiveAmazonVariation[];
  reason?: string;
}

export interface AmazonVariationsResult {
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: LiveAmazonVariation[];
  reason?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<LiveAmazonItem>>();
const searchCache = new Map<string, CacheEntry<LiveAmazonItem[]>>();
const variationsCache = new Map<string, CacheEntry<AmazonVariationsResult>>();

const inFlightBundles = new Map<string, Promise<AmazonBundleResult>>();
const inFlightSearches = new Map<string, Promise<LiveAmazonItem[]>>();
const inFlightVariations = new Map<string, Promise<AmazonVariationsResult>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function normalizeQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ");
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export function getPartnerTagForRegion(region: AmazonRegion): string {
  return region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
}

export function formatFetchedAtEs(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}

export function ensurePartnerTagUrl(
  rawUrl: string | null | undefined,
  asin: string | null | undefined,
  region: AmazonRegion
): string | null {
  const tag = getPartnerTagForRegion(region);
  const host = region === "ES" ? "www.amazon.es" : "www.amazon.com";
  if (rawUrl) {
    try {
      const u = new URL(rawUrl);
      u.searchParams.set("tag", tag);
      return u.toString();
    } catch {
      // fall through
    }
  }
  if (asin && ASIN_RE.test(asin.toUpperCase())) {
    return `https://${host}/dp/${asin.toUpperCase()}?tag=${encodeURIComponent(tag)}`;
  }
  return null;
}

export async function fetchAmazonBundle(params: {
  asins?: (string | undefined | null)[];
  searchQueries?: (string | undefined | null)[];
  variationAsin?: string | null;
  country?: AmazonRegion;
}): Promise<AmazonBundleResult> {
  const country: AmazonRegion = params.country || "ES";
  const partnerTag = getPartnerTagForRegion(country);

  // Strict Hybrid Mode: Creators API live data is active only for ES
  if (country !== "ES") {
    return {
      live: false,
      country,
      partner_tag: partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
      reason: "region_not_es",
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (params.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  const cleanQueries = Array.from(
    new Set(
      (params.searchQueries || [])
        .map((q) => normalizeQuery(String(q || "")))
        .filter(Boolean)
    )
  );

  const cleanVarAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, LiveAmazonItem> = {};
  const searches: Record<string, LiveAmazonItem[]> = {};
  let dimensions: string[] = [];
  let variations: LiveAmazonVariation[] = [];

  const missingAsins: string[] = [];
  for (const a of cleanAsins) {
    const hit = getCached(itemCache, `${country}:${a}`);
    if (hit) items[a] = hit;
    else missingAsins.push(a);
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const hit = getCached(searchCache, `${country}:${q.toLowerCase()}`);
    if (hit) searches[q] = hit;
    else missingQueries.push(q);
  }

  let needVariations = false;
  if (cleanVarAsin) {
    const vHit = getCached(variationsCache, `${country}:${cleanVarAsin}`);
    if (vHit) {
      dimensions = vHit.dimensions;
      variations = vHit.variations;
    } else {
      needVariations = true;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVariations) {
    const hasAny =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((arr) => arr.length > 0) ||
      variations.length > 0;
    return {
      live: hasAny,
      country,
      partner_tag: partnerTag,
      items,
      searches,
      dimensions,
      variations,
    };
  }

  const asinChunks = chunkArray(missingAsins, 10);
  const queryChunks = chunkArray(missingQueries, 6);
  const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVariations ? 1 : 0);

  const callPromises: Promise<AmazonBundleResult>[] = [];

  for (let i = 0; i < totalCalls; i++) {
    const subAsins = asinChunks[i] || [];
    const subQueries = queryChunks[i] || [];
    const subVarAsin = i === 0 && needVariations ? cleanVarAsin : "";

    const dedupeKey = JSON.stringify({
      country,
      partnerTag,
      subAsins: [...subAsins].sort(),
      subQueries: [...subQueries].sort(),
      subVarAsin,
    });

    let p = inFlightBundles.get(dedupeKey);
    if (!p) {
      p = (async (): Promise<AmazonBundleResult> => {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 9000);
          const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              action: "bundle",
              country,
              partner_tag: partnerTag,
              asins: subAsins,
              search_queries: subQueries,
              ...(subVarAsin ? { variation_asin: subVarAsin } : {}),
            }),
          });
          clearTimeout(timer);

          if (!res.ok) {
            return {
              live: false,
              country,
              partner_tag: partnerTag,
              items: {},
              searches: {},
              dimensions: [],
              variations: [],
              reason: `http_${res.status}`,
            };
          }

          const data = await res.json();
          const resItems = (data?.items || {}) as Record<string, LiveAmazonItem>;
          const resSearches = (data?.searches || {}) as Record<string, LiveAmazonItem[]>;
          const resDims = Array.isArray(data?.dimensions)
            ? (data.dimensions as string[])
            : [];
          const resVars = Array.isArray(data?.variations)
            ? (data.variations as LiveAmazonVariation[])
            : [];

          for (const [k, v] of Object.entries(resItems)) {
            if (v && v.asin) setCached(itemCache, `${country}:${k.toUpperCase()}`, v);
          }
          for (const [q, arr] of Object.entries(resSearches)) {
            if (Array.isArray(arr)) {
              setCached(searchCache, `${country}:${q.toLowerCase()}`, arr);
              for (const it of arr) {
                if (it?.asin) setCached(itemCache, `${country}:${it.asin.toUpperCase()}`, it);
              }
            }
          }
          if (subVarAsin) {
            setCached(variationsCache, `${country}:${subVarAsin}`, {
              live: resVars.length > 0,
              asin: subVarAsin,
              dimensions: resDims,
              variations: resVars,
            });
          }

          return {
            live: Boolean(data?.live),
            country,
            partner_tag: partnerTag,
            items: resItems,
            searches: resSearches,
            dimensions: resDims,
            variations: resVars,
            reason: data?.reason,
          };
        } catch {
          return {
            live: false,
            country,
            partner_tag: partnerTag,
            items: {},
            searches: {},
            dimensions: [],
            variations: [],
            reason: "network_error",
          };
        } finally {
          inFlightBundles.delete(dedupeKey);
        }
      })();
      inFlightBundles.set(dedupeKey, p);
    }

    callPromises.push(p);
  }

  const results = await Promise.all(callPromises);
  let firstReason: string | undefined;

  for (const r of results) {
    Object.assign(items, r.items);
    Object.assign(searches, r.searches);
    if (r.variations.length > 0 && variations.length === 0) {
      variations = r.variations;
      dimensions = r.dimensions;
    }
    if (!firstReason && r.reason) firstReason = r.reason;
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    live: hasAnyLive,
    country,
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAnyLive ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES"
): Promise<AmazonVariationsResult> {
  const cleanAsin = asin.trim().toUpperCase();
  if (country !== "ES" || !ASIN_RE.test(cleanAsin)) {
    return { live: false, asin: cleanAsin, dimensions: [], variations: [] };
  }

  const cacheKey = `${country}:${cleanAsin}`;
  const hit = getCached(variationsCache, cacheKey);
  if (hit) return hit;

  let p = inFlightVariations.get(cacheKey);
  if (!p) {
    p = (async (): Promise<AmazonVariationsResult> => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            action: "variations",
            country,
            partner_tag: getPartnerTagForRegion(country),
            asin: cleanAsin,
          }),
        });
        clearTimeout(timer);

        if (!res.ok) {
          return { live: false, asin: cleanAsin, dimensions: [], variations: [] };
        }
        const data = await res.json();
        const result: AmazonVariationsResult = {
          live: Boolean(data?.live),
          asin: cleanAsin,
          dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
          variations: Array.isArray(data?.variations) ? data.variations : [],
          reason: data?.reason,
        };
        setCached(variationsCache, cacheKey, result);
        return result;
      } catch {
        return { live: false, asin: cleanAsin, dimensions: [], variations: [] };
      } finally {
        inFlightVariations.delete(cacheKey);
      }
    })();
    inFlightVariations.set(cacheKey, p);
  }

  return p;
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  country: AmazonRegion = "ES"
): Promise<LiveAmazonItem[]> {
  const cleanQ = normalizeQuery(keywords);
  if (country !== "ES" || !cleanQ) return [];

  const cacheKey = `${country}:${cleanQ.toLowerCase()}`;
  const hit = getCached(searchCache, cacheKey);
  if (hit) return hit.slice(0, limit);

  let p = inFlightSearches.get(cacheKey);
  if (!p) {
    p = (async (): Promise<LiveAmazonItem[]> => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            action: "search",
            country,
            partner_tag: getPartnerTagForRegion(country),
            keywords: cleanQ,
            limit: Math.min(Math.max(limit, 1), 6),
          }),
        });
        clearTimeout(timer);

        if (!res.ok) return [];
        const data = await res.json();
        const results = Array.isArray(data?.results) ? (data.results as LiveAmazonItem[]) : [];
        setCached(searchCache, cacheKey, results);
        return results;
      } catch {
        return [];
      } finally {
        inFlightSearches.delete(cacheKey);
      }
    })();
    inFlightSearches.set(cacheKey, p);
  }

  const arr = await p;
  return arr.slice(0, limit);
}
