export type RoomType = "salon" | "dormitorio" | "comedor" | "oficina" | "exterior" | "pasillo";

export type DecorStyle =
  | "nordico"
  | "moderno"
  | "mediterraneo"
  | "boho"
  | "clasico"
  | "minimalista";

export type FloorTone = "madera-clara" | "madera-oscura" | "gris-cemento" | "beige-ceramica";

export interface SimulatorRecommendation {
  primarySizeCm: string;
  primarySizeFt: string;
  smallerSizeCm: string;
  largerSizeCm: string;
  rugW: number;
  rugL: number;
  shape: "rectangular" | "redonda";
  wallMarginW: number;
  wallMarginL: number;
  warning: string | null;
  ruleLabel: string;
  ruleExplanation: string;
  material: string;
  pileHeight: string;
  backingAdvice: string;
  colorPalette: string[];
  togNote: string;
  products: {
    name: string;
    reason: string;
    priceRange: string;
    queryES: string;
    queryUS: string;
  }[];
  relatedClusterSlug: string;
  relatedClusterLabel: string;
}

export interface RoomPreset {
  id: RoomType;
  label: string;
  shortLabel: string;
  defaultW: number;
  defaultL: number;
  furnitureLabel: string;
  defaultFurnW: number;
  defaultFurnL: number;
  layouts: { id: string; label: string; desc: string }[];
}

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: "salon",
    label: "Sala / Salón",
    shortLabel: "Salón",
    defaultW: 400,
    defaultL: 520,
    furnitureLabel: "Ancho × Fondo del sofá (cm)",
    defaultFurnW: 240,
    defaultFurnL: 95,
    layouts: [
      { id: "front-legs", label: "Patas delanteras dentro", desc: "Estándar de interiorismo: equilibra proporción y precio." },
      { id: "all-on", label: "Todos los muebles encima", desc: "Salones amplios o espacios abiertos: máxima unidad visual." },
      { id: "floating", label: "Solo bajo mesa de centro", desc: "Salas pequeñas: respira suelo alrededor sin sobrecargar." },
    ],
  },
  {
    id: "dormitorio",
    label: "Dormitorio / Recámara",
    shortLabel: "Dormitorio",
    defaultW: 340,
    defaultL: 400,
    furnitureLabel: "Ancho × Largo de la cama (cm)",
    defaultFurnW: 150,
    defaultFurnL: 200,
    layouts: [
      { id: "two-thirds", label: "Regla 2/3 inferiores", desc: "Deja fuera las mesitas y arropa ambos pies al despertar." },
      { id: "full-bed", label: "Bajo toda la cama y mesitas", desc: "Aspecto hotel boutique con marco mullido perimetral." },
      { id: "runners", label: "Caminos laterales / Pie", desc: "Ideal si tienes cajones bajo la cama o poco margen." },
    ],
  },
  {
    id: "comedor",
    label: "Comedor",
    shortLabel: "Comedor",
    defaultW: 360,
    defaultL: 440,
    furnitureLabel: "Ancho × Largo de la mesa (cm)",
    defaultFurnW: 100,
    defaultFurnL: 180,
    layouts: [
      { id: "chairs-on", label: "Mesa + sillas retiradas (+65 cm)", desc: "Evita que las patas traseras enganchen el borde." },
      { id: "round-table", label: "Mesa redonda (diámetro en Ancho)", desc: "Proporción circular armoniosa de +60 cm por lado." },
    ],
  },
  {
    id: "oficina",
    label: "Oficina / Despacho",
    shortLabel: "Oficina",
    defaultW: 300,
    defaultL: 340,
    furnitureLabel: "Ancho × Fondo del escritorio (cm)",
    defaultFurnW: 140,
    defaultFurnL: 70,
    layouts: [
      { id: "chair-roll", label: "Giro completo de silla", desc: "Cubre el escritorio y el retroceso de 90 cm de la silla." },
      { id: "under-chair", label: "Solo zona de silla", desc: "Alfombrilla protectora compacta antiarañazos de parquet." },
    ],
  },
  {
    id: "exterior",
    label: "Exterior / Terraza",
    shortLabel: "Exterior",
    defaultW: 320,
    defaultL: 420,
    furnitureLabel: "Ancho × Fondo del sofá exterior (cm)",
    defaultFurnW: 200,
    defaultFurnL: 90,
    layouts: [
      { id: "patio-zone", label: "Delimitar zona lounge", desc: "Agrupa sofá, mesa baja y butacas frente a la intemperie." },
      { id: "outdoor-dining", label: "Mesa terraza (+60 cm)", desc: "Fibras PP resistentes a rayos UV y lluvia." },
    ],
  },
  {
    id: "pasillo",
    label: "Pasillo / Recibidor",
    shortLabel: "Pasillo",
    defaultW: 110,
    defaultL: 360,
    furnitureLabel: "Zona libre de puertas (Ancho × Largo)",
    defaultFurnW: 90,
    defaultFurnL: 280,
    layouts: [
      { id: "runner-full", label: "Pasillera corrida", desc: "Deja 10–15 cm de suelo visto en cada borde lateral." },
    ],
  },
];

const STANDARD_RECT_SIZES: [number, number, string][] = [
  [80, 150, "2'7\"×5'"],
  [80, 250, "2'7\"×8'2\""],
  [80, 300, "2'7\"×10'"],
  [120, 170, "4'×5'7\""],
  [140, 200, "4'7\"×6'7\""],
  [160, 230, "5'3\"×7'6\""],
  [170, 240, "5'7\"×7'10\""],
  [200, 290, "6'7\"×9'6\""],
  [200, 300, "6'7\"×9'10\""],
  [240, 340, "7'10\"×11'2\""],
  [250, 350, "8'2\"×11'6\""],
  [300, 400, "9'10\"×13'1\""],
];

const STANDARD_ROUND_SIZES: [number, string][] = [
  [120, "4' Ø"],
  [160, "5'3\" Ø"],
  [200, "6'7\" Ø"],
  [240, "7'10\" Ø"],
  [280, "9'2\" Ø"],
];

function cmToFtPair(w: number, l: number): string {
  const ftW = (w / 30.48).toFixed(1).replace(/\.0$/, "");
  const ftL = (l / 30.48).toFixed(1).replace(/\.0$/, "");
  return `${ftW}'×${ftL}'`;
}

function getColorAdvice(style: DecorStyle, floor: FloorTone): string[] {
  if (floor === "madera-oscura") {
    return style === "clasico"
      ? ["Crema envejecido", "Azul mineral", "Terracota lavado"]
      : ["Arena cálida", "Hueso natural", "Beige avena"];
  }
  if (floor === "gris-cemento") {
    return style === "nordico"
      ? ["Blanco roto", "Roble arena", "Gris topo cálido"]
      : ["Terracota suave", "Verde salvia", "Ocre mostaza"];
  }
  if (floor === "beige-ceramica") {
    return style === "mediterraneo"
      ? ["Azul índigo/cobalto", "Yute tostado", "Oliva apagado"]
      : ["Marrón chocolate", "Arcilla", "Carbón suave"];
  }
  // madera-clara
  return style === "boho"
    ? ["Terracota", "Crema bereber", "Caramelo"]
    : style === "moderno"
    ? ["Gris perla", "Verde salvia", "Azul petróleo"]
    : ["Yute natural", "Topo arena", "Blanco marfil"];
}

export function calculateRugRecommendation(params: {
  room: RoomType;
  roomW: number;
  roomL: number;
  furnW: number;
  furnL: number;
  layoutId: string;
  style: DecorStyle;
  floor: FloorTone;
  hasPets: boolean;
  hasKids: boolean;
  heatedFloor: boolean;
  wantsWashable: boolean;
}): SimulatorRecommendation {
  const { room, roomW, roomL, furnW, furnL, layoutId, style, floor, hasPets, hasKids, heatedFloor, wantsWashable } = params;

  let targetW = 160;
  let targetL = 230;
  let shape: "rectangular" | "redonda" = "rectangular";
  let ruleLabel = "Proporción estándar equilibrada";
  let ruleExplanation = "Deja al menos 15–30 cm de suelo perimetral visible para dar respiro visual.";

  if (room === "salon") {
    if (layoutId === "front-legs") {
      targetW = furnW + 40;
      targetL = Math.min(roomL - 60, furnL + 115);
      ruleLabel = "Patas delanteras sobre la alfombra (+20 cm por lado)";
      ruleExplanation = "Añadimos 20 cm extra a cada extremo del sofá para enmarcar la mesa de centro y unificar la zona de estar.";
    } else if (layoutId === "all-on") {
      targetW = furnW + 60;
      targetL = Math.min(roomL - 50, furnL + 160);
      ruleLabel = "Todos los muebles integrados";
      ruleExplanation = "Ideal para salas grandes o conceptos abiertos: todas las patas descansan sobre la alfombra creando una isla visual.";
    } else {
      targetW = Math.max(120, furnW - 40);
      targetL = 170;
      ruleLabel = "Solo mesa de centro (formato compacto)";
      ruleExplanation = "En salones pequeños deja ver más suelo alrededor para ganar sensación de amplitud.";
    }
  } else if (room === "dormitorio") {
    if (layoutId === "two-thirds") {
      targetW = furnW + 100;
      targetL = Math.round(furnL * 0.72) + 55;
      ruleLabel = "Regla de los 2/3 bajo la cama";
      ruleExplanation = "Sobresale unos 50 cm a cada lado y al pie de la cama sin tapar las mesitas de noche.";
    } else if (layoutId === "full-bed") {
      targetW = furnW + 130;
      targetL = furnL + 60;
      ruleLabel = "Cobertura total estilo hotel";
      ruleExplanation = "Abarca la cama completa y las mesitas, aportando máximo aislamiento acústico y térmico.";
    } else {
      targetW = 80;
      targetL = Math.max(150, Math.round(furnL * 0.8));
      ruleLabel = "Camino lateral / pie de cama";
      ruleExplanation = "Una pieza lateral de 80×150 cm (o dos gemelas) deja despejados canapés y cajones inferiores.";
    }
  } else if (room === "comedor") {
    if (layoutId === "round-table") {
      shape = "redonda";
      targetW = furnW + 120;
      targetL = furnW + 120;
      ruleLabel = "Mesa redonda + 60 cm por lado";
      ruleExplanation = "El diámetro incluye margen para retirar las sillas sin que las patas caigan del borde.";
    } else {
      targetW = furnW + 130;
      targetL = furnL + 130;
      ruleLabel = "Regla comedor +65 cm por cada lado";
      ruleExplanation = "Al sumar 65 cm a cada costado garantizas que las sillas permanezcan siempre encima al sentarse.";
    }
  } else if (room === "oficina") {
    if (layoutId === "chair-roll") {
      targetW = Math.max(140, furnW + 20);
      targetL = furnL + 115;
      ruleLabel = "Escritorio + radio de silla (+115 cm)";
      ruleExplanation = "Evita que las ruedas salgan del borde de la alfombra y rayen el parquet o frenen el deslizamiento.";
    } else {
      targetW = 120;
      targetL = 140;
      ruleLabel = "Zona compacta bajo silla";
      ruleExplanation = "Tapete técnico fino o policarbonato para proteger exactamente el área de rodadura.";
    }
  } else if (room === "exterior") {
    if (layoutId === "outdoor-dining") {
      targetW = furnW + 120;
      targetL = furnL + 120;
      ruleLabel = "Comedor exterior +60 cm";
      ruleExplanation = "Polipropileno trenzado anti-UV que seca rápido tras lluvia o riego.";
    } else {
      targetW = furnW + 40;
      targetL = furnL + 110;
      ruleLabel = "Zona lounge terraza";
      ruleExplanation = "Enmarca sofás modulares o tumbonas dejando borde de ventilación hacia los desagües.";
    }
  } else {
    targetW = Math.max(60, Math.min(100, roomW - 24));
    targetL = Math.max(150, roomL - 40);
    ruleLabel = "Pasillera dejando 10–15 cm por lado";
    ruleExplanation = "Las dos pisadas caen cómodamente sobre la alfombra mientras el suelo enmarca los zócalos.";
  }

  let rugW = targetW;
  let rugL = targetL;
  let primarySizeCm = "";
  let primarySizeFt = "";
  let smallerSizeCm = "";
  let largerSizeCm = "";

  if (shape === "redonda") {
    const sorted = [...STANDARD_ROUND_SIZES].sort(
      (a, b) => Math.abs(a[0] - targetW) - Math.abs(b[0] - targetW)
    );
    const best = sorted[0];
    const idx = STANDARD_ROUND_SIZES.findIndex((s) => s[0] === best[0]);
    rugW = best[0];
    rugL = best[0];
    primarySizeCm = `Ø ${best[0]} cm`;
    primarySizeFt = best[1];
    smallerSizeCm = idx > 0 ? `Ø ${STANDARD_ROUND_SIZES[idx - 1][0]} cm` : `Ø ${best[0]} cm`;
    largerSizeCm =
      idx < STANDARD_ROUND_SIZES.length - 1
        ? `Ø ${STANDARD_ROUND_SIZES[idx + 1][0]} cm`
        : `Ø ${best[0]} cm`;
  } else {
    // Allow rotating room comparison
    const bestList = STANDARD_RECT_SIZES.filter(
      (s) => !(room === "pasillo" && s[0] > 100) && !(room !== "pasillo" && s[0] === 80 && layoutId !== "runners")
    );
    const pool = bestList.length > 0 ? bestList : STANDARD_RECT_SIZES;
    const sorted = [...pool].sort((a, b) => {
      const distA = Math.abs(a[0] - targetW) + Math.abs(a[1] - targetL);
      const distB = Math.abs(b[0] - targetW) + Math.abs(b[1] - targetL);
      return distA - distB;
    });
    const best = sorted[0];
    const idx = pool.findIndex((s) => s[0] === best[0] && s[1] === best[1]);
    rugW = best[0];
    rugL = best[1];
    primarySizeCm = `${best[0]} × ${best[1]} cm`;
    primarySizeFt = best[2] || cmToFtPair(best[0], best[1]);
    smallerSizeCm = idx > 0 ? `${pool[idx - 1][0]} × ${pool[idx - 1][1]} cm` : primarySizeCm;
    largerSizeCm =
      idx < pool.length - 1 ? `${pool[idx + 1][0]} × ${pool[idx + 1][1]} cm` : primarySizeCm;
  }

  const wallMarginW = Math.round((roomW - rugW) / 2);
  const wallMarginL = Math.round((roomL - rugL) / 2);
  const warning =
    wallMarginW < 15 || wallMarginL < 15
      ? `Atención: el margen libre hacia alguna pared (${Math.min(wallMarginW, wallMarginL)} cm) es inferior a 15 cm. Valora la opción inferior (${smallerSizeCm}) para evitar efecto moqueta.`
      : null;

  // Material & pile advice based on constraints
  let material = "Lana virgen o mezcla lana/algodón";
  let pileHeight = "8 – 12 mm (pelo medio confortable)";
  let backingAdvice = "Fieltro antideslizante Gorilla Grip o Floordirekt de 3–5 mm";
  let relatedClusterSlug = "alfombras-salon-modernas";
  let relatedClusterLabel = "Salón y Fibras Naturales";

  if (room === "exterior") {
    material = "Polipropileno 100% trenzado plano con tratamiento UV";
    pileHeight = "4 – 6 mm (drenaje rápido)";
    backingAdvice = "Sin base de fieltro (rejilla transpirable exterior para evitar moho)";
    relatedClusterSlug = "alfombras-exterior-oficina";
    relatedClusterLabel = "Exterior y Oficina";
  } else if (room === "oficina") {
    material = "Tejido plano jacquard o vinilo/policarbonato";
    pileHeight = "3 – 5 mm (ruedas sin resistencia)";
    backingAdvice = "Reverso TPU microventosa o policarbonato rígido para parquet";
    relatedClusterSlug = "alfombras-exterior-oficina";
    relatedClusterLabel = "Exterior y Oficina";
  } else if (wantsWashable || hasPets || hasKids) {
    material = hasKids
      ? "Algodón lavable certificado OEKO-TEX o XPE sin BPA"
      : "Poliéster/chenilla tejido plano lavable en lavadora";
    pileHeight = "5 – 8 mm (anti-uñas y fácil aspirado)";
    backingAdvice = "Base TPR lavable o sistema 2 piezas con velcro tipo Ruggable";
    relatedClusterSlug = hasKids ? "alfombras-infantiles-juego" : "alfombras-lavables";
    relatedClusterLabel = hasKids ? "Infantiles y Bebés" : "Alfombras Lavables";
  } else if (room === "dormitorio") {
    material = "Microfibra shaggy densa o lana de pelo mullido";
    pileHeight = "18 – 35 mm (máxima calidez al despertar)";
    backingAdvice = "Malla antideslizante transpirable de caucho natural";
    relatedClusterSlug = "alfombras-dormitorio-pelo-largo";
    relatedClusterLabel = "Dormitorio y Pelo Largo";
  } else if (room === "comedor" || style === "mediterraneo") {
    material = "Yute trenzado, sisal o polipropileno flatweave";
    pileHeight = "5 – 7 mm (fácil limpieza bajo sillas)";
    backingAdvice = "Base de caucho antideslizante fina de 2 mm";
  } else if (style === "clasico") {
    material = "Poliéster efecto vintage o lana anudada oriental";
    pileHeight = "6 – 9 mm";
    backingAdvice = "Fieltro antideslizante con caucho natural";
    relatedClusterSlug = "alfombras-persas-vintage";
    relatedClusterLabel = "Persas y Vintage";
  }

  const togNote = heatedFloor
    ? "Suelo radiante activo: elige tejidos finos (≤ 10 mm) y reverso sin espuma gruesa para mantener resistencia térmica TOG ≤ 0.15 m²K/W."
    : "Sin restricción térmica de suelo radiante: puedes priorizar gramajes altos y base acolchada de fieltro.";

  const products =
    room === "exterior"
      ? [
          {
            name: "Safavieh Courtyard Collection",
            reason: "Polipropileno resistente al sol UV, manguera y lluvia intensa.",
            priceRange: "65 – 160 €/$",
            queryES: `Safavieh Courtyard alfombra exterior ${rugW}x${rugL}`,
            queryUS: `Safavieh Courtyard outdoor rug`,
          },
          {
            name: "Outsunny Alfombra Exterior Reversible",
            reason: "Ligera, plegable y fácil de limpiar para terrazas y porches.",
            priceRange: "28 – 59 €/$",
            queryES: "Outsunny alfombra exterior terraza reversible impermeable",
            queryUS: "Fab Hab reversible outdoor patio rug",
          },
          {
            name: "Gorilla Grip Cinta Exterior / Esquineros",
            reason: "Fija esquinas frente a rachas de viento sin manchar baldosa.",
            priceRange: "16 – 28 €/$",
            queryES: "Gorilla Grip fijadores esquinas alfombra antideslizante",
            queryUS: "Gorilla Grip rug grippers outdoor",
          },
        ]
      : room === "oficina"
      ? [
          {
            name: "Floortex Ultimat Policarbonato",
            reason: "Protege parquet y tarima frente a ruedas de escritorio sin agrietarse.",
            priceRange: "49 – 95 €/$",
            queryES: "Floortex Ultimat protector suelo silla oficina parquet",
            queryUS: "Floortex Ultimat polycarbonate chair mat",
          },
          {
            name: "Anidaro Protector Tejido Jacquard",
            reason: "Estética de alfombra plana con rodamiento silencioso.",
            priceRange: "35 – 69 €/$",
            queryES: "alfombra protectora silla oficina suelo madera",
            queryUS: "Anidaro woven office chair mat hardwood floor",
          },
          {
            name: "XFasten Cinta Doble Cara Sin Residuos",
            reason: "Inmoviliza bordes sobre tarima laminada.",
            priceRange: "15 – 24 €/$",
            queryES: "XFasten cinta doble cara alfombra parquet",
            queryUS: "XFasten double sided carpet tape hardwood",
          },
        ]
      : wantsWashable || hasPets || hasKids
      ? [
          {
            name: "Lorena Canals Alfombra Lavable",
            reason: "Algodón certificado apto para lavadora doméstica y niños.",
            priceRange: "99 – 249 €/$",
            queryES: "Lorena Canals alfombra lavable salon infantil",
            queryUS: "Lorena Canals washable cotton area rug",
          },
          {
            name: "Lahome Lavable Vintage Antideslizante",
            reason: "Excelente calidad-precio, pelo bajo anti-pelos y plegable.",
            priceRange: "45 – 129 €/$",
            queryES: `alfombra lavable antideslizante vintage ${rugW}x${rugL}`,
            queryUS: "Lahome washable area rug non slip",
          },
          {
            name: "BISSELL SpotClean ProHeat / HydroSteam",
            reason: "Imprescindible para eliminar accidentes de mascotas al instante.",
            priceRange: "149 – 249 €/$",
            queryES: "Bissell SpotClean limpiador alfombras tapicerias",
            queryUS: "Bissell SpotClean carpet spot cleaner",
          },
        ]
      : [
          {
            name: style === "boho" || room === "comedor" ? "nuLOOM Rigo Yute Trenzado" : "Paco Home Alfombra Salón OEKO-TEX",
            reason:
              style === "boho" || room === "comedor"
                ? "Fibra natural tejida a mano de altísima durabilidad."
                : "Relación calidad-precio líder en Amazon España con medidas exactas.",
            priceRange: "55 – 155 €/$",
            queryES:
              style === "boho" || room === "comedor"
                ? "nuLOOM Rigo alfombra yute trenzado"
                : `Paco Home alfombra salon ${rugW}x${rugL}`,
            queryUS:
              style === "boho" || room === "comedor"
                ? "nuLOOM Rigo hand woven jute area rug"
                : "Safavieh Madison area rug",
          },
          {
            name: room === "dormitorio" ? "Safavieh Hudson Shag" : "Benuta Pure / Greta Sisal",
            reason:
              room === "dormitorio"
                ? "Tacto mullido denso ideal para pisar descalzo."
                : "Acabado europeo premium con fibras naturales certificadas.",
            priceRange: "79 – 220 €/$",
            queryES: room === "dormitorio" ? "Safavieh Hudson Shag alfombra pelo largo" : "Benuta alfombra sisal yute lana",
            queryUS: room === "dormitorio" ? "Safavieh Hudson Shag rug" : "Loloi II Layla area rug",
          },
          {
            name: "Gorilla Grip Base Fieltro + Caucho",
            reason: "Aumenta el confort bajo el pie y evita desplazamientos.",
            priceRange: "29 – 69 €/$",
            queryES: "base antideslizante bajo alfombra fieltro caucho",
            queryUS: "Gorilla Grip felt rubber rug pad",
          },
        ];

  return {
    primarySizeCm,
    primarySizeFt,
    smallerSizeCm,
    largerSizeCm,
    rugW,
    rugL,
    shape,
    wallMarginW,
    wallMarginL,
    warning,
    ruleLabel,
    ruleExplanation,
    material,
    pileHeight,
    backingAdvice,
    colorPalette: getColorAdvice(style, floor),
    togNote,
    products,
    relatedClusterSlug,
    relatedClusterLabel,
  };
}
