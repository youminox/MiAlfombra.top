import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Mapa del Sitio",
  description: `Índice HTML completo de páginas, categorías y artículos publicados activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap space-y-10">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Rastreo HTML Limpio
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white sm:text-6xl">
            Mapa del sitio.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#ece0d8]/80">
            Solo se listan páginas principales y los {published.length} artículos activos e
            indexables en este momento.
          </p>
        </header>

        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 sm:p-8">
          <h2 className="ravel-h text-2xl sm:text-3xl">Páginas principales y legales.</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm font-bold">
            <li><Link href="/" className="text-[#c8101a] hover:underline">Inicio</Link></li>
            <li><Link href="/simulador-medidas-alfombra/" className="text-[#c8101a] hover:underline">Simulador de Medidas 2D</Link></li>
            <li><Link href="/guias/" className="text-[#c8101a] hover:underline">Todas las Guías</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="text-[#c8101a] hover:underline">CARLOS EDEN LINGAN BORJA (Propietario)</Link></li>
            <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a] hover:underline">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a] hover:underline">Aviso de Afiliados de Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a] hover:underline">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a] hover:underline">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="hover:text-[#c8101a] hover:underline">Aviso Legal y Contacto</Link></li>
          </ul>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {CLUSTERS.map((c) => {
            const list = published.filter((a) => a.cluster === c.id);
            return (
              <section
                key={c.id}
                className="rounded-3xl border border-[#100d0c]/15 bg-white p-6"
              >
                <h2 className="text-xl font-black text-[#100d0c]">
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.icon} {c.name} ({list.length})
                  </Link>
                </h2>
                <ul className="mt-4 space-y-2 text-sm">
                  {list.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/${a.slug}/`}
                        className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
