import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Política de privacidad y protección de datos personales de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-white sm:p-12">
          <h1 className="text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Política de privacidad.
          </h1>
        </header>
        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-relaxed text-[#100d0c]/90">
          <p>
            El sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , con domicilio en <strong>{LEGAL_OWNER.address}</strong> y correo electrónico de
            contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="ravel-h text-2xl pt-2">Datos recopilados y finalidad.</h2>
          <p>
            Este sitio no exige registro de cuenta para leer guías ni usar el simulador de medidas.
            Si utilizas el asistente de chat integrado, los mensajes enviados se almacenan de forma
            segura para responder tus consultas y mejorar las recomendaciones editoriales.
            Registramos métricas anónimas de clics hacia enlaces comerciales de Amazon únicamente
            para estadísticas internas de rendimiento editorial.
          </p>
          <h2 className="ravel-h text-2xl pt-2">Publicidad y cookies de terceros.</h2>
          <p>
            {SITE_DOMAIN} utiliza Google AdSense para mostrar publicidad automática y puede emplear
            almacenamiento local (<code>localStorage</code>) para recordar tu región preferida de
            Amazon (España o USA/Latam). Puedes consultar y gestionar las cookies desde la
            configuración de tu navegador.
          </p>
          <h2 className="ravel-h text-2xl pt-2">Derechos de los usuarios.</h2>
          <p>
            Puedes solicitar acceso, rectificación o eliminación de cualquier consulta enviada a
            través del chat escribiendo a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
