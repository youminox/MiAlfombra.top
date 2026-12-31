import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelRugScrollFilm from "@/components/home/RavelRugScrollFilm";
import RavelRugShowcaseSection from "@/components/home/RavelRugShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import RugSizeSimulator from "@/components/RugSizeSimulator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Alfombras, Medidas, Decoración y Limpieza`,
  description:
    "Guía especializada en español sobre alfombras para salas, dormitorios, comedores, oficinas y exteriores. Simulador interactivo 2D de medidas, trucos de limpieza y comparativas de Lorena Canals, Paco Home, Benuta, Safavieh, nuLOOM, Loloi y BISSELL.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Alfombras, Simulador de Medidas y Comparativas Reales`,
    description:
      "Calcula la dimensión exacta de tu alfombra según tu estancia y muebles, domina la limpieza textil y compara las mejores alfombras lavables, persas, infantiles y de yute en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué tamaño de alfombra necesito para un sofá de 3 plazas en el salón?",
    a: "La regla de oro en interiorismo consiste en dejar sobresalir la alfombra unos 20 cm a cada lado del sofá y apoyar las patas delanteras encima. Para un sofá de 200 a 220 cm, suele funcionar una alfombra de 160×230 cm (5'×8') o 200×300 cm (6'7\"×10') en salones más amplios.",
  },
  {
    q: "¿Cuál es la mejor alfombra si tengo perros o gatos en casa?",
    a: "Conviene elegir alfombras de pelo bajo (5–8 mm) en tejido plano lavable en lavadora o polipropileno antimanchas (Lorena Canals, Lahome, Ruggable o Paco Home). Evita los bucles abiertos de lana sin cortar porque las uñas de los gatos los enganchan con facilidad.",
  },
  {
    q: "¿Qué margen debe quedar entre la mesa del comedor y el borde de la alfombra?",
    a: "Añade entre 60 y 70 cm adicionales por cada lado respecto al tablero de la mesa. Así las sillas permanecen completamente sobre la alfombra cuando se retiran para sentarse, evitando tropiezos y desgaste prematuro en el ribete.",
  },
  {
    q: "¿Todas las alfombras sirven para suelo radiante?",
    a: "No todas. Para aerotermia o suelo radiante es recomendable elegir alfombras finas con una resistencia térmica total inferior o igual a 0,15 m²K/W (TOG ≤ 1,5), evitando reversos gruesos de látex o espuma aislante que atrapan el calor.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel Knitwear Scroll Film (700svh pinned stage + rail ball) */}
      <RavelRugScrollFilm />

      {/* 2. Ravel Two-Row Showcase with Self-Drawing Continuous Red Yarn Thread */}
      <RavelRugShowcaseSection />

      {/* 3. Interactive 2D Rug Dimension, Furniture & Style Simulator */}
      <RugSizeSimulator compactTitle />

      {/* 3b. Live Amazon ES Star Rugs Showcase (Strict Hybrid Mode) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los análisis comerciales pilares de nuestra guía: rankings y pruebas de alfombras
                  lavables, yute, pelo largo, persas, infantiles, exterior, bases antideslizantes y
                  lava-aspiradoras BISSELL y Cecotec en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver archivo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-base font-black leading-snug tracking-[-0.025em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <span className="mt-auto pt-3 font-mono text-[11px] font-bold text-[#c8101a]">
                      Ver comparativa →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. The 8 Thematic Clusters / Silos */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Arquitectura Editorial · 8 Categorías
            </span>
            <h2
              className="mt-4 font-black tracking-[-0.055em] text-white"
              style={{ fontSize: "clamp(36px, 5vw, 68px)", lineHeight: 0.9 }}
            >
              Explora por estancia y cuidado.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                data-reveal=""
                className="group flex flex-col rounded-3xl border border-white/12 bg-white/[0.04] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a] hover:bg-white/[0.08]"
              >
                <span className="text-3xl" aria-hidden="true">
                  {c.icon}
                </span>
                <h3 className="mt-3 text-lg font-black leading-snug text-white group-hover:text-[#ff9da2]">
                  {c.shortName}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#ece0d8]/75 line-clamp-3">
                  {c.description}
                </p>
                <span className="mt-4 font-mono text-[11px] font-bold text-[#ff878e]">
                  {countByCluster.get(c.id) || 0} guías activas →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Guides (0 images, crisp typographic grid) */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias, Medidas y Limpieza
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías prácticas esenciales.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Explorar todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col rounded-3xl border border-[#100d0c]/14 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c]/55 hover:shadow-lg"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                    {info.readTime}
                  </span>
                  <h3 className="mt-2.5 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#0a2a9c]">
                    {info.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                    {info.metaDescription}
                  </p>
                  <span className="mt-4 font-mono text-[11px] font-bold text-[#0a2a9c]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f5ede7] py-16 sm:py-24">
        <div className="wrap max-w-4xl">
          <h2 className="ravel-h text-4xl sm:text-5xl">Preguntas frecuentes.</h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-3xl border border-[#100d0c]/15 bg-white p-6 open:border-[#c8101a]/45"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-black text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="font-mono text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-base leading-relaxed text-[#100d0c]/80">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
