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

    // 1. Global 0ms Amazon click tracking
    if (body.action === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 1000);
      if (!targetUrl) return json({ ok: false, error: "target_url required" }, 400);
      await supabase.from("mialfombra_chat_clicks").insert({
        category: String(body.category || "amazon").slice(0, 40),
        target_url: targetUrl,
        page_url: String(body.page_url || "").slice(0, 600) || null,
        article_slug: String(body.article_slug || "home").slice(0, 200),
        article_title: String(body.article_title || "MiAlfombra.top").slice(0, 300),
        visitor_id: String(body.visitor_id || "visitor").slice(0, 100),
        session_id: typeof body.session_id === "string" && body.session_id.length === 36 ? body.session_id : null,
      });
      return json({ ok: true });
    }

    // 2. AI Chat (Spanish, gpt-4o-mini default)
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
        disabled: true,
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 1000);
    if (!userMessage) return json({ ok: false, error: "Mensaje vacío" }, 400);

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
- Puedes incluir enlaces directos de búsqueda a Amazon España (https://www.amazon.es/s?k=...&tag=${TAG_ES}) o Amazon USA/Latam (https://www.amazon.com/s?k=...&tag=${TAG_US}) y enlaces internos a ${SITE}/simulador-medidas-alfombra/ o categorías de ${SITE}.
- Respuestas concisas (máx. 140 palabras), tono cercano y práctico.
- Página actual del usuario: ${pageUrl}.
${config.custom_instructions ? `Instrucciones extra del administrador: ${config.custom_instructions}` : ""}
Responde SOLO JSON válido: {"reply": "texto útil en español", "suggested_options": ["opción corta 1", "opción corta 2"]}`;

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
        max_tokens: 500,
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      throw new Error(`OpenAI HTTP ${aiRes.status}`);
    }
    const aiData = await aiRes.json();
    let parsed: { reply?: string; suggested_options?: unknown } = {};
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

    return json({ ok: true, session_id: sessionId, reply, suggested_options: options, model: activeModel });
  } catch (err) {
    return json({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
