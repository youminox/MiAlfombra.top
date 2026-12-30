"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

const WORLD_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_064058_ca23f418-4a3a-4240-9dec-aa42c3b03f8e.png";
const COBALT_IMG =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261219_064057_afe92c50-a1db-4478-8a75-fb5ac826c368.png";

export default function RavelRugShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const img1Ref = useRef<HTMLImageElement | null>(null);
  const img2Ref = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!section || !svg || !path) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;

    const buildPath = () => {
      const sRect = section.getBoundingClientRect();
      const W = Math.max(1, sRect.width);
      const H = Math.max(1, sRect.height);
      const mobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(H));

      const startX = mobile ? W - 9 : W - 26;
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const points: [number, number][] = [[startX, 0]];
      const addCenter = (el: HTMLElement | null) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left - sRect.left + r.width / 2;
        const cy = r.top - sRect.top + r.height / 2;
        points.push([cx, cy]);
      };

      addCenter(img1Ref.current);
      if (mobile) {
        const r1 = img1Ref.current?.getBoundingClientRect();
        const r2 = img2Ref.current?.getBoundingClientRect();
        if (r1 && r2) {
          points.push([startX, (r1.bottom - sRect.top + r2.top - sRect.top) / 2]);
        }
      }
      addCenter(img2Ref.current);
      points.push([mobile ? startX : W * 0.68, H]);

      let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1];
        const [x1, y1] = points[i];
        const m = (y1 - y0) * 0.55;
        d += ` C ${x0.toFixed(1)} ${(y0 + m).toFixed(1)}, ${x1.toFixed(1)} ${(y1 - m).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    };

    const updateDash = () => {
      if (reducedMotion || !totalLen) return;
      const sRect = section.getBoundingClientRect();
      const sectionTop = window.scrollY + sRect.top;
      const sectionHeight = Math.max(1, sRect.height);
      const raw = (window.scrollY + window.innerHeight * 0.72 - sectionTop) / sectionHeight;
      const p = Math.min(1, Math.max(0, raw));
      path.style.strokeDashoffset = `${(totalLen * (1 - p)).toFixed(1)}`;
    };

    buildPath();
    const onScroll = () => updateDash();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildPath);
    window.addEventListener("load", buildPath);
    if (document.fonts?.ready) {
      document.fonts.ready.then(buildPath).catch(() => {});
    }

    const i1 = img1Ref.current;
    const i2 = img2Ref.current;
    i1?.addEventListener("load", buildPath);
    i2?.addEventListener("load", buildPath);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildPath);
      window.removeEventListener("load", buildPath);
      i1?.removeEventListener("load", buildPath);
      i2?.removeEventListener("load", buildPath);
    };
  }, []);

  return (
    <section id="knits" ref={sectionRef}>
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="knits-inner">
        <h2 className="knits-title">
          Dos tramas.
          <br />
          Una misma hebra.
        </h2>

        <article id="world" className="row">
          <div className="row-visual">
            <img
              ref={img1Ref}
              src={WORLD_IMG}
              alt="Textura de punto tejido en colinas crema, olas azules y dunas arena unidas por un hilo rojo"
              width={1000}
              height={1000}
              loading="lazy"
              className="row-img"
            />
          </div>
          <div className="row-copy">
            <h3>La Trama Natural.</h3>
            <p>
              Lana virgen, yute trenzado y relieves bouclé que anclan el sofá, absorben el eco del
              comedor y transforman la sensación térmica del suelo todo el año.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link href="/categoria/alfombras-salon-modernas/" className="btn">
                Ver salón y yute
              </Link>
              <Link href="/categoria/alfombras-dormitorio-pelo-largo/" className="more">
                Lana y pelo largo
              </Link>
            </div>
          </div>
        </article>

        <article id="cobalt" className="row">
          <div
            className="row-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>El Cobalto Lavable.</h3>
            <p>
              Tejido denso y base antideslizante preparados para lavadora doméstica, huellas de
              mascotas y derrames diarios sin deformarse ni destilar tinte.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link href="/categoria/alfombras-lavables/" className="btn">
                Explorar lavables
              </Link>
              <Link href="/categoria/limpieza-cuidado-alfombras/" className="more">
                Lava-aspiradoras
              </Link>
            </div>
          </div>
          <div className="row-visual" style={{ order: 2 }}>
            <img
              ref={img2Ref}
              src={COBALT_IMG}
              alt="Tejido acanalado denso en color azul cobalto de alta resistencia para uso doméstico diario"
              width={1000}
              height={1000}
              loading="lazy"
              className="row-img"
            />
          </div>
        </article>
      </div>
    </section>
  );
}
