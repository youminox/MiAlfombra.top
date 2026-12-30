import Link from "next/link";
import { SITE_DOMAIN } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="bg-[#ece0d8] pb-24 pt-36">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-5 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-4 text-lg text-[#100d0c]/80">
          La dirección que buscas no existe o se ha movido en {SITE_DOMAIN}. Vuelve a la portada o
          calcula la medida exacta de tu alfombra.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn">
            Ir a la portada
          </Link>
          <Link href="/simulador-medidas-alfombra/" className="more">
            Abrir simulador de medidas
          </Link>
        </div>
      </div>
    </section>
  );
}
