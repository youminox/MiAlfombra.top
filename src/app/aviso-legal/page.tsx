import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Aviso Legal y Contacto",
  description: `Datos identificativos del titular legal y contacto oficial de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-white sm:p-12">
          <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Aviso legal y contacto.
          </h1>
        </header>
        <div className="space-y-4 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-relaxed text-[#100d0c]/90">
          <p>
            <strong>Dominio:</strong> {SITE_DOMAIN} ({SITE_URL})
          </p>
          <p>
            <strong>Titular y responsable editorial:</strong>{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
          </p>
          <p>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </p>
          <p>
            <strong>Correo electrónico:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
          <p className="pt-2 text-base text-[#100d0c]/75">
            Para consultas editoriales, correcciones de fichas de producto, colaboraciones o
            asuntos legales, utiliza el correo indicado arriba. Respondemos normalmente en menos de
            48 horas hábiles.
          </p>
        </div>
      </div>
    </article>
  );
}
