import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial",
  description: `Conoce cómo investigamos, comparamos y verificamos cada alfombra, base antideslizante y lava-aspiradora en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white sm:text-6xl">
            Sobre nosotros.
          </h1>
          <p className="mt-4 text-base text-[#ece0d8]/82">
            {SITE_DOMAIN} es un medio editorial independiente en español fundado por{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}).
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-relaxed text-[#100d0c]/90">
          <h2 className="ravel-h text-3xl">Cómo investigamos y evaluamos los productos.</h2>
          <p>
            No inventamos puntuaciones ni estrellas falsas. Cada comparativa y análisis individual
            de {SITE_DOMAIN} parte de datos verificables de fabricantes y tiendas oficiales de
            Amazon España y Amazon USA/Latinoamérica: composición exacta de fibras, gramaje en g/m²,
            altura de pelo en milímetros, tipo de reverso, certificaciones OEKO-TEX Standard 100 o
            ausencia de BPA/formamida en modelos infantiles, compatibilidad térmica con suelo
            radiante (TOG) y potencia real de succión/vapor en lava-aspiradoras.
          </p>
          <ul className="space-y-2 rounded-2xl bg-[#f5ede7] p-5 text-base">
            <li>• Verificación de disponibilidad real en Amazon España y USA/Latam.</li>
            <li>• Análisis honesto de puntos fuertes y limitaciones según tipo de hogar.</li>
            <li>• Equivalencias exactas entre centímetros (cm) y pies imperiales (ft).</li>
            <li>• Actualización y transparencia de enlaces comerciales de afiliación.</li>
          </ul>
          <h2 className="ravel-h text-3xl pt-4">Independencia y contacto editorial.</h2>
          <p>
            Cuando detectes un dato de fabricante actualizado o desees sugerir una comparativa,
            escríbenos a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
