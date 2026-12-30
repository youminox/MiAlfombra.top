import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} — Propietario Legal y Responsable Editorial`,
  description: `Perfil oficial de ${LEGAL_OWNER.name} (Charlie Lingan), fundador, propietario legal y responsable editorial de ${SITE_DOMAIN}, con domicilio en ${LEGAL_OWNER.address}.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} | ${SITE_DOMAIN}`,
    description: `Titularidad legal, autoría y compromiso de transparencia editorial de ${SITE_DOMAIN}.`,
  },
};

export default function OwnerPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#profile`,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        name: `${LEGAL_OWNER.name} — Propietario de ${SITE_DOMAIN}`,
        inLanguage: "es",
        mainEntity: {
          "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        email: LEGAL_OWNER.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lima",
          addressCountry: "PE",
        },
        url: LEGAL_OWNER.officialSite,
        sameAs: [LEGAL_OWNER.officialSite],
        jobTitle: `Fundador y Responsable Editorial de ${SITE_DOMAIN}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-8">
          <nav
            aria-label="Ruta de navegación"
            className="flex items-center gap-2 font-mono text-xs font-semibold text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-[#100d0c]">{LEGAL_OWNER.name}</span>
          </nav>

          <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Titularidad Legal · E-E-A-T · Transparencia
            </span>
            <h1
              className="mt-5 font-black tracking-[-0.05em] text-white"
              style={{ fontSize: "clamp(34px, 5.2vw, 62px)", lineHeight: 0.94 }}
            >
              {LEGAL_OWNER.name}.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/82">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página acredita con total claridad la
              titularidad, autoría y compromiso de transparencia del proyecto ante los lectores,
              Google AdSense y el Programa de Afiliados de Amazon.
            </p>
          </header>

          <div className="space-y-8 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 shadow-sm sm:p-10">
            <section className="space-y-4">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Por qué creé {SITE_DOMAIN}: la visión editorial de Charlie Lingan.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Elegir una alfombra parece sencillo hasta que llega a casa y queda desproporcionada
                frente al sofá, resbala sobre el parquet, retiene el calor del suelo radiante o se
                arruina al intentar quitar la primera mancha de café o mascota. Creé{" "}
                <strong>{SITE_DOMAIN}</strong> con un propósito cercano y práctico: ayudar a los
                lectores de habla hispana a resolver sus dudas reales de decoración, medidas y
                mantenimiento textil para tomar mejores decisiones de compra mediante guías claras
                y comparativas honestas.
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Además de contrastar fichas técnicas reales de marcas como Lorena Canals, Paco Home,
                Benuta, Safavieh, nuLOOM, Loloi, Gorilla Grip y BISSELL en Amazon, diseñamos un{" "}
                <Link
                  href="/simulador-medidas-alfombra/"
                  className="font-bold text-[#c8101a] underline"
                >
                  Simulador Interactivo 2D de Medidas de Alfombra
                </Link>{" "}
                que te permite comprobar la proporción exacta en plano antes de gastar un euro o un
                dólar.
              </p>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Trayectoria y respaldo empresarial.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Mi labor como emprendedor digital y editor independiente se apoya en años de
                experiencia creando marcas propias, comercio electrónico y guías prácticas de
                compra. Como referencia profesional de mi trayectoria empresarial, he desarrollado y
                respaldado proyectos como <strong>You Minox</strong>, <strong>Venzzio</strong> y{" "}
                <strong>Proflimsa</strong>, trasladando el mismo rigor operativo y de servicio al
                lector a cada publicación de {SITE_DOMAIN}.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                    Referencia Empresarial
                  </p>
                  <p className="mt-1 text-lg font-black text-[#100d0c]">You Minox</p>
                  <p className="mt-1 text-xs text-[#100d0c]/75">
                    Innovación digital, medios especializados y tecnología aplicada.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                    Referencia Empresarial
                  </p>
                  <p className="mt-1 text-lg font-black text-[#100d0c]">Venzzio</p>
                  <p className="mt-1 text-xs text-[#100d0c]/75">
                    Estándares de calidad, diseño y comercio orientado al cliente.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7a4a00]">
                    Referencia Empresarial
                  </p>
                  <p className="mt-1 text-lg font-black text-[#100d0c]">Proflimsa</p>
                  <p className="mt-1 text-xs text-[#100d0c]/75">
                    Experiencia práctica en higiene, limpieza y cuidado de superficies.
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">Contacto directo y web oficial.</h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Si tienes dudas sobre alguna guía, quieres proponer una comparativa de alfombras o
                deseas contactarme por motivos editoriales, comerciales o legales, puedes escribirme
                directamente al correo electrónico{" "}
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-black text-[#c8101a] underline"
                >
                  {LEGAL_OWNER.email}
                </a>
                .
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Puedes conocer más sobre mi trabajo, publicaciones y proyectos digitales en mi web
                oficial{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                >
                  charlielingan.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </article>
    </>
  );
}
