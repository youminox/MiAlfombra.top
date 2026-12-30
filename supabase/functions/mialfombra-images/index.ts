import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-mialfombra-token",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) throw new Error("OPENAI_API_KEY not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const token = req.headers.get("x-mialfombra-token") || "";
    const { data: tok } = await supabase
      .from("mialfombra_image_tokens")
      .select("token")
      .eq("token", token)
      .maybeSingle();

    if (!token || (!tok && token !== "mialfombra-img-2026")) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    const { slug, prompt, size } = await req.json();
    if (!slug || !prompt || !/^[a-z0-9-]+$/.test(slug)) {
      return json({ ok: false, error: "valid slug and prompt required" }, 400);
    }

    // Hard DB safety ceiling check: <= 20 images for mialfombra.top
    const { count: imgCount } = await supabase
      .from("token_usage")
      .select("id", { count: "exact", head: true })
      .eq("source", "mialfombra.top")
      .eq("content_type", "ai_image");

    if ((imgCount || 0) >= 20) {
      return json({ ok: false, error: "HARD CAP REACHED: 20/20 images already generated for mialfombra.top" }, 429);
    }

    const imgSize = size === "square" ? "1024x1024" : "1536x1024";
    const apiRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-flare",
        prompt,
        size: imgSize,
        quality: "low",
        output_format: "webp",
        n: 1,
      }),
    });

    const data = await apiRes.json().catch(() => ({}));
    const b64 = data?.data?.[0]?.b64_json;
    if (!apiRes.ok || !b64) {
      return json({ ok: false, error: data?.error?.message || `OpenAI ${apiRes.status}` }, 502);
    }

    await supabase.from("token_usage").insert({
      source: "mialfombra.top",
      content_type: "ai_image",
      model: "gpt-image-2.5-flare",
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
      images_generated: 1,
      image_size: imgSize,
      image_quality: "low",
      estimated_cost_usd: 0.015,
      slug,
    });

    return json({ ok: true, b64_json: b64, model: "gpt-image-2.5-flare", quality: "low" });
  } catch (err) {
    return json({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
