import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description: `Condiciones de uso, propiedad intelectual y limitación de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-white sm:p-12">
          <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Términos y condiciones.
          </h1>
        </header>
        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-relaxed text-[#100d0c]/90">
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}, contacto:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            ), implica la aceptación de estos términos de uso.
          </p>
          <p>
            Todas las guías, cálculos del simulador 2D, tablas comparativas y recomendaciones de
            limpieza tienen carácter meramente informativo y orientativo. Antes de aplicar
            productos químicos o lavar una alfombra en lavadora, verifica siempre la etiqueta del
            fabricante y realiza una prueba en una esquina poco visible.
          </p>
          <p>
            Los contenidos originales, estructura y código de {SITE_DOMAIN} están protegidos por la
            legislación aplicable de propiedad intelectual. Queda prohibida su reproducción total o
            masiva sin autorización expresa por escrito.
          </p>
        </div>
      </div>
    </article>
  );
}
