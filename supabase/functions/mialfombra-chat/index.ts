import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://mialfombra.top";
const TAG_ES = "charlielingan-21";
const TAG_US = "charlielingan-20";
const AMAZON_PRODUCTS_FN_URL = `${SUPABASE_URL.replace(/\/+$/, "")}/functions/v1/amazon-products`;

interface CuratedProduct {
  id: string;
  title: string;
  badge: string;
  reason: string;
  query_es: string;
  query_us: string;
  keywords: string[];
}

interface ProductQueryCandidate {
  title: string;
  badge: string;
  reason: string;
  query_es: string;
  query_us: string;
}

interface RecommendedProduct {
  asin: string | null;
  title: string;
  badge: string;
  reason: string;
  url: string;
  image_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock: boolean | null;
  is_out_of_stock: boolean;
  fetched_at: string | null;
  live: boolean;
  region: "ES" | "US";
}

interface CachedAmazonItem {
  asin: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_display: string | null;
  list_price_display: string | null;
  savings_percentage: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  availability_type?: string | null;
  fetched_at: string | null;
}

const CURATED_CATALOG: CuratedProduct[] = [
  {
    id: "lavable-salon",
    title: "Alfombra Lavable en Lavadora 160×230 (Tejido Plano)",
    badge: "Lavable · Mascotas",
    reason: "Base TPR antideslizante, pelo bajo y apta para lavadora doméstica 30°C.",
    query_es: "alfombra lavable lavadora salon 160x230 antideslizante",
    query_us: "machine washable living room rug 5x8 non slip pet friendly",
    keywords: ["lavable", "lavadora", "perro", "gato", "mascota", "niño", "mancha", "cocina", "lahome", "lorena canals", "ruggable"],
  },
  {
    id: "paco-home-nordica",
    title: "Paco Home Alfombra Salón Pelo Corto Nórdica Bereber",
    badge: "Salón · Suelo Radiante",
    reason: "Pelo corto fácil de aspirar, certificación OEKO-TEX y compatible con suelo radiante.",
    query_es: "Paco Home alfombra salon pelo corto nordica bereber 160x230",
    query_us: "scandinavian berber geometric low pile living room rug 5x8",
    keywords: ["salon", "sofa", "sala", "nordica", "bereber", "moderna", "pelo corto", "radiante", "paco home", "benuta", "200x300", "160x230", "medida"],
  },
  {
    id: "yute-natural",
    title: "Alfombra de Yute Natural Trenzado Salón / Comedor",
    badge: "Fibra Natural",
    reason: "Tejido transpirable y resistente para comedor, salón luminoso o estilo mediterráneo.",
    query_es: "alfombra yute natural trenzado salon 160x230",
    query_us: "braided natural jute area rug 5x8 dining room",
    keywords: ["yute", "sisal", "natural", "comedor", "mesa", "silla", "rustica", "boho", "mediterranea"],
  },
  {
    id: "base-antideslizante",
    title: "Base Antideslizante Bajo Alfombra (Fieltro / Parquet)",
    badge: "Protege Parquet",
    reason: "Fija la alfombra sin adhesivos, evita deslizamientos y protege suelos de madera o tarima.",
    query_es: "base antideslizante bajo alfombra suelo parquet 160x230",
    query_us: "Gorilla Grip non slip felt rug pad hardwood floors",
    keywords: ["antideslizante", "base", "parquet", "tarima", "resbala", "mueve", "fieltro", "gorilla grip", "acustica", "ruido"],
  },
  {
    id: "pelo-largo-shaggy",
    title: "Alfombra Pelo Largo Shaggy Suave Dormitorio",
    badge: "Dormitorio · Confort",
    reason: "Pisada cálida y mullida ideal para pies de cama y dormitorios con suelo frío.",
    query_es: "alfombra pelo largo shaggy dormitorio suave 160x230",
    query_us: "Safavieh Hudson Shag fluffy bedroom rug 5x8",
    keywords: ["dormitorio", "cama", "shaggy", "pelo largo", "lana", "frio", "mullida", "suave", "safavieh", "tapiso"],
  },
  {
    id: "bissell-lava-aspiradora",
    title: "BISSELL SpotClean Lava-Aspiradora de Alfombras y Tapicerías",
    badge: "Quita Manchas",
    reason: "Inyección-extracción profunda para manchas incrustadas de vino, café u orina.",
    query_es: "BISSELL SpotClean limpiador alfombras tapicerias",
    query_us: "BISSELL SpotClean portable carpet cleaner",
    keywords: ["bissell", "cecotec", "karcher", "aspiradora", "lava", "mancha", "vino", "cafe", "orina", "limpiar", "limpieza", "vapor"],
  },
  {
    id: "enzimatico-mascotas",
    title: "Limpiador Enzimático Quitamanchas y Olores de Mascotas",
    badge: "Neutraliza Olores",
    reason: "Descompone cristales de ácido úrico sin amoníaco ni blanqueadores dañinos.",
    query_es: "limpiador enzimatico orina perro gato alfombras",
    query_us: "Rocco Roxie enzymatic pet stain odor eliminator carpet",
    keywords: ["orina", "pis", "olor", "enzimatico", "perro", "gato", "vomito", "rocco"],
  },
  {
    id: "exterior-impermeable",
    title: "Alfombra de Exterior Impermeable Polipropileno UV",
    badge: "Terraza y Balcón",
    reason: "Resistente a lluvia y sol, se limpia con manguera y seca en minutos sin moho.",
    query_es: "alfombra exterior terraza impermeable polipropileno 160x230",
    query_us: "waterproof outdoor patio rug polypropylene UV resistant",
    keywords: ["exterior", "terraza", "balcon", "jardin", "patio", "impermeable", "lluvia", "sol", "moho"],
  },
  {
    id: "infantil-xpe",
    title: "Alfombra Infantil Plegable XPE / Lavable Gateo Bebé",
    badge: "Infantil · Sin Tóxicos",
    reason: "Aislante térmica, acolchada e impermeable libre de BPA para juego y gateo.",
    query_es: "alfombra bebe gateo plegable XPE impermeable",
    query_us: "foldable XPE baby play mat waterproof non toxic",
    keywords: ["bebe", "infantil", "gateo", "xpe", "parque", "corralito", "niños", "habitacion infantil"],
  },
];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function calcCostUsd(model: string, pt: number, ct: number): number {
  if (model.includes("mini")) {
    return Number((pt * 0.00000015 + ct * 0.0000006).toFixed(6));
  }
  return Number((pt * 0.0000025 + ct * 0.00001).toFixed(6));
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildSearchUrl(queryEs: string, queryUs: string, region: "ES" | "US"): string {
  if (region === "US") {
    return `https://www.amazon.com/s?k=${encodeURIComponent(queryUs || queryEs)}&tag=${TAG_US}`;
  }
  return `https://www.amazon.es/s?k=${encodeURIComponent(queryEs)}&tag=${TAG_ES}`;
}

function applyTagToUrl(rawUrl: string | null, asin: string | null, region: "ES" | "US"): string | null {
  const tag = region === "ES" ? TAG_ES : TAG_US;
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
  if (asin && /^[A-Z0-9]{10}$/.test(asin.toUpperCase())) {
    return `https://${host}/dp/${asin.toUpperCase()}?tag=${tag}`;
  }
  return null;
}

function pickCuratedFallbackCandidates(userMessage: string, limit = 2): ProductQueryCandidate[] {
  const norm = normalizeText(userMessage);
  const scored = CURATED_CATALOG.map((item) => {
    let score = 0;
    for (const kw of item.keywords) {
      if (norm.includes(normalizeText(kw))) score += 2;
    }
    return { item, score };
  }).sort((a, b) => b.score - a.score);

  const selected = scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.item);
  if (selected.length === 0) {
    return CURATED_CATALOG.slice(0, limit).map((c) => ({
      title: c.title,
      badge: c.badge,
      reason: c.reason,
      query_es: c.query_es,
      query_us: c.query_us,
    }));
  }
  return selected.map((c) => ({
    title: c.title,
    badge: c.badge,
    reason: c.reason,
    query_es: c.query_es,
    query_us: c.query_us,
  }));
}

function toRecommendedFromLive(
  liveItem: CachedAmazonItem,
  cand: ProductQueryCandidate
): RecommendedProduct {
  const avail = String(liveItem.availability_type || "").toUpperCase();
  const isOut =
    liveItem.is_out_of_stock === true ||
    avail === "OUT_OF_STOCK" ||
    avail === "UNAVAILABLE";
  const inStock =
    !isOut &&
    (liveItem.in_stock === true ||
      avail === "IN_STOCK" ||
      avail === "IN_STOCK_SCARCE" ||
      Boolean(liveItem.price_display));

  const url =
    applyTagToUrl(liveItem.detail_page_url, liveItem.asin, "ES") ||
    buildSearchUrl(cand.query_es, cand.query_us, "ES");

  return {
    asin: liveItem.asin || null,
    title: (liveItem.title || cand.title).slice(0, 140),
    badge: cand.badge,
    reason: cand.reason,
    url,
    image_url: liveItem.image_medium_url || liveItem.image_large_url || null,
    price_display: liveItem.price_display || null,
    list_price_display: liveItem.list_price_display || null,
    savings_percentage:
      typeof liveItem.savings_percentage === "number" ? liveItem.savings_percentage : null,
    in_stock: inStock,
    is_out_of_stock: isOut,
    fetched_at: liveItem.fetched_at || null,
    live: true,
    region: "ES",
  };
}

function toRecommendedFallback(
  cand: ProductQueryCandidate,
  region: "ES" | "US"
): RecommendedProduct {
  return {
    asin: null,
    title: cand.title.slice(0, 140),
    badge: cand.badge,
    reason: cand.reason,
    url: buildSearchUrl(cand.query_es, cand.query_us, region),
    image_url: null,
    price_display: null,
    list_price_display: null,
    savings_percentage: null,
    in_stock: null,
    is_out_of_stock: false,
    fetched_at: null,
    live: false,
    region,
  };
}

async function enrichCandidateES(cand: ProductQueryCandidate): Promise<RecommendedProduct> {
  const cleanKeywords = cand.query_es.trim().slice(0, 120);
  if (!cleanKeywords) return toRecommendedFallback(cand, "ES");

  const nowIso = new Date().toISOString();
  const queryKey = `all:${cleanKeywords.toLowerCase()}`;

  // 1. Fast check in amazon_search_cache
  try {
    const { data: searchCacheRow } = await supabase
      .from("amazon_search_cache")
      .select("items")
      .eq("country", "ES")
      .eq("query_key", queryKey)
      .eq("partner_tag", TAG_ES)
      .gt("expires_at", nowIso)
      .maybeSingle();

    if (searchCacheRow && Array.isArray(searchCacheRow.items) && searchCacheRow.items.length > 0) {
      const items = searchCacheRow.items as CachedAmazonItem[];
      const best = items.find((it) => it.in_stock && !it.is_out_of_stock) || items[0];
      if (best && best.asin) {
        return toRecommendedFromLive(best, cand);
      }
    }
  } catch {
    // ignore cache error
  }

  // 2. Call central amazon-products Edge Function (action: "search", timeout 2200ms)
  if (AMAZON_PRODUCTS_FN_URL.startsWith("https://")) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2200);
      const res = await fetch(AMAZON_PRODUCTS_FN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(SUPABASE_SERVICE_ROLE_KEY
            ? { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
            : {}),
        },
        signal: controller.signal,
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: TAG_ES,
          keywords: cleanKeywords,
          limit: 2,
        }),
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json().catch(() => null);
        const results = Array.isArray(data?.results) ? (data.results as CachedAmazonItem[]) : [];
        const best = results.find((it) => it.in_stock && !it.is_out_of_stock) || results[0];
        if (data?.live && best && best.asin) {
          return toRecommendedFromLive(best, cand);
        }
      }
    } catch {
      // timeout or network error -> silent fallback
    }
  }

  // 3. Secondary check in amazon_products_cache by title tokens
  try {
    const token = cleanKeywords
      .split(/\s+/)
      .find((w) => w.length >= 5 && !/^(alfombra|alfombras|salon|para|como)$/i.test(w));
    if (token) {
      const { data: prodHit } = await supabase
        .from("amazon_products_cache")
        .select(
          "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type,fetched_at"
        )
        .eq("country", "ES")
        .eq("partner_tag", TAG_ES)
        .gt("expires_at", nowIso)
        .ilike("title", `%${token}%`)
        .limit(1)
        .maybeSingle();

      if (prodHit && prodHit.asin) {
        return toRecommendedFromLive(prodHit as CachedAmazonItem, cand);
      }
    }
  } catch {
    // ignore cache error
  }

  return toRecommendedFallback(cand, "ES");
}

async function enrichRecommendedProducts(
  candidates: ProductQueryCandidate[],
  region: "ES" | "US"
): Promise<RecommendedProduct[]> {
  const deduped: ProductQueryCandidate[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const key = normalizeText(c.query_es || c.title).slice(0, 60);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(c);
    if (deduped.length >= 3) break;
  }

  if (deduped.length === 0) return [];

  if (region !== "ES") {
    return deduped.map((c) => toRecommendedFallback(c, "US"));
  }

  const enriched = await Promise.all(deduped.map((c) => enrichCandidateES(c)));
  const uniqueByAsin: RecommendedProduct[] = [];
  const seenAsins = new Set<string>();
  for (const item of enriched) {
    if (item.asin) {
      if (seenAsins.has(item.asin)) continue;
      seenAsins.add(item.asin);
    }
    uniqueByAsin.push(item);
  }
  return uniqueByAsin;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (req.method === "GET") {
      const { data: cfg } = await supabase
        .from("mialfombra_chat_config")
        .select("is_enabled, ai_model, welcome_message")
        .eq("id", "default")
        .maybeSingle();
      return json({
        ok: true,
        config: cfg || {
          is_enabled: true,
          ai_model: "gpt-4o-mini",
          welcome_message:
            "¡Hola! Soy el asesor textil de MiAlfombra.top. Dime las medidas de tu sala, dormitorio o comedor, si tienes mascotas o suelo radiante, o qué mancha necesitas quitar.",
        },
      });
    }

    const rawText = await req.text();
    let body: Record<string, unknown> = {};
    try {
      body = rawText ? JSON.parse(rawText) : {};
    } catch {
      body = {};
    }

    // 1. Global 0ms Amazon click tracking (supports both track_click and click)
    if (body.action === "track_click" || body.action === "click") {
      const targetUrl = String(body.target_url || "").slice(0, 1000);
      if (!targetUrl) return json({ ok: false, error: "target_url required" }, 400);
      await supabase.from("mialfombra_chat_clicks").insert({
        category: String(body.category || "amazon").slice(0, 40),
        target_url: targetUrl,
        page_url: String(body.page_url || "").slice(0, 600) || null,
        article_slug: String(body.article_slug || "home").slice(0, 200),
        article_title: String(body.article_title || "MiAlfombra.top").slice(0, 300),
        visitor_id: String(body.visitor_id || "visitor").slice(0, 100),
        session_id:
          typeof body.session_id === "string" && body.session_id.length === 36
            ? body.session_id
            : null,
      });
      return json({ ok: true });
    }

    // 2. AI Chat (Spanish, gpt-4o-mini default + Live Amazon ES product cards)
    const { data: cfgRow } = await supabase
      .from("mialfombra_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.4,
      daily_budget_usd: 5,
      max_messages_per_session: 20,
      custom_instructions: "",
    };

    const activeModel = String(config.ai_model || "gpt-4o-mini");
    if (!config.is_enabled) {
      return json({
        ok: true,
        reply: `El asesor está en pausa temporalmente. Puedes usar el [Simulador de Medidas 2D](${SITE}/simulador-medidas-alfombra/) mientras vuelve.`,
        suggested_options: [],
        recommended_products: [],
        disabled: true,
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 1000);
    if (!userMessage) return json({ ok: false, error: "Mensaje vacío" }, 400);

    const region: "ES" | "US" =
      String(body.region || "ES").trim().toUpperCase() === "US" ? "US" : "ES";
    const visitorId = String(body.visitor_id || `mf-${crypto.randomUUID().slice(0, 8)}`).slice(0, 80);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 400);
    let sessionId: string | null =
      typeof body.session_id === "string" && body.session_id.length === 36 ? body.session_id : null;

    const startDay = new Date();
    startDay.setUTCHours(0, 0, 0, 0);
    const { data: todayRows } = await supabase
      .from("mialfombra_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", startDay.toISOString());
    const spent = (todayRows || []).reduce((acc, r) => acc + Number(r.estimated_cost_usd || 0), 0);
    if (spent >= Number(config.daily_budget_usd || 5)) {
      return json({
        ok: true,
        reply: `Hemos alcanzado el límite diario de consultas automáticas. Prueba el [Simulador Interactivo de Medidas](${SITE}/simulador-medidas-alfombra/) para obtener tu recomendación exacta.`,
        suggested_options: [],
        recommended_products: [],
      });
    }

    let session: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data: s } = await supabase
        .from("mialfombra_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      session = s;
    }

    if (!session) {
      const { data: created } = await supabase
        .from("mialfombra_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: (req.headers.get("user-agent") || "").slice(0, 300),
          first_user_message: userMessage.slice(0, 250),
          last_user_message: userMessage.slice(0, 250),
          messages_count: 1,
          model_used: activeModel,
        })
        .select("*")
        .single();
      if (created) {
        session = created;
        sessionId = String(created.id);
      }
    }

    if (sessionId) {
      await supabase.from("mialfombra_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
    }

    const systemPrompt = `Eres el asesor textil experto de ${SITE} (MiAlfombra.top).
Ayudas 100% en español a elegir la medida exacta de alfombra (en cm y pies), fibras (algodón, lana, yute, sisal, polipropileno, chenilla, XPE infantil), combinaciones de color, compatibilidad con suelo radiante (TOG <= 0.15 m2K/W), bases antideslizantes y limpieza de manchas (vino, café, orina de mascota con enzimáticos, lava-aspiradoras).
- Menciona marcas reales disponibles en Amazon: Lorena Canals, Ruggable, Lahome, Paco Home, Benuta, Tapiso, Safavieh, nuLOOM, Loloi, JONATHAN Y, Skip Hop, Parklon, Homcom, Gorilla Grip, BISSELL SpotClean, Cecotec Conga Carpet&Spot Clean, Kärcher SE y Rocco & Roxie.
- NUNCA inventes precios numéricos ni rangos de precios en el texto (los precios reales se muestran en las tarjetas en vivo cuando están disponibles).
- Puedes sugerir el simulador interno en ${SITE}/simulador-medidas-alfombra/ cuando el usuario pregunte por medidas.
- Respuestas concisas (máx. 135 palabras), tono cercano y práctico.
- Página actual del usuario: ${pageUrl}. Región tienda: ${region}.
${config.custom_instructions ? `Instrucciones extra del administrador: ${config.custom_instructions}` : ""}
Responde SOLO JSON válido con este formato exacto:
{
  "reply": "texto útil en español sin precios inventados",
  "suggested_options": ["opción corta 1", "opción corta 2"],
  "product_queries": [
    {
      "title": "Nombre claro del producto recomendado",
      "badge": "Etiqueta corta (2-3 palabras)",
      "reason": "Por qué encaja en máx. 12 palabras",
      "query_es": "búsqueda concreta en español para Amazon.es",
      "query_us": "english search query for Amazon.com"
    }
  ]
}
Incluye entre 2 y 3 objetos en "product_queries" directamente útiles para la consulta del usuario.`;

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: activeModel,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: Number(config.temperature || 0.4),
        max_tokens: 620,
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      throw new Error(`OpenAI HTTP ${aiRes.status}`);
    }
    const aiData = await aiRes.json();
    let parsed: {
      reply?: string;
      suggested_options?: unknown;
      product_queries?: unknown;
    } = {};
    try {
      parsed = JSON.parse(aiData.choices?.[0]?.message?.content || "{}");
    } catch {
      parsed = { reply: aiData.choices?.[0]?.message?.content };
    }

    const reply =
      parsed.reply ||
      `Puedes comprobar la medida exacta en el simulador de ${SITE}/simulador-medidas-alfombra/.`;
    const options = Array.isArray(parsed.suggested_options)
      ? parsed.suggested_options.slice(0, 3).map((x) => String(x).slice(0, 65))
      : [];

    const aiCandidates: ProductQueryCandidate[] = Array.isArray(parsed.product_queries)
      ? parsed.product_queries
          .slice(0, 3)
          .map((item) => {
            const obj = (item || {}) as Record<string, unknown>;
            const title = String(obj.title || "").trim().slice(0, 120);
            const queryEs = String(obj.query_es || title).trim().slice(0, 120);
            const queryUs = String(obj.query_us || queryEs).trim().slice(0, 120);
            if (!title || !queryEs) return null;
            return {
              title,
              badge: String(obj.badge || "Recomendado").trim().slice(0, 30),
              reason: String(obj.reason || "Selección adaptada a tu consulta.").trim().slice(0, 110),
              query_es: queryEs,
              query_us: queryUs,
            };
          })
          .filter((x): x is ProductQueryCandidate => Boolean(x))
      : [];

    const candidates =
      aiCandidates.length > 0
        ? aiCandidates
        : pickCuratedFallbackCandidates(userMessage, 2);

    const recommendedProducts = await enrichRecommendedProducts(candidates, region);

    const pt = aiData.usage?.prompt_tokens || 0;
    const ct = aiData.usage?.completion_tokens || 0;
    const tt = aiData.usage?.total_tokens || pt + ct;
    const c = calcCostUsd(activeModel, pt, ct);

    if (sessionId && session) {
      await supabase.from("mialfombra_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        suggested_options: options,
        recommended_products: recommendedProducts,
        model: activeModel,
        prompt_tokens: pt,
        completion_tokens: ct,
        total_tokens: tt,
        cost_usd: c,
      });
      await supabase
        .from("mialfombra_chat_sessions")
        .update({
          last_user_message: userMessage.slice(0, 250),
          messages_count: Number(session.messages_count || 1) + 2,
          prompt_tokens: Number(session.prompt_tokens || 0) + pt,
          completion_tokens: Number(session.completion_tokens || 0) + ct,
          total_tokens: Number(session.total_tokens || 0) + tt,
          estimated_cost_usd: Number((Number(session.estimated_cost_usd || 0) + c).toFixed(6)),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    await supabase.from("token_usage").insert({
      source: "mialfombra.top",
      content_type: "ai_chat",
      model: activeModel,
      prompt_tokens: pt,
      completion_tokens: ct,
      total_tokens: tt,
      images_generated: 0,
      estimated_cost_usd: c,
      slug: sessionId || visitorId,
    });

    return json({
      ok: true,
      session_id: sessionId,
      reply,
      suggested_options: options,
      recommended_products: recommendedProducts,
      region,
      model: activeModel,
    });
  } catch (err) {
    return json({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
