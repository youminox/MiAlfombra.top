import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Divulgación transparente del Programa de Afiliados de Amazon en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-white sm:p-12">
          <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Aviso de afiliados de Amazon.
          </h1>
        </header>
        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-relaxed text-[#100d0c]/90">
          <p>
            <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras
            adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            {SITE_DOMAIN}, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}, correo{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            ), participa en el Programa de Afiliados de Amazon EU (<strong>amazon.es</strong>) y en
            el Programa de Asociados de Amazon (<strong>amazon.com</strong>), diseñados para ofrecer
            a los sitios web un medio para obtener comisiones por publicidad mediante la creación de
            enlaces hacia Amazon.
          </p>
          <p>
            Los precios y la disponibilidad de los productos pueden variar en cualquier momento en
            Amazon y siempre prevalece la información mostrada en el momento de la compra en la
            plataforma oficial. Utilizar nuestros enlaces no implica ningún recargo adicional para
            el comprador. Todos los enlaces salientes hacia Amazon llevan los atributos{" "}
            <code>rel=&quot;nofollow sponsored&quot;</code> conforme a las directrices de Google.
          </p>
        </div>
      </div>
    </article>
  );
}
