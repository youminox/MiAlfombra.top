"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";

export interface ChatRecommendedProduct {
  asin?: string | null;
  title: string;
  badge?: string | null;
  reason?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
  live?: boolean;
  region?: AmazonRegion;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor textil de MiAlfombra.top. Dime las medidas de tu sala, dormitorio o comedor, si tienes mascotas o suelo radiante, o qué mancha necesitas quitar, y te recomiendo la medida exacta y modelos reales en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Qué medida de alfombra necesito para un sofá de 240 cm?",
  "¿Qué alfombra lavable recomiendas si tengo perro y suelo de parquet?",
  "¿Bissell SpotClean HydroSteam o Cecotec Conga 7000 para quitar manchas?",
];

function ChatProductCard({
  product,
  region,
}: {
  product: ChatRecommendedProduct;
  region: AmazonRegion;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  // Strict Hybrid Mode: ONLY show price, list price, discount, and stock in ES when live === true & price_display exists
  const isLiveES =
    region === "ES" && product.live === true && product.region !== "US";
  const hasLivePrice = isLiveES && Boolean(product.price_display);
  const showCrossed =
    hasLivePrice &&
    Boolean(product.list_price_display) &&
    product.list_price_display !== product.price_display;
  const showDiscount =
    hasLivePrice &&
    typeof product.savings_percentage === "number" &&
    product.savings_percentage > 0;
  const showPhoto = isLiveES && Boolean(product.image_url) && !imgFailed;

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-[#100d0c]/12 bg-[#faf5f2] p-2.5 shadow-xs transition-colors hover:border-[#c8101a]/50">
      {showPhoto && product.image_url && (
        <a
          href={product.url}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
        >
          <img
            src={product.image_url}
            alt={product.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain"
          />
        </a>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          {product.badge && (
            <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#c8101a]">
              {product.badge}
            </span>
          )}
          {showDiscount && (
            <span className="inline-flex rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
              -{product.savings_percentage}%
            </span>
          )}
          {hasLivePrice && product.in_stock && !product.is_out_of_stock && (
            <span className="inline-flex rounded-full bg-emerald-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
              ✓ En stock
            </span>
          )}
        </div>

        <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
          {product.title}
        </p>

        {product.reason && (
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
            {product.reason}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {hasLivePrice ? (
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-black text-[#100d0c]">
                {product.price_display}
              </span>
              {showCrossed && (
                <span className="text-[11px] text-[#100d0c]/45 line-through">
                  {product.list_price_display}
                </span>
              )}
            </div>
          ) : (
            <span className="font-mono text-[10px] font-semibold text-[#100d0c]/55">
              {region === "ES" ? "Amazon.es" : "Amazon.com"}
            </span>
          )}

          <a
            href={product.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
          >
            {hasLivePrice ? "Ver oferta" : "Ver en Amazon"}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mialfombra-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("mialfombra_visitor_id");
      if (!vid) {
        vid = `mf-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mialfombra_visitor_id", vid);
      }
      setVisitorId(vid);
      const savedSess = localStorage.getItem("mialfombra_chat_session_id");
      if (savedSess) setSessionId(savedSess);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const activeRegion = detectUserAmazonRegion();
    setRegion(activeRegion);

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem("mialfombra_chat_session_id", data.session_id);
          } catch {
            // ignore
          }
        }
        const recs = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recs,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestro Simulador de Medidas en /simulador-medidas-alfombra/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, prueba el Simulador Interactivo de Medidas en la portada de MiAlfombra.top.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor experto en alfombras"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor Textil IA</span>
        </button>
      ) : (
        <div className="flex h-[min(600px,84vh)] w-[min(410px,93vw)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#faf5f2] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black leading-none text-white">
                Asesor MiAlfombra<span className="text-[#c8101a]">.</span>
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#ece0d8]/65">
                Medidas · Fibras · Catálogo {region === "ES" ? "Amazon.es" : "Amazon.com"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-white hover:border-[#c8101a] hover:bg-[#c8101a]"
            >
              Cerrar
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[86%] rounded-2xl bg-[#c8101a] px-4 py-2.5 font-semibold leading-relaxed text-white"
                    : "mr-auto max-w-[94%] space-y-2.5 rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-3 leading-relaxed text-[#100d0c] shadow-sm"
                }
              >
                <div className="whitespace-pre-line">{m.content}</div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 border-t border-[#100d0c]/10 pt-2.5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                        Recomendaciones en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                      </p>
                      {m.recommended_products.map((prod, pIdx) => (
                        <ChatProductCard
                          key={`${prod.asin || prod.title}-${pIdx}`}
                          product={prod}
                          region={region}
                        />
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="mr-auto rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2.5 text-xs font-semibold text-[#100d0c]/60">
                Consultando recomendaciones y catálogo textil...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta por medidas, color o manchas..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
