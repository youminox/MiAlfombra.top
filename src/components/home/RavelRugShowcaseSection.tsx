"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

const NATURAL_RUG_IMG = "/images/articles/mejores-alfombras-yute-fibras-naturales-salon.webp";
const WASHABLE_RUG_IMG = "/images/articles/mejores-alfombras-lavables-lavadora-calidad-precio.webp";

export default function RavelRugShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const card1Ref = useRef<HTMLDivElement | null>(null);
  const card2Ref = useRef<HTMLDivElement | null>(null);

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

      addCenter(card1Ref.current);
      if (mobile) {
        const r1 = card1Ref.current?.getBoundingClientRect();
        const r2 = card2Ref.current?.getBoundingClientRect();
        if (r1 && r2) {
          points.push([startX, (r1.bottom - sRect.top + r2.top - sRect.top) / 2]);
        }
      }
      addCenter(card2Ref.current);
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

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildPath);
      window.removeEventListener("load", buildPath);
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
            <div ref={card1Ref} className="rug-specimen">
              <span className="rug-fringe" aria-hidden="true" />
              <div className="rug-specimen-frame">
                <img
                  src={NATURAL_RUG_IMG}
                  alt="Alfombra de yute trenzado y fibras naturales en un salón comedor luminoso sobre suelo de madera"
                  width={840}
                  height={560}
                  loading="lazy"
                  className="rug-specimen-img"
                />
                <div className="rug-spec-tag">
                  <span>Lana Virgen &amp; Yute</span>
                  <span className="rug-spec-dot" aria-hidden="true">·</span>
                  <span>200×300 cm · Nudo Denso</span>
                </div>
              </div>
              <span className="rug-fringe rug-fringe--bottom" aria-hidden="true" />
            </div>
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
          <div className="row-copy" style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}>
            <h3>El Tejido Lavable.</h3>
            <p>
              Tejido plano y base antideslizante preparados para lavadora doméstica, huellas de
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
            <div ref={card2Ref} className="rug-specimen rug-specimen--cobalt">
              <span className="rug-fringe" aria-hidden="true" />
              <div className="rug-specimen-frame">
                <img
                  src={WASHABLE_RUG_IMG}
                  alt="Alfombra lavable en lavadora de tejido plano y perfil bajo instalada en un salón familiar"
                  width={840}
                  height={560}
                  loading="lazy"
                  className="rug-specimen-img"
                />
                <div className="rug-spec-tag rug-spec-tag--cobalt">
                  <span>Lavable en Lavadora</span>
                  <span className="rug-spec-dot" aria-hidden="true">·</span>
                  <span>Base TPR Antideslizante</span>
                </div>
              </div>
              <span className="rug-fringe rug-fringe--bottom" aria-hidden="true" />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
