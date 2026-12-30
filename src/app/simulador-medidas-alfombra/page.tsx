import type { Metadata } from "next";
import RugSizeSimulator from "@/components/RugSizeSimulator";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Simulador de Medidas de Alfombra 2D (Salón, Dormitorio y Comedor)",
  description:
    "Calcula la dimensión exacta de tu alfombra en cm y pies según las medidas de la estancia, distribución de muebles, estilo decorativo, mascotas y suelo radiante.",
  alternates: { canonical: `${SITE_URL}/simulador-medidas-alfombra/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/simulador-medidas-alfombra/`,
    title: `Simulador Interactivo de Medidas de Alfombra | ${SITE_DOMAIN}`,
    description:
      "Plano cenital a escala para acertar con la alfombra de tu salón, comedor, dormitorio, oficina o terraza.",
  },
};

export default function SimuladorPage() {
  return (
    <div className="pt-20">
      <RugSizeSimulator />
      <section className="bg-[#ece0d8] py-16">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="ravel-h text-3xl sm:text-5xl">
            Cómo interpretar el margen recomendado.
          </h2>
          <p className="text-[17px] leading-relaxed text-[#100d0c]/85">
            Una alfombra demasiado pequeña fragmenta el salón y hace que el sofá parezca flotar
            sobre el suelo; por el contrario, cubrir toda la habitación de pared a pared genera un
            efecto moqueta que resta amplitud visual. Las tres reglas de oro que aplica este
            simulador se basan en la proporción de los muebles principales y no únicamente en los
            metros cuadrados totales.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3 font-mono text-xs font-bold uppercase">Estancia</th>
                  <th className="px-4 py-3 font-mono text-xs font-bold uppercase">Regla principal</th>
                  <th className="px-4 py-3 font-mono text-xs font-bold uppercase">Medidas más habituales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                <tr>
                  <td className="px-4 py-3 font-black">Salón / Sala</td>
                  <td className="px-4 py-3">20 cm extra por cada lado del sofá, patas delanteras dentro.</td>
                  <td className="px-4 py-3">160×230 cm (5&apos;3&quot;×7&apos;6&quot;) · 200×300 cm</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-black">Dormitorio</td>
                  <td className="px-4 py-3">Regla 2/3 bajo la cama sobresaliendo 50 cm en cada costado.</td>
                  <td className="px-4 py-3">160×230 cm · 200×290 cm · 240×340 cm</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-black">Comedor</td>
                  <td className="px-4 py-3">Mesa + 60–70 cm por lado para retirar sillas sin enganche.</td>
                  <td className="px-4 py-3">200×300 cm · 240×340 cm · Ø 240 cm</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-black">Oficina</td>
                  <td className="px-4 py-3">Escritorio + 90–115 cm para el recorrido de la silla.</td>
                  <td className="px-4 py-3">140×200 cm · 160×230 cm · 120×140 cm</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
