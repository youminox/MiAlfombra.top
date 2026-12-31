"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  calculateRugRecommendation,
  ROOM_PRESETS,
  type DecorStyle,
  type FloorTone,
  type RoomType,
} from "@/lib/rug-simulator-data";
import { openChatWithPrompt } from "@/lib/chat-constants";
import AmazonButton from "@/components/AmazonButton";

interface RugSizeSimulatorProps {
  compactTitle?: boolean;
}

export default function RugSizeSimulator({ compactTitle = false }: RugSizeSimulatorProps) {
  const [room, setRoom] = useState<RoomType>("salon");
  const [roomW, setRoomW] = useState(400);
  const [roomL, setRoomL] = useState(520);
  const [furnW, setFurnW] = useState(240);
  const [furnL, setFurnL] = useState(95);
  const [layoutId, setLayoutId] = useState("front-legs");
  const [style, setStyle] = useState<DecorStyle>("nordico");
  const [floor, setFloor] = useState<FloorTone>("madera-clara");
  const [hasPets, setHasPets] = useState(false);
  const [hasKids, setHasKids] = useState(false);
  const [heatedFloor, setHeatedFloor] = useState(false);
  const [wantsWashable, setWantsWashable] = useState(true);

  const preset = ROOM_PRESETS.find((r) => r.id === room) || ROOM_PRESETS[0];

  const handleRoomChange = (nextRoom: RoomType) => {
    const p = ROOM_PRESETS.find((r) => r.id === nextRoom) || ROOM_PRESETS[0];
    setRoom(nextRoom);
    setRoomW(p.defaultW);
    setRoomL(p.defaultL);
    setFurnW(p.defaultFurnW);
    setFurnL(p.defaultFurnL);
    setLayoutId(p.layouts[0].id);
  };

  const result = useMemo(
    () =>
      calculateRugRecommendation({
        room,
        roomW,
        roomL,
        furnW,
        furnL,
        layoutId,
        style,
        floor,
        hasPets,
        hasKids,
        heatedFloor,
        wantsWashable,
      }),
    [room, roomW, roomL, furnW, furnL, layoutId, style, floor, hasPets, hasKids, heatedFloor, wantsWashable]
  );

  // SVG Blueprint geometry (360 x 260 canvas)
  const canvasW = 360;
  const canvasH = 260;
  const pad = 28;
  const scale = Math.min((canvasW - pad * 2) / Math.max(roomW, 100), (canvasH - pad * 2) / Math.max(roomL, 100));
  const drawRoomW = roomW * scale;
  const drawRoomL = roomL * scale;
  const roomX = (canvasW - drawRoomW) / 2;
  const roomY = (canvasH - drawRoomL) / 2;
  const drawRugW = Math.min(drawRoomW, result.rugW * scale);
  const drawRugL = Math.min(drawRoomL, result.rugL * scale);
  const rugX = (canvasW - drawRugW) / 2;
  const rugY = (canvasH - drawRugL) / 2;
  const drawFurnW = Math.min(drawRoomW * 0.9, furnW * scale);
  const drawFurnL = Math.min(drawRoomL * 0.8, furnL * scale);
  const furnX = (canvasW - drawFurnW) / 2;
  const furnY =
    room === "salon" && layoutId === "front-legs"
      ? rugY - drawFurnL * 0.42
      : room === "salon" && layoutId === "floating"
      ? rugY - drawFurnL - 12
      : (canvasH - drawFurnL) / 2;

  return (
    <section
      id="simulador"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Simulador Interactivo 2D · Medidas Exactas
          </span>
          {compactTitle ? (
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Calcula la medida ideal de tu alfombra.
            </h2>
          ) : (
            <h1 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Simulador de medidas de alfombra.
            </h1>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
            Introduce las medidas reales de tu estancia, tu sofá, cama o mesa de comedor y tus
            necesidades prácticas. El simulador dibuja el plano cenital a escala y calcula la talla
            comercial en <strong>centímetros (ES)</strong> y <strong>pies (USA/Latam)</strong>.
          </p>
        </div>

        {/* Room selector tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {ROOM_PRESETS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => handleRoomChange(r.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-black transition-all ${
                room === r.id
                  ? "bg-[#100d0c] text-[#ece0d8] shadow-md"
                  : "border border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Ancho sala (cm)
                </span>
                <input
                  type="number"
                  min={80}
                  max={1000}
                  value={roomW}
                  onChange={(e) => setRoomW(Math.max(80, Number(e.target.value) || 80))}
                  className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-base font-black text-[#100d0c]"
                />
              </label>
              <label className="block">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Largo sala (cm)
                </span>
                <input
                  type="number"
                  min={120}
                  max={1200}
                  value={roomL}
                  onChange={(e) => setRoomL(Math.max(120, Number(e.target.value) || 120))}
                  className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-base font-black text-[#100d0c]"
                />
              </label>
            </div>

            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                {preset.furnitureLabel}
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-4">
                <input
                  type="number"
                  min={60}
                  max={500}
                  value={furnW}
                  aria-label="Ancho del mueble principal en cm"
                  onChange={(e) => setFurnW(Math.max(60, Number(e.target.value) || 60))}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-base font-black text-[#100d0c]"
                />
                <input
                  type="number"
                  min={50}
                  max={450}
                  value={furnL}
                  aria-label="Fondo o largo del mueble principal en cm"
                  onChange={(e) => setFurnL(Math.max(50, Number(e.target.value) || 50))}
                  className="w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-base font-black text-[#100d0c]"
                />
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                Distribución del mobiliario
              </p>
              <div className="mt-2 space-y-2">
                {preset.layouts.map((lay) => (
                  <button
                    key={lay.id}
                    type="button"
                    onClick={() => setLayoutId(lay.id)}
                    className={`w-full rounded-2xl border p-3 text-left transition-all ${
                      layoutId === lay.id
                        ? "border-[#c8101a] bg-[#c8101a]/[0.06]"
                        : "border-[#100d0c]/12 bg-[#faf6f3] hover:border-[#100d0c]/30"
                    }`}
                  >
                    <p className="text-sm font-black text-[#100d0c]">{lay.label}</p>
                    <p className="text-xs text-[#100d0c]/70">{lay.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Estilo
                </span>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value as DecorStyle)}
                  className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-sm font-bold text-[#100d0c]"
                >
                  <option value="nordico">Nórdico / Japandi</option>
                  <option value="moderno">Moderno</option>
                  <option value="mediterraneo">Mediterráneo</option>
                  <option value="boho">Boho / Natural</option>
                  <option value="clasico">Clásico / Persa</option>
                  <option value="minimalista">Minimalista</option>
                </select>
              </label>
              <label className="block">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                  Tono de suelo
                </span>
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value as FloorTone)}
                  className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-sm font-bold text-[#100d0c]"
                >
                  <option value="madera-clara">Roble / Madera clara</option>
                  <option value="madera-oscura">Nogal / Madera oscura</option>
                  <option value="gris-cemento">Gris / Microcemento</option>
                  <option value="beige-ceramica">Beige / Cerámica</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "Lavable en lavadora", active: wantsWashable, toggle: () => setWantsWashable((v) => !v) },
                { label: "Mascotas", active: hasPets, toggle: () => setHasPets((v) => !v) },
                { label: "Niños / Bebés", active: hasKids, toggle: () => setHasKids((v) => !v) },
                { label: "Suelo radiante", active: heatedFloor, toggle: () => setHeatedFloor((v) => !v) },
              ].map((flag) => (
                <button
                  key={flag.label}
                  type="button"
                  onClick={flag.toggle}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    flag.active
                      ? "border-[#0a2a9c] bg-[#0a2a9c] text-white"
                      : "border-[#100d0c]/15 bg-[#faf6f3] text-[#100d0c]"
                  }`}
                >
                  {flag.active ? "✓ " : ""}
                  {flag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Blueprint + Recommendation Output */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-6 text-[#ece0d8] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                    Medida Comercial Recomendada
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-[-0.04em] text-white sm:text-5xl">
                    {result.primarySizeCm}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#ece0d8]/75">
                    Equivalencia USA/Latam: {result.primarySizeFt} · Alternativas: {result.smallerSizeCm} / {result.largerSizeCm}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openChatWithPrompt(
                      `En mi ${preset.label} (${roomW}x${roomL} cm) con mueble de ${furnW}x${furnL} cm el simulador me recomienda ${result.primarySizeCm}. ¿Qué modelo concreto de Amazon me recomiendas?`
                    )
                  }
                  className="rounded-full bg-[#c8101a] px-5 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                >
                  Preguntar al Asesor IA →
                </button>
              </div>

              {/* 2D Overhead SVG Floorplan */}
              <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#ece0d8] p-3">
                <svg
                  viewBox={`0 0 ${canvasW} ${canvasH}`}
                  className="mx-auto block w-full max-w-[520px]"
                  role="img"
                  aria-label={`Plano cenital a escala de ${preset.label} con alfombra recomendada de ${result.primarySizeCm}`}
                >
                  {/* Room outline */}
                  <rect
                    x={roomX}
                    y={roomY}
                    width={drawRoomW}
                    height={drawRoomL}
                    fill="#faf6f3"
                    stroke="#100d0c"
                    strokeWidth={3}
                  />
                  {/* Rug */}
                  {result.shape === "redonda" ? (
                    <circle
                      cx={canvasW / 2}
                      cy={canvasH / 2}
                      r={Math.min(drawRugW, drawRugL) / 2}
                      fill="#c8101a"
                      fillOpacity={0.22}
                      stroke="#c8101a"
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                    />
                  ) : (
                    <rect
                      x={rugX}
                      y={rugY}
                      width={drawRugW}
                      height={drawRugL}
                      rx={3}
                      fill="#c8101a"
                      fillOpacity={0.22}
                      stroke="#c8101a"
                      strokeWidth={2.5}
                      strokeDasharray="6 4"
                    />
                  )}
                  {/* Furniture */}
                  {result.shape === "redonda" ? (
                    <circle
                      cx={canvasW / 2}
                      cy={canvasH / 2}
                      r={Math.min(drawFurnW, drawFurnL) / 2}
                      fill="#0a2a9c"
                      fillOpacity={0.85}
                    />
                  ) : (
                    <rect
                      x={furnX}
                      y={Math.max(roomY + 4, Math.min(roomY + drawRoomL - drawFurnL - 4, furnY))}
                      width={drawFurnW}
                      height={drawFurnL}
                      rx={5}
                      fill="#0a2a9c"
                      fillOpacity={0.85}
                    />
                  )}
                  {/* Dimensions text */}
                  <text
                    x={canvasW / 2}
                    y={Math.max(14, roomY - 8)}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={900}
                    fill="#100d0c"
                  >
                    Estancia: {roomW} × {roomL} cm
                  </text>
                  <text
                    x={canvasW / 2}
                    y={Math.min(canvasH - 6, roomY + drawRoomL + 16)}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={900}
                    fill="#c8101a"
                  >
                    Alfombra: {result.primarySizeCm} · Margen min.: {Math.min(result.wallMarginW, result.wallMarginL)} cm
                  </text>
                </svg>
              </div>

              {result.warning && (
                <p className="mt-4 rounded-2xl border border-[#ff878e]/40 bg-[#c8101a]/25 px-4 py-3 text-xs font-bold text-[#ffdfe1]">
                  {result.warning}
                </p>
              )}

              <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff878e]">
                    {result.ruleLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#ece0d8]/85">
                    {result.ruleExplanation}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff878e]">
                    Fibra, Pelo y Base
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#ece0d8]/85">
                    <strong>{result.material}</strong> · {result.pileHeight}. {result.backingAdvice}.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/8 px-4 py-3 text-xs">
                <div>
                  <span className="font-bold text-white">Paleta sugerida: </span>
                  <span className="text-[#ece0d8]/85">{result.colorPalette.join(" · ")}</span>
                </div>
                <Link
                  href={`/categoria/${result.relatedClusterSlug}/`}
                  className="font-black text-[#ff9da2] underline hover:text-white"
                >
                  Ver guías de {result.relatedClusterLabel} →
                </Link>
              </div>

              <p className="mt-3 text-[11px] text-[#ece0d8]/65">{result.togNote}</p>
            </div>

            {/* Matching Amazon Products */}
            <div className="grid gap-4 sm:grid-cols-3">
              {result.products.map((prod) => (
                <div
                  key={prod.name}
                  className="flex flex-col justify-between rounded-3xl border border-[#100d0c]/15 bg-white p-5 shadow-sm"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      Selección recomendada
                    </span>
                    <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c]">
                      {prod.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">{prod.reason}</p>
                  </div>
                  <div className="mt-4">
                    <AmazonButton
                      queryES={prod.queryES}
                      queryUS={prod.queryUS}
                      label="Ver en Amazon"
                      className="inline-flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
