export const SITE_DOMAIN = "MiAlfombra.top";
export const SITE_NAME = "MiAlfombra.top";
export const SITE_URL = "https://mialfombra.top";
export const SITE_TAGLINE =
  "Guía de Alfombras, Medidas, Decoración y Limpieza en Español";
export const LAUNCH_DATE_ISO = "2026-12-30";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    id: "alfombras-lavables",
    name: "Alfombras Lavables en Lavadora para Hogar, Mascotas y Cocina",
    shortName: "Lavables",
    description:
      "Alfombras diseñadas para lavarse en lavadora doméstica, resistentes a manchas y mascotas: Lorena Canals, Ruggable, Lahome, Benuta Nest, Paco Home y nuLOOM Washable.",
    accent: "#0a2a9c",
    icon: "🧺",
  },
  {
    id: "alfombras-salon-modernas",
    name: "Alfombras de Salón, Comedor y Fibras Naturales (Yute y Sisal)",
    shortName: "Salón y Yute",
    description:
      "Piezas geométricas, escandinavas y tejidos vegetales en yute, sisal y bouclé para unificar salas y comedores: Paco Home, Benuta Greta, Tapiso, nuLOOM Rigo, Safavieh y JONATHAN Y.",
    accent: "#7a4a00",
    icon: "🛋️",
  },
  {
    id: "alfombras-dormitorio-pelo-largo",
    name: "Alfombras para Dormitorio, Pelo Largo Shaggy y Lana Natural",
    shortName: "Dormitorio",
    description:
      "Alfombras mullidas shaggy, piel sintética y lana natural con alto confort térmico y acústico para dormitorios principales: Safavieh Hudson Shag, Benuta Pure Rocco, Paco Home y Tapiso.",
    accent: "#c8101a",
    icon: "🛏️",
  },
  {
    id: "alfombras-persas-vintage",
    name: "Alfombras Persas, Orientales, Kilim y Vintage Desgastadas",
    shortName: "Persas y Vintage",
    description:
      "Medallones orientales, diseños desgastados efecto vintage, kilims geométricos y jacquard belga: Loloi II Layla, Rifle Paper Co. x Loloi, Safavieh Madison, Louis de Poortere y Nourison.",
    accent: "#c8101a",
    icon: "🏛️",
  },
  {
    id: "alfombras-infantiles-juego",
    name: "Alfombras Infantiles, Bebés Acolchadas XPE y Cuarto de Juegos",
    shortName: "Infantiles",
    description:
      "Alfombras atóxicas sin BPA ni formamida para gateo, mantas plegables XPE reversibles y modelos infantiles lavables de algodón: Lorena Canals Kids, Skip Hop, Parklon, Homcom y Melissa & Doug.",
    accent: "#0a2a9c",
    icon: "🧸",
  },
  {
    id: "alfombras-exterior-oficina",
    name: "Alfombras de Exterior, Sillas de Oficina, Pasilleras y Vinílicas",
    shortName: "Exterior y Oficina",
    description:
      "Modelos impermeables con protección UV para terrazas y jardines, protectores de parquet para sillas de oficina, pasilleras runner y alfombras vinílicas: Safavieh Courtyard, Outsunny, Floortex, Vilber y Ottomanson.",
    accent: "#7a4a00",
    icon: "🌿",
  },
  {
    id: "bases-antideslizantes-fijacion",
    name: "Bases Antideslizantes Bajo Alfombra, Mallas, Cintas y Tensores",
    shortName: "Antideslizantes",
    description:
      "Mallas de agarre, fieltros con caucho natural para parquet y suelo radiante, cintas de doble cara sin residuos y tensores antiesquinas: Gorilla Grip, RugPadUSA, Veken, Floordirekt, NeverCurl y XFasten.",
    accent: "#0a2a9c",
    icon: "🧲",
  },
  {
    id: "limpieza-cuidado-alfombras",
    name: "Lava-Aspiradoras de Alfombras, Quitamanchas Enzimáticos y Cuidado",
    shortName: "Limpieza",
    description:
      "Máquinas de inyección-extracción con vapor, limpiadores enzimáticos para mascotas, cepillos antimanchas y rodillos quitapelos: BISSELL SpotClean, Cecotec Conga, Kärcher SE, Rowenta, Shark, Rocco & Roxie y Vanish.",
    accent: "#c8101a",
    icon: "✨",
  },
];

export function getClusterById(id: string): ClusterDefinition | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
