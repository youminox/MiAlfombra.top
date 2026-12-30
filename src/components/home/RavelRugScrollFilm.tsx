"use client";

import { useEffect, useRef } from "react";

const FILM_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063446_68ccfd5d-9635-4181-b37a-ae3913d6ea50.mp4";

const STILLS: { frame: number; url: string }[] = [
  {
    frame: 0,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063028_cde83321-6f22-4294-b90f-82648cc8ccf8_min.webp",
  },
  {
    frame: 121,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063121_9820d9ed-f58a-436f-a516-14f60dab80fe_min.webp",
  },
  {
    frame: 183,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063120_472f37d8-4676-4b47-92c5-c2ea2a90af2f_min.webp",
  },
  {
    frame: 264,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063120_3c689b1f-7eda-444d-980d-f3218b484a0c_min.webp",
  },
  {
    frame: 360,
    url: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_063028_51cd073d-8a98-4824-86e3-5b2390afe7b8_min.webp",
  },
];

const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

const OVERLAY_TIMINGS = {
  s0: [-1, -0.5, 0.3, 0.55],
  s1: [1.4, 1.65, 2.05, 2.25],
  s2: [2.85, 3.1, 3.55, 3.75],
  s3: [4.2, 4.32, 4.55, 4.68],
  s4: [5.15, 5.5, 9, 10],
} as const;

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const seg = (s: number, a: number, b: number) => (b === a ? (s >= b ? 1 : 0) : clamp((s - a) / (b - a), 0, 1));
const easeOutCubic = (k: number) => {
  const r = 1 - k;
  return 1 - r * r * r;
};

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const timeAt = makeMonotoneHermite(TIME_CURVE);
const zoomAt = makeMonotoneHermite(ZOOM_CURVE);
const panAt = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

export default function RavelRugScrollFilm() {
  const topRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const railBallRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: (HTMLImageElement | null)[] = new Array(361).fill(null);
    const isRealFrame = new Uint8Array(361);
    const objectUrls: string[] = [];

    let cssW = 0;
    let cssH = 0;
    let stageHeight = window.innerHeight || 800;
    let railHeight = window.innerHeight * 0.34;
    let isMobile = false;
    let needsDraw = true;
    let disposed = false;

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      stageHeight = cssH;
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dprCap = isMobile ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (railRef.current) {
        railHeight = railRef.current.getBoundingClientRect().height || cssH * 0.34;
      }
      needsDraw = true;
    };

    const pickNearestFrame = (idx: number): HTMLImageElement | null => {
      const target = clamp(Math.round(idx), 0, 360);
      if (frames[target]) return frames[target];
      for (let d = 1; d <= 360; d++) {
        if (target - d >= 0 && frames[target - d]) return frames[target - d];
        if (target + d <= 360 && frames[target + d]) return frames[target + d];
      }
      return null;
    };

    const drawFrame = (frameIdx: number, filmSec: number) => {
      const img = pickNearestFrame(frameIdx);
      const sky = getSkyColor(frameIdx);
      ctx.fillStyle = isMobile ? sky : "#e0d4ce";
      ctx.fillRect(0, 0, cssW, cssH);

      if (!img || !img.naturalWidth || !img.naturalHeight) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      if (isMobile) {
        const z = zoomAt(filmSec);
        const p = panAt(filmSec);
        const drawW = cssW / z;
        const drawH = (drawW * ih) / iw;
        const x = clamp(cssW / 2 - p * drawW, cssW - drawW, 0);
        const y = cssH - drawH;
        ctx.drawImage(img, x, y, drawW, drawH);

        // Seamless sky fade across top 13% of the drawn picture
        const grad = ctx.createLinearGradient(0, y, 0, y + drawH * 0.13);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, "rgba(228,217,212,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, y - 1, cssW, drawH * 0.13 + 2);
      } else {
        const imgAspect = iw / ih;
        const canAspect = cssW / cssH;
        let dw = cssW;
        let dh = cssH;
        if (canAspect > imgAspect) {
          dh = cssW / imgAspect;
        } else {
          dw = cssH * imgAspect;
        }
        const dx = (cssW - dw) / 2;
        const dy = (cssH - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      }
    };

    const updateOverlay = (
      el: HTMLDivElement | null,
      s: number,
      timings: readonly [number, number, number, number]
    ) => {
      if (!el) return;
      const [inFrom, inTo, outFrom, outTo] = timings;
      const visible = s >= inFrom && s <= outTo;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const lines = el.querySelectorAll<HTMLElement>(".ln > span");
      lines.forEach((span, n) => {
        const gap = (inTo - inFrom) * 0.18 * n;
        const a = easeOutCubic(seg(s, inFrom + gap, inTo + gap));
        const b = seg(s, outFrom, outTo);
        const yPct = ((1 - a) - b * b) * 112;
        span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
      });
      const fadeBtns = el.querySelectorAll<HTMLElement>("[data-fade-btn]");
      fadeBtns.forEach((btn) => {
        const a = easeOutCubic(seg(s, inFrom, inTo));
        const b = seg(s, outFrom, outTo);
        btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
      });
    };

    // Load the 5 instant stills right away
    STILLS.forEach(({ frame, url }) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (disposed || isRealFrame[frame]) return;
        frames[frame] = img;
        needsDraw = true;
      };
      img.src = url;
    });

    // Progressive hidden video decoding via requestVideoFrameCallback (skipped in reducedMotion)
    let hiddenVideo: HTMLVideoElement | null = null;
    const onVisibility = () => {
      if (!hiddenVideo) return;
      if (document.hidden) hiddenVideo.pause();
      else hiddenVideo.play().catch(() => {});
    };

    if (
      !reducedMotion &&
      typeof HTMLVideoElement !== "undefined" &&
      "requestVideoFrameCallback" in HTMLVideoElement.prototype
    ) {
      const video = document.createElement("video");
      hiddenVideo = video;
      video.src = FILM_URL;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";
      video.preload = "auto";
      video.style.cssText =
        "position:fixed;top:0;left:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:-1;";
      document.body.appendChild(video);

      const offW = window.innerWidth <= 760 ? 1120 : 1600;
      const offH = window.innerWidth <= 760 ? 630 : 900;
      const off = document.createElement("canvas");
      off.width = offW;
      off.height = offH;
      const offCtx = off.getContext("2d");

      let caught = 0;
      let pass = 1;
      const seen = new Uint8Array(361);
      let capturing = false;

      const onFrame = (_now: number, meta: { mediaTime: number }) => {
        if (disposed) return;
        const idx = clamp(Math.round(meta.mediaTime * 24), 0, 360);
        if (!seen[idx] && offCtx && !capturing) {
          seen[idx] = 1;
          caught++;
          capturing = true;
          try {
            offCtx.drawImage(video, 0, 0, offW, offH);
            off.toBlob(
              (blob) => {
                capturing = false;
                if (!blob || disposed) return;
                const url = URL.createObjectURL(blob);
                objectUrls.push(url);
                const img = new Image();
                img.onload = () => {
                  if (disposed) return;
                  frames[idx] = img;
                  isRealFrame[idx] = 1;
                  needsDraw = true;
                };
                img.src = url;
              },
              "image/jpeg",
              0.86
            );
          } catch {
            capturing = false;
          }
        }
        if (hiddenVideo && !disposed) {
          (video as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => void }).requestVideoFrameCallback(onFrame);
        }
      };

      video.addEventListener("ended", () => {
        if (disposed) return;
        if (caught / 361 < 0.93 && pass < 2) {
          pass++;
          video.currentTime = 0;
          video.play().catch(() => {});
        } else {
          video.remove();
          hiddenVideo = null;
        }
      });

      document.addEventListener("visibilitychange", onVisibility);
      (video as HTMLVideoElement & { requestVideoFrameCallback: (cb: typeof onFrame) => void }).requestVideoFrameCallback(onFrame);
      video.play().catch(() => {});
    }

    layout();
    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    if (document.fonts?.ready) {
      document.fonts.ready.then(layout).catch(() => {});
    }

    let s = Math.max(0, window.scrollY / Math.max(1, stageHeight));
    let lastDrawnS = -1;
    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      const goal = Math.max(0, window.scrollY / Math.max(1, stageHeight));
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      const changed = Math.abs(s - lastDrawnS) > 0.0002;
      if ((changed || needsDraw) && s <= 7.1) {
        lastDrawnS = s;
        needsDraw = false;

        let filmSec = timeAt(clamp(s, 0, 6));
        let frameIdx = Math.round(filmSec * 24);
        if (reducedMotion) {
          if (s < 0.9) frameIdx = 0;
          else if (s < 2.5) frameIdx = 121;
          else if (s < 4) frameIdx = 183;
          else if (s < 5) frameIdx = 264;
          else frameIdx = 360;
          filmSec = frameIdx / 24;
        }

        drawFrame(frameIdx, filmSec);
        updateOverlay(s0Ref.current, s, OVERLAY_TIMINGS.s0);
        updateOverlay(s1Ref.current, s, OVERLAY_TIMINGS.s1);
        updateOverlay(s2Ref.current, s, OVERLAY_TIMINGS.s2);
        updateOverlay(s3Ref.current, s, OVERLAY_TIMINGS.s3);
        updateOverlay(s4Ref.current, s, OVERLAY_TIMINGS.s4);
      }

      // Rail progress marker updates
      if (railRef.current && railBallRef.current && railFillRef.current) {
        const p = clamp(s / 6, 0, 1);
        railBallRef.current.style.transform = `translateY(${(p * railHeight).toFixed(2)}px) rotate(${(p * 900).toFixed(1)}deg)`;
        railFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
        railRef.current.style.opacity = s > 6.3 ? "0" : "1";
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
      document.removeEventListener("visibilitychange", onVisibility);
      if (hiddenVideo) hiddenVideo.remove();
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (!el) return;
    const dist = Math.abs(el.getBoundingClientRect().top);
    const instant = dist > window.innerHeight * 3;
    const block = targetId === "cobalt" || targetId === "world" ? "center" : "start";
    el.scrollIntoView({ behavior: instant ? "auto" : "smooth", block });
    window.history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <>
      {/* Fixed right progress rail with rolling SVG yarn ball */}
      <div ref={railRef} className="rail" aria-hidden="true">
        <div className="rail-line">
          <div ref={railFillRef} className="rail-fill" />
          <div ref={railBallRef} className="rail-ball">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
              <path d="M4.5 9.5C9.5 6.5 16 7.5 20.5 11.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M3 14C8.5 11 15 12 21 15.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M8 3.5C11.5 9 11 15 7.5 20.5" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M14.5 3.5C16.5 9 16 15.5 12.5 21" stroke="#7d070d" strokeWidth="1.4" />
              <path d="M5.5 17.5C10.5 18.5 15.5 17.5 19.5 14" stroke="#7d070d" strokeWidth="1.3" />
            </svg>
          </div>
        </div>
      </div>

      {/* Pinned 700svh scroll-scrubbed textile film */}
      <div id="top" ref={topRef} className="film-section">
        <div ref={stageRef} className="stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un ovillo de lana roja recorre un mundo tejido en crema, azul cobalto y amarillo arena que se revela como un tejido textil"
          />

          {/* s0: opening headline already visible at top */}
          <div id="s0" ref={s0Ref} className="say">
            <div className="say-inner">
              <h1>
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con una hebra.</span>
                </span>
              </h1>
              <p className="sub">
                <span className="ln">
                  <span>Guía experta de alfombras, medidas y tejidos para transformar tu hogar.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt beat */}
          <div id="s1" ref={s1Ref} className="say">
            <div className="say-inner">
              <h2 className="big">
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Tejidos lavables pensados para la vida real, niños y mascotas.</span>
                </span>
              </p>
              <a
                href="#cobalt"
                className="more"
                data-fade-btn=""
                onClick={(e) => handleAnchor(e, "cobalt")}
              >
                Ver alfombras lavables
              </a>
            </div>
          </div>

          {/* s2: Arena / Butter beat */}
          <div id="s2" ref={s2Ref} className="say">
            <div className="say-inner">
              <h2 className="big">
                <span className="ln">
                  <span>Arena.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Lana, yute y pelo largo tan cálidos que querrás andar descalzo.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Reveal beat */}
          <div id="s3" ref={s3Ref} className="say">
            <div className="say-inner">
              <p className="wait-word">
                <span className="ln">
                  <span>Espera.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s4: Final hold framing three faces */}
          <div id="s4" ref={s4Ref} className="say">
            <h2 className="s4-head">
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>tejido.</span>
              </span>
            </h2>
            <p className="sub s4-sub">
              <span className="ln">
                <span>Calidez, acústica y proporción exacta en cada estancia.</span>
              </span>
            </p>
            <a
              href="#simulador"
              className="btn s4-cta"
              data-fade-btn=""
              onClick={(e) => handleAnchor(e, "simulador")}
            >
              Calcular mi alfombra
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
