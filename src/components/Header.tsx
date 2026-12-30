"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);

    const onScroll = () => {
      const isHome = window.location.pathname === "/";
      const threshold = isHome ? window.innerHeight * 6.5 : 40;
      setScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const navLinks = [
    { label: "Colecciones", href: "/#knits" },
    { label: "Simulador", href: "/simulador-medidas-alfombra/" },
    { label: "Lavables", href: "/categoria/alfombras-lavables/" },
    { label: "Guías", href: "/guias/" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-10 transition-colors duration-300 ${
        scrolled || menuOpen
          ? "bg-[#ece0d8]/95 backdrop-blur-md border-b border-[#100d0c]/10"
          : "bg-transparent"
      }`}
    >
      <nav
        aria-label="Navegación principal"
        className="flex items-center justify-between px-[var(--pad)] py-[18px]"
      >
        <Link
          href="/#top"
          className="text-[29px] sm:text-[34px] font-black tracking-[-0.06em] leading-none text-[#100d0c] transition-colors hover:text-[#c8101a]"
        >
          MiAlfombra<span className="text-[#c8101a]">.</span>
        </Link>

        <div className="hidden items-center gap-[clamp(18px,2.4vw,38px)] md:flex">
          {navLinks.map((lnk) => (
            <Link
              key={lnk.label}
              href={lnk.href}
              className="text-[18px] font-semibold tracking-[-0.02em] text-[#100d0c] transition-colors hover:text-[#c8101a]"
            >
              {lnk.label}
            </Link>
          ))}

          <div
            role="group"
            aria-label="Región de tienda Amazon"
            className="flex items-center rounded-full border border-[#100d0c]/15 bg-white/70 p-0.5 text-xs font-bold"
          >
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "ES" ? "bg-[#100d0c] text-[#ece0d8]" : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "US" ? "bg-[#100d0c] text-[#ece0d8]" : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              US/Lat
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-full border border-[#100d0c]/20 bg-[#ece0d8]/85 px-4 py-1.5 text-sm font-black text-[#100d0c] md:hidden"
          aria-expanded={menuOpen}
          aria-label="Abrir menú de navegación"
        >
          {menuOpen ? "Cerrar" : "Menú"}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#100d0c]/10 bg-[#ece0d8] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((lnk) => (
              <Link
                key={lnk.label}
                href={lnk.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-lg font-black text-[#100d0c] hover:text-[#c8101a]"
              >
                {lnk.label}
              </Link>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <span className="text-xs font-bold text-[#100d0c]/70">Tienda Amazon:</span>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("ES")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  region === "ES" ? "bg-[#100d0c] text-white" : "bg-white text-[#100d0c]"
                }`}
              >
                España
              </button>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("US")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  region === "US" ? "bg-[#100d0c] text-white" : "bg-white text-[#100d0c]"
                }`}
              >
                USA / Latam
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
