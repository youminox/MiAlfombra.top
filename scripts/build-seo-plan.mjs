#!/usr/bin/env node
/**
 * Builds the canonical 360-article SEO plan (data/seo-plan.json) for MiAlfombra.top:
 * - 180 transactional: 16 top-ranking, 80 single-product, 44 product-type, 16 brand, 24 vs-comparison
 * - 180 informational: 0 images, trending Spanish topics (measurements, colors, stains, TOG, kids, pets)
 * - 20 requiresImage=true (ALL transactional, ALL Day-1 indexed)
 * - 72 Day-1 indexed (20%, 9 per cluster: 5 TX + 4 INFO)
 * - 288 Vault (80%, Round-Robin 2026-12-31..2027-04-29, pattern [3,2,2,3,2] = 72/month)
 */
import fs from "node:fs";
import path from "node:path";

const LAUNCH_DATE = "2026-12-30";

// Helper tuple factories
// [cluster, subtype, slug, primaryKeyword, title, brandsModels, requiresImg, visualBrief]
const txRaw = [
  // ================= CLUSTER 1: alfombras-lavables (23 TX, 3 imgs) =================
  ["alfombras-lavables","top-ranking","mejores-alfombras-lavables-lavadora-calidad-precio","mejores alfombras lavables en lavadora","Mejores alfombras lavables en lavadora: comparativa y guía",["Lorena Canals Bereber","Lahome Vintage","Ruggable Kamran","Benuta Nest Nina","Paco Home Lavable"],true,"Alfombra lavable de algodón crema con flecos doblada parcialmente junto a una lavadora de carga frontal moderna en un lavadero luminoso con parquet claro"],
  ["alfombras-lavables","top-ranking","mejores-alfombras-lavables-mascotas-perros-gatos","mejores alfombras lavables para mascotas","Mejores alfombras lavables para mascotas: perros y gatos",["Ruggable","Lahome Checkered","nuLOOM Romina","Paco Home Pelo Bajo","Lorena Canals"],true,"Perro pequeño descansando sobre una alfombra plana antimanchas en salón soleado con sofá gris y mesa de roble, sin pelos sueltos visibles"],
  ["alfombras-lavables","single-product","lorena-canals-bereber-criss-cross-analisis-opiniones","Lorena Canals Bereber Criss Cross","Lorena Canals Bereber Criss Cross: análisis y opiniones",["Lorena Canals Bereber Criss Cross","Lorena Canals Azteca","Ruggable Kamran","Benuta Nest"],true,"Alfombra de algodón estilo bereber crema con rombos oscuros finos y flecos trenzados en salón nórdico de madera clara con luz matinal suave"],
  ["alfombras-lavables","single-product","lorena-canals-azteca-natural-analisis","Lorena Canals Azteca Natural","Lorena Canals Azteca Natural: reseña y lavado en casa",["Lorena Canals Azteca Natural","Lorena Canals Bereber","Paco Home Lavable"],false,null],
  ["alfombras-lavables","single-product","lorena-canals-woolable-steppe-analisis","Lorena Canals Woolable Steppe","Lorena Canals Woolable Steppe: lana lavable a examen",["Lorena Canals Woolable Steppe","Benuta Pure Rocco","Lorena Canals Bereber"],false,null],
  ["alfombras-lavables","single-product","lorena-canals-kitchen-tiles-analisis","Lorena Canals Kitchen Tiles","Lorena Canals Kitchen Tiles: análisis para cocina y paso",["Lorena Canals Kitchen Tiles","Vilber Vinílica","Lahome Runner"],false,null],
  ["alfombras-lavables","single-product","ruggable-kamran-hazel-analisis-opiniones","Ruggable Kamran","Ruggable Kamran: análisis del sistema lavable 2 piezas",["Ruggable Kamran","Loloi II Layla","Lahome Medallion"],false,null],
  ["alfombras-lavables","single-product","ruggable-marbella-moroccan-analisis","Ruggable Marbella","Ruggable Marbella: prueba, base velcro y opiniones",["Ruggable Marbella","nuLOOM Romina","Lorena Canals Bereber"],false,null],
  ["alfombras-lavables","single-product","ruggable-strawberry-thief-morris-analisis","Ruggable Morris Strawberry Thief","Ruggable x Morris Strawberry Thief: análisis y cuidado",["Ruggable Morris & Co. Strawberry Thief","Rifle Paper Co. x Loloi Eden","Loloi Jules"],false,null],
  ["alfombras-lavables","single-product","lahome-vintage-boho-medallion-analisis","Lahome Vintage Boho Medallion","Lahome Vintage Boho Medallion: análisis calidad-precio",["Lahome Vintage Boho Medallion","Ruggable Kamran","Paco Home Lavable"],false,null],
  ["alfombras-lavables","single-product","lahome-checkered-plush-plegable-analisis","Lahome Checkered Plush","Lahome Checkered Plush: alfombra lavable plegable TPR",["Lahome Checkered Plush","nuLOOM Melodie","Benuta Nest Melvin"],false,null],
  ["alfombras-lavables","product-type","alfombras-lavables-pasillo-runner-recibidor","alfombras pasilleras lavables","Mejores alfombras de pasillo lavables para recibidor",["Lahome Runner Lavable","Lorena Canals Runner","Paco Home Pasillera Lavable","nuLOOM Runner"],false,null],
  ["alfombras-lavables","single-product","benuta-nest-nina-crema-analisis","Benuta Nest Nina","Benuta Nest Nina crema: prueba en salón y opiniones",["Benuta Nest Nina","Benuta Nest Melvin","Paco Home Lavable"],false,null],
  ["alfombras-lavables","single-product","nuloom-romina-washable-analisis","nuLOOM Romina Washable","nuLOOM Romina Washable: análisis en salón de tráfico alto",["nuLOOM Romina","nuLOOM Melodie","Lahome Medallion"],false,null],
  ["alfombras-lavables","brand","mejores-alfombras-lorena-canals-comparativa","alfombras Lorena Canals","Mejores alfombras Lorena Canals: modelos y cuál elegir",["Lorena Canals Bereber","Lorena Canals Azteca","Lorena Canals Woolable","Lorena Canals ABC"],false,null],
  ["alfombras-lavables","brand","mejores-alfombras-ruggable-catalogo-amazon","alfombras Ruggable","Mejores alfombras Ruggable: colecciones lavables y base",["Ruggable Kamran","Ruggable Marbella","Ruggable Verena","Ruggable Morris & Co."],false,null],
  ["alfombras-lavables","product-type","alfombras-lavables-menos-60-euros-dolares","alfombras lavables baratas","Mejores alfombras lavables por menos de 60 €/$ en Amazon",["Lahome Boho","Paco Home Lavable","Jinchan Washable","Tapiso Lavable"],false,null],
  ["alfombras-lavables","product-type","alfombras-lavables-grandes-200x300-salon","alfombras lavables grandes 200x300","Alfombras lavables grandes 200×300 (6'7\"×10') para salón",["Ruggable 8x10","Lahome 200x300","Benuta Nest Nina 200x300","nuLOOM 8x10"],false,null],
  ["alfombras-lavables","product-type","alfombras-lavables-cocina-antideslizantes","alfombras de cocina lavables","Mejores alfombras de cocina lavables y antideslizantes",["Lorena Canals Kitchen","Lahome Runner Cocina","Gorilla Grip Kitchen Mat","Paco Home"],false,null],
  ["alfombras-lavables","product-type","alfombras-lavables-antimanchas-ninos-comedor","alfombras lavables antimanchas comedor","Alfombras lavables antimanchas para comedores con niños",["Ruggable Tufted","Lahome Performance","nuLOOM Melodie","Benuta Nest"],false,null],
  ["alfombras-lavables","vs-comparison","ruggable-vs-lorena-canals-comparativa","Ruggable vs Lorena Canals","Ruggable vs Lorena Canals: comparativa real y cuál elegir",["Ruggable Kamran","Lorena Canals Bereber"],false,null],
  ["alfombras-lavables","vs-comparison","lahome-vs-ruggable-alfombras-lavables","Lahome vs Ruggable","Lahome vs Ruggable: ¿vale la pena pagar la diferencia?",["Lahome Vintage Medallion","Ruggable Kamran"],false,null],
  ["alfombras-lavables","vs-comparison","benuta-nest-vs-lorena-canals-lavables","Benuta Nest vs Lorena Canals","Benuta Nest vs Lorena Canals: algodón frente a sintética",["Benuta Nest Nina","Lorena Canals Azteca"],false,null],

  // ================= CLUSTER 2: alfombras-salon-modernas (23 TX, 3 imgs) =================
  ["alfombras-salon-modernas","top-ranking","mejores-alfombras-salon-modernas-calidad-precio","mejores alfombras para salón modernas","Mejores alfombras de salón modernas calidad-precio",["Paco Home Escandinava 3D","Tapiso Maya","Benuta Sia Taupe","Safavieh Tulum","JONATHAN Y Skagen"],true,"Salón moderno luminoso con sofá crema en L descansando sus patas delanteras sobre una alfombra geométrica en relieve beige y gris carbón"],
  ["alfombras-salon-modernas","top-ranking","mejores-alfombras-yute-fibras-naturales-salon","mejores alfombras de yute y sisal","Mejores alfombras de yute y fibras naturales para salón",["nuLOOM Rigo","Benuta Greta Sisal","JONATHAN Y Pata Jute","Safavieh Natural Fiber NF447A"],true,"Espacio de comedor y estar mediterráneo con alfombra gruesa de yute dorado trenzado bajo mesa de roble macizo y sillas de ratán"],
  ["alfombras-salon-modernas","single-product","nuloom-rigo-alfombra-yute-trenzado-analisis","nuLOOM Rigo yute","nuLOOM Rigo: análisis de la alfombra de yute trenzado",["nuLOOM Rigo Hand Woven Jute","JONATHAN Y Pata Jute","Safavieh NF447A"],true,"Plano detalle en ángulo bajo de una alfombra de yute trenzado grueso dorado con textura artesanal junto a sillón de lino blanco"],
  ["alfombras-salon-modernas","single-product","paco-home-escandinava-relieve-3d-analisis","Paco Home escandinava 3D","Paco Home Escandinava Relieve 3D: análisis y opiniones",["Paco Home Escandinava 3D","Tapiso Maya","Benuta Sia Taupe"],false,null],
  ["alfombras-salon-modernas","single-product","paco-home-boucle-efecto-sisal-analisis","Paco Home bouclé sisal","Paco Home Bouclé Efecto Sisal: prueba en salón y comedor",["Paco Home Bouclé Sisal","Benuta Greta","nuLOOM Rigo"],false,null],
  ["alfombras-salon-modernas","single-product","paco-home-abstracta-marmol-oro-analisis","Paco Home abstracta mármol","Paco Home Abstracta Mármol: análisis, densidad y limpieza",["Paco Home Abstracta Mármol","Tapiso Lukso","Safavieh Monaco"],false,null],
  ["alfombras-salon-modernas","single-product","benuta-greta-sisal-beige-analisis","Benuta Greta sisal","Benuta Greta 100% sisal beige: análisis y resistencia",["Benuta Greta Sisal","nuLOOM Rigo","Paco Home Bouclé"],false,null],
  ["alfombras-salon-modernas","single-product","benuta-sia-taupe-analisis-opiniones","Benuta Sia Taupe","Benuta Sia Taupe: análisis, tacto y relación calidad-precio",["Benuta Sia Taupe","Paco Home Escandinava","Tapiso Lukso"],false,null],
  ["alfombras-salon-modernas","single-product","tapiso-maya-geometrica-3d-analisis","Tapiso Maya","Tapiso Maya geométrica 3D: análisis OEKO-TEX y opiniones",["Tapiso Maya","Paco Home Escandinava 3D","JONATHAN Y Skagen"],false,null],
  ["alfombras-salon-modernas","single-product","tapiso-lukso-moderna-salon-analisis","Tapiso Lukso","Tapiso Lukso moderna: análisis en salón de alto tránsito",["Tapiso Lukso","Tapiso Maya","Benuta Sia Taupe"],false,null],
  ["alfombras-salon-modernas","single-product","safavieh-natural-fiber-nf447a-analisis","Safavieh Natural Fiber NF447A","Safavieh Natural Fiber NF447A: análisis sisal y borde",["Safavieh NF447A","Benuta Greta","nuLOOM Rigo"],false,null],
  ["alfombras-salon-modernas","single-product","safavieh-tulum-bora-geometrica-analisis","Safavieh Tulum","Safavieh Tulum Bora: análisis boho geométrico para sala",["Safavieh Tulum","nuLOOM Blythe","JONATHAN Y Ziri"],false,null],
  ["alfombras-salon-modernas","single-product","jonathan-y-skagen-geometric-analisis","JONATHAN Y Skagen","JONATHAN Y Skagen geométrica: análisis minimalista nórdico",["JONATHAN Y Skagen","Tapiso Maya","Paco Home Escandinava"],false,null],
  ["alfombras-salon-modernas","single-product","jonathan-y-pata-chunky-jute-analisis","JONATHAN Y Pata Chunky Jute","JONATHAN Y Pata Chunky Jute: reseña frente a Rigo",["JONATHAN Y Pata Jute","nuLOOM Rigo","Safavieh NF447A"],false,null],
  ["alfombras-salon-modernas","single-product","nuloom-blythe-moroccan-trellis-analisis","nuLOOM Blythe Moroccan","nuLOOM Blythe Moroccan: análisis de celosía marroquí",["nuLOOM Blythe","Safavieh Tulum","Paco Home Bereber"],false,null],
  ["alfombras-salon-modernas","brand","mejores-alfombras-paco-home-catalogo","alfombras Paco Home","Mejores alfombras Paco Home: líneas salón, lavables y 3D",["Paco Home Escandinava","Paco Home Bouclé","Paco Home Shaggy","Paco Home Kids"],false,null],
  ["alfombras-salon-modernas","brand","mejores-alfombras-benuta-espana-comparativa","alfombras Benuta","Mejores alfombras Benuta: colecciones Pure, Nest y Greta",["Benuta Greta","Benuta Pure Rocco","Benuta Nest Nina","Benuta Sia"],false,null],
  ["alfombras-salon-modernas","product-type","alfombras-redondas-grandes-comedor-salon","alfombras redondas grandes comedor","Mejores alfombras redondas grandes para comedor y salón",["nuLOOM Rigo Round","Benuta Yute Redonda","Paco Home Redonda","Safavieh Round"],false,null],
  ["alfombras-salon-modernas","product-type","alfombras-boucle-anti-aranazos-gatos","alfombras bouclé resistentes gatos","Mejores alfombras bouclé y planas antiarañazos de gato",["Paco Home Bouclé","Benuta Sisal","Safavieh Courtyard","Tapiso Flatweave"],false,null],
  ["alfombras-salon-modernas","product-type","alfombras-salon-suelo-radiante-tog","alfombras para suelo radiante","Mejores alfombras aptas para suelo radiante y aerotermia",["Benuta Greta","Paco Home Pelo Corto","nuLOOM Flatweave","Tapiso Maya"],false,null],
  ["alfombras-salon-modernas","product-type","alfombras-geometricas-nordicas-japandi","alfombras estilo japandi nórdico","Mejores alfombras estilo Japandi y nórdico cálido",["JONATHAN Y Skagen","Paco Home 3D","Benuta Sia","nuLOOM Rigo"],false,null],
  ["alfombras-salon-modernas","vs-comparison","nuloom-rigo-vs-benuta-greta-sisal","yute vs sisal nuLOOM Rigo vs Benuta Greta","nuLOOM Rigo (yute) vs Benuta Greta (sisal): comparativa",["nuLOOM Rigo","Benuta Greta Sisal"],false,null],
  ["alfombras-salon-modernas","vs-comparison","paco-home-vs-tapiso-alfombras-salon","Paco Home vs Tapiso","Paco Home vs Tapiso: ¿qué marca dura más en el salón?",["Paco Home Escandinava 3D","Tapiso Maya"],false,null],

  // ================= CLUSTER 3: alfombras-dormitorio-pelo-largo (22 TX, 2 imgs) =================
  ["alfombras-dormitorio-pelo-largo","top-ranking","mejores-alfombras-pelo-largo-shaggy-dormitorio","mejores alfombras pelo largo shaggy","Mejores alfombras de pelo largo shaggy para dormitorio",["Safavieh Hudson Shag","Paco Home Shaggy 50 mm","Benuta Bruno","Tapiso Cosy","Ophanie Fluffy"],true,"Dormitorio nórdico sereno con cama de lino beige flanqueada por una alfombra shaggy crema de pelo largo mullido bajo luz natural de mañana"],
  ["alfombras-dormitorio-pelo-largo","top-ranking","mejores-alfombras-lana-natural-salon-dormitorio","mejores alfombras de lana natural","Mejores alfombras de lana natural para dormitorio y salón",["Benuta Pure Rocco","Lorena Canals Woolable","Safavieh Heritage Wool","Nourison Wool"],true,"Detalle cercano de una alfombra de lana natural gruesa color arena con textura artesanal junto a mesita de nogal y suelo de madera"],
  ["alfombras-dormitorio-pelo-largo","single-product","safavieh-hudson-shag-sgh281-analisis","Safavieh Hudson Shag SGH281","Safavieh Hudson Shag SGH281: análisis pelo largo marroquí",["Safavieh Hudson Shag SGH281","Safavieh Milan Shag","Paco Home Shaggy 50 mm"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","safavieh-milan-shag-mls512-analisis","Safavieh Milan Shag MLS512","Safavieh Milan Shag MLS512: suavidad, altura y opiniones",["Safavieh Milan Shag MLS512","Safavieh Hudson Shag","Benuta Bruno"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","safavieh-california-shag-analisis","Safavieh California Shag","Safavieh California Shag: prueba de densidad de pelo 5 cm",["Safavieh California Shag","Safavieh Hudson Shag","Tapiso Cosy"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","paco-home-shaggy-50mm-analisis-opiniones","Paco Home Shaggy 50 mm","Paco Home Shaggy 50 mm: análisis mullido y limpieza",["Paco Home Shaggy 50 mm","Safavieh California Shag","Tapiso Cosy"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","paco-home-piel-conejo-faux-fur-analisis","Paco Home piel de conejo","Paco Home imitación piel de conejo: prueba y opiniones",["Paco Home Faux Fur","Ophanie Fluffy","Relaxdays Piel Oveja"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","benuta-pure-rocco-lana-analisis","Benuta Pure Rocco","Benuta Pure Rocco 100% lana: análisis en dormitorio",["Benuta Pure Rocco","Lorena Canals Woolable","Safavieh Heritage"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","benuta-bruno-shaggy-analisis","Benuta Bruno Shaggy","Benuta Bruno Shaggy: prueba de confort bajo los pies",["Benuta Bruno Shaggy","Benuta Nest Melvin","Safavieh Milan Shag"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","tapiso-cosy-shaggy-analisis","Tapiso Cosy Shaggy","Tapiso Cosy Shaggy: análisis calidad-precio y medidas",["Tapiso Cosy Shaggy","Paco Home Shaggy 50 mm","Tapiso Dream"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","ophanie-lochas-fluffy-velvet-analisis","Ophanie Fluffy Velvet","Ophanie / LOCHAS Fluffy Velvet con espuma viscoelástica",["Ophanie Fluffy","LOCHAS Velvet","Paco Home Faux Fur"],false,null],
  ["alfombras-dormitorio-pelo-largo","single-product","relaxdays-piel-oveja-sintetica-analisis","Relaxdays piel sintética oveja","Relaxdays piel sintética de oveja para pie de cama",["Relaxdays Piel Oveja","Paco Home Faux Fur","Ikea Tejn alt"],false,null],
  ["alfombras-dormitorio-pelo-largo","brand","mejores-alfombras-safavieh-guia-colecciones","alfombras Safavieh","Mejores alfombras Safavieh: Shag, Madison, Courtyard y más",["Safavieh Hudson Shag","Safavieh Madison","Safavieh Courtyard","Safavieh NF447A"],false,null],
  ["alfombras-dormitorio-pelo-largo","brand","mejores-alfombras-tapiso-salon-dormitorio","alfombras Tapiso","Mejores alfombras Tapiso: colecciones Maya, Lukso y Cosy",["Tapiso Cosy","Tapiso Maya","Tapiso Lukso","Tapiso Dream"],false,null],
  ["alfombras-dormitorio-pelo-largo","product-type","alfombras-pie-de-cama-estrechas-dormitorio","alfombras pie de cama dormitorio","Mejores alfombras pie de cama estrechas (60×110 y 80×150)",["Relaxdays Piel","Paco Home Shaggy 80x150","Benuta Lana Estrecha","Tapiso Cosy"],false,null],
  ["alfombras-dormitorio-pelo-largo","product-type","alfombras-mullidas-espuma-viscoelastica","alfombras acolchadas memory foam","Mejores alfombras mullidas con base memory foam",["Ophanie Fluffy","LOCHAS Memory Foam","Lahome Plush"],false,null],
  ["alfombras-dormitorio-pelo-largo","product-type","alfombras-redondas-pelo-largo-rincon-lectura","alfombras redondas pelo largo","Mejores alfombras redondas de pelo largo para rincón de lectura",["Paco Home Shaggy Redonda","Safavieh Ocean Shag Round","Ophanie Round"],false,null],
  ["alfombras-dormitorio-pelo-largo","product-type","alfombras-piel-sintetica-veganas-dormitorio","alfombras de piel sintética vegana","Mejores alfombras de piel sintética vegana suaves",["Paco Home Faux Fur","Relaxdays Piel","Safavieh Faux Sheepskin"],false,null],
  ["alfombras-dormitorio-pelo-largo","product-type","alfombras-hipoalergenicas-dormitorio-alergias","alfombras hipoalergénicas ácaros","Mejores alfombras hipoalergénicas antiácaros para dormitorio",["Paco Home OEKO-TEX","Lorena Canals Algodón","Tapiso Hipoalergénica"],false,null],
  ["alfombras-dormitorio-pelo-largo","vs-comparison","safavieh-hudson-shag-vs-milan-shag","Safavieh Hudson Shag vs Milan Shag","Safavieh Hudson Shag vs Milan Shag: ¿cuál es más mullida?",["Safavieh Hudson Shag","Safavieh Milan Shag"],false,null],
  ["alfombras-dormitorio-pelo-largo","vs-comparison","alfombra-lana-vs-shaggy-sintetica-dormitorio","lana natural vs shaggy sintética","Alfombra de lana vs shaggy sintética: durabilidad y calor",["Benuta Pure Rocco","Paco Home Shaggy 50 mm"],false,null],
  ["alfombras-dormitorio-pelo-largo","vs-comparison","benuta-pure-rocco-vs-lorena-canals-woolable","Benuta Pure Rocco vs Lorena Canals Woolable","Benuta Pure Rocco vs Lorena Canals Woolable: lana cara a cara",["Benuta Pure Rocco","Lorena Canals Woolable"],false,null],

  // ================= CLUSTER 4: alfombras-persas-vintage (22 TX, 2 imgs) =================
  ["alfombras-persas-vintage","top-ranking","mejores-alfombras-persas-orientales-amazon","mejores alfombras persas y orientales","Mejores alfombras persas y orientales en Amazon",["Loloi II Layla","Safavieh Madison","Louis de Poortere Fading","Nourison Passion","Nazar Rugs"],true,"Salón ecléctico clásico con butaca de cuero cognac y alfombra persa medallón en tonos burdeos apagado e índigo envejecido sobre tarima de nogal"],
  ["alfombras-persas-vintage","top-ranking","mejores-alfombras-vintage-desgastadas-salon","mejores alfombras vintage desgastadas","Mejores alfombras vintage efecto desgastado para salón",["Safavieh Adirondack","Loloi Amber Lewis Georgie","Louis de Poortere","Paco Home Vintage"],true,"Estancia luminosa con sofá blanco lino y alfombra vintage efecto desgastado en tonos terracota suave, azul mineral y crema envejecido"],
  ["alfombras-persas-vintage","single-product","loloi-ii-layla-olive-charcoal-analisis","Loloi II Layla","Loloi II Layla Olive/Charcoal: análisis de tejido impreso",["Loloi II Layla Olive/Charcoal","Loloi II Fabian","Rifle Paper Co. x Loloi"],false,null],
  ["alfombras-persas-vintage","single-product","rifle-paper-co-loloi-eden-mughal-analisis","Rifle Paper Co x Loloi Eden","Rifle Paper Co. x Loloi Eden Mughal CloudPile: análisis",["Rifle Paper Co. x Loloi Eden","Loloi Jules","Ruggable Morris"],false,null],
  ["alfombras-persas-vintage","single-product","amber-lewis-loloi-georgie-analisis","Amber Lewis x Loloi Georgie","Amber Lewis x Loloi Georgie: reseña estilo vintage",["Amber Lewis x Loloi Georgie","Loloi II Layla","Safavieh Adirondack"],false,null],
  ["alfombras-persas-vintage","single-product","chris-loves-julia-loloi-jules-analisis","Chris Loves Julia x Loloi Jules","Chris Loves Julia x Loloi Jules: prueba y opiniones",["Chris Loves Julia x Loloi Jules","Loloi II Layla","Nourison Passion"],false,null],
  ["alfombras-persas-vintage","single-product","safavieh-madison-mad468-analisis","Safavieh Madison MAD468","Safavieh Madison MAD468: análisis boho medallón",["Safavieh Madison MAD468","Safavieh Evoke","Safavieh Monaco"],false,null],
  ["alfombras-persas-vintage","single-product","safavieh-adirondack-adr108-analisis","Safavieh Adirondack ADR108","Safavieh Adirondack ADR108: durabilidad y limpieza",["Safavieh Adirondack ADR108","Safavieh Madison","Loloi II Layla"],false,null],
  ["alfombras-persas-vintage","single-product","safavieh-monaco-mnc243-analisis","Safavieh Monaco MNC243","Safavieh Monaco MNC243: colores vibrantes y calidad",["Safavieh Monaco MNC243","Safavieh Evoke","Safavieh Madison"],false,null],
  ["alfombras-persas-vintage","single-product","safavieh-evoke-evk220-analisis","Safavieh Evoke EVK220","Safavieh Evoke EVK220: efecto desgastado de pelo corto",["Safavieh Evoke EVK220","Safavieh Adirondack","Paco Home Vintage"],false,null],
  ["alfombras-persas-vintage","single-product","louis-de-poortere-fading-world-analisis","Louis de Poortere Fading World","Louis de Poortere Fading World: jacquard belga a examen",["Louis de Poortere Fading World","Louis de Poortere Mad Men","Nourison Passion"],false,null],
  ["alfombras-persas-vintage","single-product","nourison-passion-persian-psn01-analisis","Nourison Passion PSN01","Nourison Passion Persian PSN01: análisis y caída visual",["Nourison Passion PSN01","Safavieh Madison","Loloi II Layla"],false,null],
  ["alfombras-persas-vintage","brand","mejores-alfombras-loloi-rugs-amazon","alfombras Loloi","Mejores alfombras Loloi: Layla, Georgie, Jules y CloudPile",["Loloi II Layla","Amber Lewis Georgie","Chris Loves Julia Jules","Rifle Paper Co."],false,null],
  ["alfombras-persas-vintage","brand","mejores-alfombras-louis-de-poortere-belgas","alfombras Louis de Poortere","Mejores alfombras Louis de Poortere: Fading World y Mad Men",["Louis de Poortere Fading World","Louis de Poortere Mad Men"],false,null],
  ["alfombras-persas-vintage","product-type","alfombras-kilim-tejidas-planas-geometricas","alfombras kilim planas","Mejores alfombras kilim geométricas de tejido plano",["Safavieh Kilim","Benuta Kilim","Paco Home Kilim","nuLOOM Kilim"],false,null],
  ["alfombras-persas-vintage","product-type","alfombras-efecto-seda-viscosa-brillo","alfombras seda de bambú viscosa","Mejores alfombras con brillo efecto seda y viscosa",["Louis de Poortere","Nourison Silk","Nazar Rugs Viscosa","Safavieh"],false,null],
  ["alfombras-persas-vintage","product-type","alfombras-persas-rojas-burdeos-salon","alfombras persas rojas burdeos","Mejores alfombras persas rojas y burdeos para salón",["Safavieh Adirondack Red","Loloi Layla Burgundy","Nourison Passion"],false,null],
  ["alfombras-persas-vintage","product-type","alfombras-boho-terracota-mostaza-salon","alfombras boho terracota mostaza","Mejores alfombras boho terracota y mostaza calidad-precio",["Amber Lewis Georgie","Safavieh Monaco","Lahome Terracotta"],false,null],
  ["alfombras-persas-vintage","product-type","alfombras-medallon-azul-marino-salones","alfombras clásicas azul marino","Mejores alfombras de medallón azul marino y crema",["Loloi II Layla Navy","Safavieh Madison Navy","Ruggable Kamran Blue"],false,null],
  ["alfombras-persas-vintage","vs-comparison","loloi-ii-layla-vs-safavieh-madison","Loloi II Layla vs Safavieh Madison","Loloi II Layla vs Safavieh Madison: impresa vs tejida",["Loloi II Layla","Safavieh Madison"],false,null],
  ["alfombras-persas-vintage","vs-comparison","safavieh-adirondack-vs-evoke-vintage","Safavieh Adirondack vs Evoke","Safavieh Adirondack vs Evoke: diferencias de tacto y patrón",["Safavieh Adirondack","Safavieh Evoke"],false,null],
  ["alfombras-persas-vintage","vs-comparison","alfombra-persa-viscosa-vs-polipropileno","viscosa vs polipropileno alfombra persa","Alfombra persa de viscosa vs polipropileno: qué resiste más",["Louis de Poortere","Safavieh Evoke"],false,null],

  // ================= CLUSTER 5: alfombras-infantiles-juego (22 TX, 2 imgs) =================
  ["alfombras-infantiles-juego","top-ranking","mejores-alfombras-acolchadas-plegables-bebe-gateo","mejores alfombras bebé acolchadas XPE","Mejores alfombras acolchadas y plegables para gateo de bebé",["Parklon Pure Soft","Skip Hop Playspot","Homcom XPE 200x180","Lionelo","Bebeconfort"],true,"Cuarto de juegos luminoso con alfombra acolchada plegable reversible en tonos pastel crema y ocre sobre laminado claro junto a juguetes de madera"],
  ["alfombras-infantiles-juego","top-ranking","mejores-alfombras-infantiles-lavables-habitacion","mejores alfombras infantiles lavables","Mejores alfombras infantiles lavables para habitación",["Lorena Canals ABC","Lorena Canals Biscuit","Paco Home Kids Estrellas","Benuta Kids"],true,"Habitación infantil acogedora con alfombra redonda de algodón lavable tono arena y motivos geométricos suaves junto a estantería baja de madera"],
  ["alfombras-infantiles-juego","single-product","lorena-canals-abc-redonda-analisis","Lorena Canals ABC redonda","Lorena Canals Washable ABC redonda: análisis para bebé",["Lorena Canals ABC","Lorena Canals Biscuit","Paco Home Kids"],false,null],
  ["alfombras-infantiles-juego","single-product","lorena-canals-galleta-biscuit-analisis","Lorena Canals Biscuit","Lorena Canals Galleta Biscuit: reseña y opiniones reales",["Lorena Canals Biscuit","Lorena Canals Monstera","Benuta Kids"],false,null],
  ["alfombras-infantiles-juego","single-product","lorena-canals-pista-coches-analisis","Lorena Canals pista coches","Lorena Canals pista de coches lavable: prueba de juego",["Lorena Canals Road","Melissa & Doug Round the Town","Paco Home Carreteras"],false,null],
  ["alfombras-infantiles-juego","single-product","skip-hop-playspot-geo-eva-analisis","Skip Hop Playspot Geo","Skip Hop Playspot Geo: análisis de baldosas EVA sin formamida",["Skip Hop Playspot Geo","Parklon Pure Soft","Homcom EVA"],false,null],
  ["alfombras-infantiles-juego","single-product","skip-hop-vibrant-village-reversible-analisis","Skip Hop Vibrant Village","Skip Hop Vibrant Village reversible: PVC acolchado a examen",["Skip Hop Vibrant Village","Parklon Pure Soft","Lionelo XPE"],false,null],
  ["alfombras-infantiles-juego","single-product","parklon-pure-soft-mat-pvc-analisis","Parklon Pure Soft Mat","Parklon Pure Soft Mat coreana: análisis de grosor y seguridad",["Parklon Pure Soft","Skip Hop Vibrant Village","Homcom XPE"],false,null],
  ["alfombras-infantiles-juego","single-product","homcom-xpe-plegable-200x180-analisis","Homcom XPE plegable 200x180","Homcom alfombra bebé plegable XPE 200×180: opiniones",["Homcom XPE 200x180","Lionelo XPE","Bebeconfort XPE"],false,null],
  ["alfombras-infantiles-juego","single-product","melissa-doug-round-the-town-carreteras-analisis","Melissa & Doug Round the Town","Melissa & Doug Round the Town: alfombra carretera con coches",["Melissa & Doug Round the Town","Paco Home Carreteras","Lorena Canals Road"],false,null],
  ["alfombras-infantiles-juego","single-product","paco-home-kids-estrellas-3d-analisis","Paco Home Kids Estrellas 3D","Paco Home Kids Estrellas 3D: análisis OEKO-TEX económico",["Paco Home Kids Estrellas","Benuta Kids","Tapiso Kids"],false,null],
  ["alfombras-infantiles-juego","single-product","lionelo-alfombra-bebe-xpe-analisis","Lionelo alfombra bebé XPE","Lionelo alfombra educativa XPE: prueba de impermeabilidad",["Lionelo XPE","Homcom XPE 200x180","Parklon Pure Soft"],false,null],
  ["alfombras-infantiles-juego","brand","mejores-alfombras-skip-hop-bebe-comparativa","alfombras Skip Hop","Mejores alfombras Skip Hop: Playspot Geo, Doubleplay y Village",["Skip Hop Playspot Geo","Skip Hop Vibrant Village","Skip Hop Doubleplay"],false,null],
  ["alfombras-infantiles-juego","brand","mejores-alfombras-parklon-gateo","alfombras Parklon","Mejores alfombras Parklon coreanas: Pure Soft, PE y plegables",["Parklon Pure Soft","Parklon PE Roll","Parklon Fence Mat"],false,null],
  ["alfombras-infantiles-juego","product-type","alfombras-puzzle-eva-sin-toxicos-formamida","alfombras puzzle EVA sin formamida","Mejores alfombras puzzle EVA atóxicas sin formamida",["Skip Hop Playspot Geo","Hakuna Matte","Infantastic EVA"],false,null],
  ["alfombras-infantiles-juego","product-type","alfombras-carreteras-ciudad-ninos-juego","alfombras carreteras niños","Mejores alfombras de carreteras y ciudad para jugar",["Melissa & Doug","Paco Home Carreteras","Lorena Canals Road","IVY&CO"],false,null],
  ["alfombras-infantiles-juego","product-type","alfombras-bebe-impermeables-corralito-180x150","alfombras impermeables parque bebé","Mejores alfombras impermeables 180×150 para parque y corralito",["Homcom XPE","Parklon","Lionelo"],false,null],
  ["alfombras-infantiles-juego","product-type","alfombras-redondas-montessori-habitacion","alfombras redondas estilo Montessori","Mejores alfombras redondas Montessori de algodón lavable",["Lorena Canals ABC","Paco Home Redonda Kids","Benuta Kids"],false,null],
  ["alfombras-infantiles-juego","product-type","alfombras-antideslizantes-dormitorio-juvenil","alfombras dormitorio juvenil","Mejores alfombras antideslizantes para dormitorio juvenil",["Paco Home Checkered","nuLOOM Kids","Tapiso Maya"],false,null],
  ["alfombras-infantiles-juego","vs-comparison","alfombra-xpe-plegable-vs-puzzle-eva-bebe","XPE plegable vs puzzle EVA","Alfombra bebé XPE plegable vs puzzle EVA: cuál es más segura",["Homcom XPE","Skip Hop Playspot Geo"],false,null],
  ["alfombras-infantiles-juego","vs-comparison","parklon-pure-soft-vs-skip-hop-playspot","Parklon Pure Soft vs Skip Hop","Parklon Pure Soft vs Skip Hop: PVC coreano frente a EVA",["Parklon Pure Soft","Skip Hop Playspot Geo"],false,null],
  ["alfombras-infantiles-juego","vs-comparison","lorena-canals-kids-vs-paco-home-kids","Lorena Canals Kids vs Paco Home Kids","Lorena Canals Kids vs Paco Home Kids: lavado vs presupuesto",["Lorena Canals ABC","Paco Home Kids Estrellas"],false,null],

  // ================= CLUSTER 6: alfombras-exterior-oficina (23 TX, 2 imgs) =================
  ["alfombras-exterior-oficina","top-ranking","mejores-alfombras-exterior-impermeables-terraza-jardin","mejores alfombras exterior impermeables","Mejores alfombras de exterior impermeables para terraza y jardín",["Safavieh Courtyard","JONATHAN Y Teakwood","Outsunny Reversible","Fab Hab Recycled"],true,"Terraza de piedra cubierta con sofás de madera de teca y alfombra geométrica de exterior resistente al sol UV rodeada de macetas de terracota"],
  ["alfombras-exterior-oficina","top-ranking","mejores-alfombras-protectoras-silla-oficina-parquet","mejores protectores silla oficina parquet","Mejores alfombras protectoras para silla de oficina y parquet",["Floortex Ultimat","Anidaro Jacquard","Muarts Gaming","Krok Wood"],true,"Despacho minimalista en casa con escritorio de madera de abedul y silla ergonómica sobre tapete tejido plano protector de parquet de roble"],
  ["alfombras-exterior-oficina","single-product","safavieh-courtyard-cy6258-exterior-analisis","Safavieh Courtyard CY6258","Safavieh Courtyard CY6258: análisis impermeable y anti-UV",["Safavieh Courtyard CY6258","JONATHAN Y Teakwood","Outsunny"],false,null],
  ["alfombras-exterior-oficina","single-product","jonathan-y-teakwood-outdoor-analisis","JONATHAN Y Teakwood Outdoor","JONATHAN Y Teakwood Outdoor: prueba bajo lluvia y sol",["JONATHAN Y Teakwood","Safavieh Courtyard","JONATHAN Y Santa Monica"],false,null],
  ["alfombras-exterior-oficina","single-product","jonathan-y-santa-monica-outdoor-analisis","JONATHAN Y Santa Monica","JONATHAN Y Santa Monica: diseño bohemio para patio y sala",["JONATHAN Y Santa Monica","Safavieh Courtyard","Fab Hab"],false,null],
  ["alfombras-exterior-oficina","single-product","outsunny-alfombra-exterior-reversible-analisis","Outsunny alfombra exterior reversible","Outsunny alfombra exterior reversible: análisis y plegado",["Outsunny Reversible","Fab Hab Recycled","GENIMO Outdoor"],false,null],
  ["alfombras-exterior-oficina","single-product","fab-hab-recycled-plastic-outdoor-analisis","Fab Hab recycled outdoor","Fab Hab alfombra exterior de plástico reciclado: opiniones",["Fab Hab Recycled","Outsunny","Safavieh Courtyard"],false,null],
  ["alfombras-exterior-oficina","single-product","floortex-ultimat-policarbonato-oficina-analisis","Floortex Ultimat policarbonato","Floortex Ultimat policarbonato: prueba con ruedas en parquet",["Floortex Ultimat","Anidaro Jacquard","Floortex Cleartex"],false,null],
  ["alfombras-exterior-oficina","single-product","anidaro-muarts-protector-jacquard-oficina-analisis","Anidaro protector jacquard oficina","Anidaro / Muarts alfombra protectora silla oficina: análisis",["Anidaro Jacquard","Muarts Gaming","Floortex Ultimat"],false,null],
  ["alfombras-exterior-oficina","single-product","vilber-alfombra-vinilica-hidraulica-analisis","Vilber alfombra vinílica hidráulica","Vilber alfombra vinílica hidráulica: cocina y pasillo",["Vilber Vinílica","Floordirekt Vinilo","Paco Home Cocina"],false,null],
  ["alfombras-exterior-oficina","single-product","ottomanson-pasillera-runner-analisis","Ottomanson runner pasillera","Ottomanson alfombra de pasillo runner: análisis antideslizante",["Ottomanson Runner","Ottomanson Stair Treads","nuLOOM Runner"],false,null],
  ["alfombras-exterior-oficina","single-product","ottomanson-peldanos-escalera-antideslizantes-analisis","Ottomanson peldaños escalera","Ottomanson cubre-peldaños de escalera: agarre y durabilidad",["Ottomanson Stair Treads","Gorilla Grip Stair","Floordirekt"],false,null],
  ["alfombras-exterior-oficina","brand","mejores-alfombras-jonathan-y-exterior-interior","alfombras JONATHAN Y","Mejores alfombras JONATHAN Y: modelos interior, exterior y yute",["JONATHAN Y Teakwood","JONATHAN Y Skagen","JONATHAN Y Pata Jute","JONATHAN Y Santa Monica"],false,null],
  ["alfombras-exterior-oficina","brand","mejores-alfombras-vinilicas-vilber-catalogo","alfombras vinílicas Vilber","Mejores alfombras vinílicas Vilber: hidráulicas, lisas y cocina",["Vilber Hidráulica","Vilber Granito","Vilber Terra"],false,null],
  ["alfombras-exterior-oficina","product-type","alfombras-camping-autocaravana-plegables","alfombras camping autocaravana","Mejores alfombras plegables para camping, toldo y caravana",["Outsunny Reversible","GENIMO Camping","Fab Hab"],false,null],
  ["alfombras-exterior-oficina","product-type","alfombras-vinilicas-cocina-fregables","alfombras vinílicas cocina","Mejores alfombras vinílicas lavables e ignífugas para cocina",["Vilber","Floordirekt","Eysa Vinilo"],false,null],
  ["alfombras-exterior-oficina","product-type","alfombras-pasillo-largas-80x250-80x300","alfombras de pasillo largas","Mejores alfombras pasilleras largas (80×250 y 80×300 cm)",["Ottomanson Runner","Paco Home Pasillera","Benuta Runner"],false,null],
  ["alfombras-exterior-oficina","product-type","alfombras-gaming-silla-ruedas-rgb","alfombras silla gaming","Mejores alfombras para silla gaming y suelo laminado",["Muarts Gaming","Anidaro","Trust GXT 715","Floortex"],false,null],
  ["alfombras-exterior-oficina","product-type","felpudos-entrada-coco-exterior-goma","felpudos exterior entrada","Mejores felpudos de entrada de fibra de coco y caucho",["Gorilla Grip Doormat","Ottomanson Scraper","Relaxdays Coco"],false,null],
  ["alfombras-exterior-oficina","product-type","alfombras-escalera-antideslizantes-mascotas","alfombras para peldaños de escalera","Mejores protectores de peldaños de escalera antideslizantes",["Ottomanson Stair","Paco Home Escalera","Gorilla Grip"],false,null],
  ["alfombras-exterior-oficina","vs-comparison","protector-policarbonato-vs-alfombra-silla-oficina","policarbonato vs alfombra tela oficina","Policarbonato (Floortex) vs alfombra tejida (Anidaro) para oficina",["Floortex Ultimat","Anidaro Jacquard"],false,null],
  ["alfombras-exterior-oficina","vs-comparison","safavieh-courtyard-vs-outsunny-exterior","Safavieh Courtyard vs Outsunny","Safavieh Courtyard vs Outsunny reversible: terraza cara a cara",["Safavieh Courtyard","Outsunny Reversible"],false,null],
  ["alfombras-exterior-oficina","vs-comparison","alfombra-vinilica-vs-algodon-cocina","alfombra vinílica vs algodón cocina","Alfombra vinílica vs algodón lavable en la cocina: cuál gana",["Vilber Vinílica","Lorena Canals Kitchen"],false,null],

  // ================= CLUSTER 7: bases-antideslizantes-fijacion (22 TX, 2 imgs) =================
  ["bases-antideslizantes-fijacion","top-ranking","mejores-bases-mallas-antideslizantes-bajo-alfombra","mejores bases antideslizantes alfombra","Mejores bases y mallas antideslizantes bajo alfombra",["Gorilla Grip Felt + Rubber","Veken Extra Thick","RugPadUSA Basics","Floordirekt Vellón"],true,"Composición cenital limpia mostrando una esquina doblada de alfombra de lana sobre base gruesa de fieltro y caucho natural antideslizante en parquet de roble"],
  ["bases-antideslizantes-fijacion","top-ranking","mejores-cintas-tensores-esquinas-fijar-alfombras","mejores cintas y tensores alfombras","Mejores cintas doble cara y tensores de esquinas para alfombras",["Gorilla Grip Corner Grippers","XFasten Carpet Tape","NeverCurl","Veken Grippers"],true,"Esquina de alfombra plana perfectamente pegada al suelo de madera mediante tensores triangulares antiesquinas y cinta de fijación sin residuos"],
  ["bases-antideslizantes-fijacion","single-product","gorilla-grip-felt-rubber-rug-pad-analisis","Gorilla Grip Felt Rubber Rug Pad","Gorilla Grip Felt + Natural Rubber: análisis grosor 1/4\"",["Gorilla Grip Felt Rubber","RugPadUSA Basics","Veken Extra Thick"],false,null],
  ["bases-antideslizantes-fijacion","single-product","gorilla-grip-dual-sided-pvc-analisis","Gorilla Grip Dual-Sided PVC","Gorilla Grip Dual-Sided malla PVC: prueba en parquet y baldosa",["Gorilla Grip Dual-Sided","Veken Gripper","Floordirekt"],false,null],
  ["bases-antideslizantes-fijacion","single-product","gorilla-grip-corner-grippers-analisis","Gorilla Grip Corner Grippers","Gorilla Grip almohadillas de esquina reutilizables: análisis",["Gorilla Grip Corner Grippers","NeverCurl","Veken Grippers"],false,null],
  ["bases-antideslizantes-fijacion","single-product","rugpadusa-basics-felt-rubber-analisis","RugPadUSA Basics Felt Rubber","RugPadUSA Basics fieltro y caucho: densidad y protección",["RugPadUSA Basics","Gorilla Grip Felt Rubber","Veken Extra Thick"],false,null],
  ["bases-antideslizantes-fijacion","single-product","veken-extra-thick-rug-pad-analisis","Veken Extra Thick Rug Pad","Veken base gruesa antideslizante: acolchado y corte a medida",["Veken Extra Thick","Gorilla Grip Felt Rubber","RugPadUSA"],false,null],
  ["bases-antideslizantes-fijacion","single-product","floordirekt-base-vellon-suelo-radiante-analisis","Floordirekt base vellón alfombra","Floordirekt base de vellón para suelo radiante: opiniones",["Floordirekt Vellón","Gorilla Grip Dual-Sided","Paco Home Base"],false,null],
  ["bases-antideslizantes-fijacion","single-product","nevercurl-tensores-esquinas-analisis","NeverCurl tensores esquinas","NeverCurl V-Shape: análisis real para esquinas levantadas",["NeverCurl","Gorilla Grip Corner Grippers","XFasten"],false,null],
  ["bases-antideslizantes-fijacion","single-product","xfasten-double-sided-carpet-tape-analisis","XFasten cinta doble cara alfombra","XFasten Carpet Tape: prueba sin residuos en madera y tarima",["XFasten Carpet Tape","Gorilla Grip Tape","3M Cinta Doble Cara"],false,null],
  ["bases-antideslizantes-fijacion","brand","mejores-accesorios-gorilla-grip-alfombras","Gorilla Grip alfombras","Mejores bases, fijadores y alfombrillas Gorilla Grip",["Gorilla Grip Felt Rubber","Gorilla Grip Dual-Sided","Gorilla Grip Corner Grippers"],false,null],
  ["bases-antideslizantes-fijacion","brand","mejores-bases-floordirekt-alfombras","Floordirekt bajo alfombra","Mejores bases y protectores de suelo Floordirekt",["Floordirekt Vellón","Floordirekt PVC","Floordirekt Silla"],false,null],
  ["bases-antideslizantes-fijacion","product-type","bases-antideslizantes-parquet-madera-natural","base antideslizante parquet madera","Mejores bases antideslizantes seguras para parquet y tarima",["RugPadUSA Felt","Gorilla Grip Felt Rubber","Floordirekt Vellón"],false,null],
  ["bases-antideslizantes-fijacion","product-type","bases-bajo-alfombra-suelo-radiante-finas","base alfombra suelo radiante","Mejores bases finas bajo alfombra para suelo radiante",["Floordirekt Vellón","Gorilla Grip Felt","Veken Slim"],false,null],
  ["bases-antideslizantes-fijacion","product-type","mallas-antideslizantes-recortables-rollo","malla antideslizante recortable","Mejores mallas antideslizantes recortables en rollo",["Gorilla Grip Mesh","Veken Non-Slip","Relaxdays Rollo"],false,null],
  ["bases-antideslizantes-fijacion","product-type","fijadores-alfombra-sobre-moqueta","fijador alfombra sobre moqueta","Mejores cintas y bases para fijar alfombra sobre moqueta",["Gorilla Grip Dual","XFasten","Rug Stoppers Carpet-to-Carpet"],false,null],
  ["bases-antideslizantes-fijacion","product-type","bases-acolchadas-grosor-extra-acustica","base acolchada ruido alfombra","Mejores bases gruesas acústicas para reducir ruido de pisadas",["Gorilla Grip Felt 1/4","Veken Extra Thick","RugPadUSA Cloud"],false,null],
  ["bases-antideslizantes-fijacion","product-type","cantoneras-goma-proteger-bordes-alfombra","cinta reforzar bordes alfombra","Mejores cintas y ribetes para reforzar bordes deshilachados",["Instabind","XFasten Seam Tape","Cinta Termoadhesiva"],false,null],
  ["bases-antideslizantes-fijacion","vs-comparison","fieltro-caucho-vs-malla-pvc-bajo-alfombra","fieltro caucho vs malla PVC","Base de fieltro + caucho vs malla PVC: ¿cuál protege el parquet?",["Gorilla Grip Felt Rubber","Gorilla Grip Dual-Sided PVC"],false,null],
  ["bases-antideslizantes-fijacion","vs-comparison","gorilla-grip-vs-rugpadusa-comparativa","Gorilla Grip vs RugPadUSA","Gorilla Grip vs RugPadUSA: agarre, grosor y precio",["Gorilla Grip Felt Rubber","RugPadUSA Basics"],false,null],
  ["bases-antideslizantes-fijacion","vs-comparison","nevercurl-vs-cinta-doble-cara-esquinas","NeverCurl vs cinta doble cara","NeverCurl vs cinta doble cara XFasten para esquinas rebeldes",["NeverCurl","XFasten Carpet Tape"],false,null],
  ["bases-antideslizantes-fijacion","vs-comparison","veken-vs-gorilla-grip-rug-pad","Veken vs Gorilla Grip","Veken vs Gorilla Grip: ¿qué base antideslizante compensa más?",["Veken Extra Thick","Gorilla Grip Felt Rubber"],false,null],

  // ================= CLUSTER 8: limpieza-cuidado-alfombras (23 TX, 4 imgs) =================
  ["limpieza-cuidado-alfombras","top-ranking","mejores-aspiradoras-lava-alfombras-tapicerias","mejores lava-aspiradoras de alfombras","Mejores lava-aspiradoras de alfombras y tapicerías",["BISSELL SpotClean HydroSteam","Cecotec Conga 7000","Kärcher SE 4001","Rowenta Clean It","Shark StainStriker"],true,"Boquilla transparente de una lava-aspiradora extrayendo agua turbia de una alfombra beige clara en salón moderno con iluminación lateral natural"],
  ["limpieza-cuidado-alfombras","top-ranking","mejores-quitamanchas-limpiadores-enzimaticos-alfombras","mejores quitamanchas enzimáticos alfombras","Mejores quitamanchas y limpiadores enzimáticos para alfombras",["Rocco & Roxie","Dr. Beckmann Cepillo 2en1","Vanish Oxi Action","ChomChom Roller"],true,"Escena de cuidado textil ordenada en estudio luminoso con cepillo de cerdas suaves, pulverizador neutro, paño de microfibra blanco y muestra de alfombra crema"],
  ["limpieza-cuidado-alfombras","single-product","bissell-spotclean-hydrosteam-3700n-analisis-opiniones","Bissell SpotClean HydroSteam 3700N","BISSELL SpotClean HydroSteam 3700N: análisis con vapor real",["BISSELL SpotClean HydroSteam 3700N","Cecotec Conga 7000 Steam XXL","Shark StainStriker PX200"],true,"Limpiadora portátil con manguera aplicando vapor sobre mancha seca en alfombra de pelo corto gris claro junto a un sofá de lino en apartamento luminoso"],
  ["limpieza-cuidado-alfombras","single-product","cecotec-conga-7000-carpet-spot-clean-steam-xxl-analisis","Cecotec Conga 7000 Carpet Spot Clean Steam XXL","Cecotec Conga 7000 Steam XXL: prueba y opiniones",["Cecotec Conga 7000 Steam XXL","BISSELL SpotClean HydroSteam","Rowenta Clean It IN5020"],true,"Lava-aspiradora compacta en acción limpiando alfombra terracota y arena de salón con luz natural vespertina cálida y manguera transparente"],
  ["limpieza-cuidado-alfombras","single-product","bissell-spotclean-proheat-36988-analisis","Bissell SpotClean ProHeat 36988","BISSELL SpotClean ProHeat 36988: análisis calidad-precio",["BISSELL SpotClean ProHeat 36988","Cecotec Conga PopStar 3000","Hoover CleanSlate"],false,null],
  ["limpieza-cuidado-alfombras","single-product","bissell-spotclean-pet-pro-1558n-analisis","Bissell SpotClean Pet Pro 1558N","BISSELL SpotClean Pet Pro 1558N: potencia real para mascotas",["BISSELL SpotClean Pet Pro 1558N","BISSELL ProHeat 36988","Kärcher SE 4001"],false,null],
  ["limpieza-cuidado-alfombras","product-type","limpiadores-alfombras-vapor-portatiles-hogar","limpiadores de alfombras a vapor","Mejores limpiadores de alfombras a vapor portátiles",["BISSELL HydroSteam","Cecotec Conga 7000 Steam","Kärcher SC 3","Polti Vaporetto"],false,null],
  ["limpieza-cuidado-alfombras","single-product","bissell-proheat-2x-revolution-analisis","Bissell ProHeat 2X Revolution","BISSELL ProHeat 2X Revolution: limpieza profunda de grandes salas",["BISSELL ProHeat 2X Revolution","BISSELL Big Green","Kärcher SE 4"],false,null],
  ["limpieza-cuidado-alfombras","product-type","aspiradoras-escoba-mano-pelos-mascota-alfombra","aspiradoras para alfombras pelos mascota","Mejores aspiradoras para alfombras y pelo de mascota",["Dyson V15 Detect","Shark Stratos","BISSELL Pet Hair Eraser","Cecotec Rockstar"],false,null],
  ["limpieza-cuidado-alfombras","single-product","karcher-se-4001-se-4-analisis","Kärcher SE 4001 SE 4","Kärcher SE 4001 / SE 4: inyección-extracción para casa y coche",["Kärcher SE 4001","Kärcher Puzzi 8/1 C","BISSELL Pet Pro"],false,null],
  ["limpieza-cuidado-alfombras","product-type","champu-detergente-liquido-lava-aspiradoras","líquido detergente para lava-aspiradoras","Mejores detergentes y champús para lava-aspiradoras",["BISSELL Wash & Protect","Kärcher RM 519","Cecotec Clean&Spot","Hoover Paws & Claws"],false,null],
  ["limpieza-cuidado-alfombras","single-product","rowenta-clean-it-in5020-analisis","Rowenta Clean It IN5020","Rowenta Clean It IN5020: análisis compacto y silencioso",["Rowenta Clean It IN5020","Shark StainStriker PX200","BISSELL ProHeat"],false,null],
  ["limpieza-cuidado-alfombras","single-product","shark-stainstriker-px200-analisis","Shark StainStriker PX200","Shark StainStriker PX200: doble depósito y poder antimanchas",["Shark StainStriker PX200","BISSELL SpotClean Pet Pro","Rowenta Clean It"],false,null],
  ["limpieza-cuidado-alfombras","single-product","rocco-roxie-enzimatico-orina-analisis","Rocco & Roxie enzimático","Rocco & Roxie Stain & Odor Eliminator: prueba con orina",["Rocco & Roxie","Dr. Beckmann Pet","Vanish Pet"],false,null],
  ["limpieza-cuidado-alfombras","single-product","dr-beckmann-cepillo-alfombras-2en1-analisis","Dr. Beckmann alfombras cepillo","Dr. Beckmann Limpia Alfombras con cepillo 2 en 1: opiniones",["Dr. Beckmann 2en1","Vanish Oxi Action","Rocco & Roxie"],false,null],
  ["limpieza-cuidado-alfombras","product-type","cepillos-rodillos-quitapelos-mascotas-alfombras","quitapelos alfombras mascotas","Mejores cepillos y rodillos quitapelos para alfombras",["ChomChom Roller","FurEmover Rastrillo","Uproot Cleaner Pro","Oxo Good Grips"],false,null],
  ["limpieza-cuidado-alfombras","brand","mejores-limpiadores-bissell-alfombras","limpiadores BISSELL alfombras","Mejores limpiadores BISSELL: SpotClean, HydroSteam y Big Green",["BISSELL HydroSteam","BISSELL Pet Pro","BISSELL ProHeat","BISSELL Big Green"],false,null],
  ["limpieza-cuidado-alfombras","brand","mejores-lava-aspiradoras-cecotec-conga-carpet","Cecotec Conga Carpet&Spot Clean","Mejores lava-aspiradoras Cecotec Conga Carpet & Spot Clean",["Cecotec 3000","Cecotec 4000 XL","Cecotec 7000 Steam XXL"],false,null],
  ["limpieza-cuidado-alfombras","product-type","robots-aspiradores-potentes-alfombras-pelo-largo","robots aspiradores para alfombras","Mejores robots aspiradores para alfombras de pelo corto y medio",["Roborock Qrevo","iRobot Roomba Combo","Dreame L20 Ultra"],false,null],
  ["limpieza-cuidado-alfombras","product-type","espumas-secas-polvo-limpiar-alfombras-sin-agua","espuma seca polvo alfombras","Mejores espumas y polvos en seco para alfombras delicadas",["Vanish Oxi Action Polvo","HG Limpia Alfombras","Dr. Beckmann"],false,null],
  ["limpieza-cuidado-alfombras","vs-comparison","bissell-hydrosteam-vs-cecotec-conga-7000-steam","Bissell HydroSteam vs Cecotec Conga 7000","BISSELL HydroSteam vs Cecotec Conga 7000 Steam XXL: duelo",["BISSELL SpotClean HydroSteam 3700N","Cecotec Conga 7000 Steam XXL"],false,null],
  ["limpieza-cuidado-alfombras","vs-comparison","bissell-spotclean-proheat-vs-pet-pro","Bissell ProHeat vs Pet Pro","BISSELL SpotClean ProHeat vs Pet Pro: succión y manguera",["BISSELL ProHeat 36988","BISSELL Pet Pro 1558N"],false,null],
  ["limpieza-cuidado-alfombras","vs-comparison","karcher-se-4001-vs-bissell-spotclean-pet-pro","Kärcher SE 4001 vs Bissell Pet Pro","Kärcher SE 4001 vs BISSELL SpotClean Pet Pro: cuál comprar",["Kärcher SE 4001","BISSELL SpotClean Pet Pro"],false,null],
];

// [cluster, slug, primaryKeyword, title]
const infoRaw = [
  // ================= CLUSTER 1: alfombras-lavables (22 INFO) =================
  ["alfombras-lavables","como-lavar-alfombra-lavadora-sin-encoger","cómo lavar alfombra en lavadora","Cómo lavar una alfombra en lavadora sin encoger ni dañar"],
  ["alfombras-lavables","capacidad-kg-lavadora-segun-medida-alfombra","qué tamaño de alfombra cabe en lavadora","Qué tamaño de alfombra cabe según los kg de tu lavadora"],
  ["alfombras-lavables","como-secar-alfombra-lavable-en-invierno","cómo secar alfombra lavable rápido","Cómo secar una alfombra lavable rápido en invierno sin olor"],
  ["alfombras-lavables","que-temperatura-detergente-usar-alfombra-algodon","temperatura lavado alfombra algodón","Temperatura y detergente ideal para alfombras de algodón"],
  ["alfombras-lavables","diferencia-alfombra-lavable-una-pieza-vs-dos-piezas","alfombra lavable 1 pieza vs 2 piezas","Alfombra lavable de 1 pieza vs sistema 2 piezas con velcro"],
  ["alfombras-lavables","por-que-suelta-pelusa-alfombra-lavable-nueva","pelusa en alfombra lavable nueva","Por qué suelta pelusa una alfombra de algodón y cómo reducirla"],
  ["alfombras-lavables","como-quitar-arrugas-alfombra-lavable-plegada","quitar arrugas alfombra plegable","Cómo quitar pliegues y arrugas a una alfombra plegada nueva"],
  ["alfombras-lavables","se-puede-usar-secadora-en-alfombras-lavables","alfombra lavable en secadora","¿Se puede meter una alfombra lavable en la secadora?"],
  ["alfombras-lavables","cada-cuanto-lavar-alfombra-salon-cocina-mascotas","cada cuánto lavar una alfombra","Cada cuánto lavar una alfombra según mascotas, niños y uso"],
  ["alfombras-lavables","como-evitar-que-tinte-alfombra-lavable-oscuros","evitar destiña alfombra lavable","Cómo evitar que destiña una alfombra lavable en el primer lavado"],
  ["alfombras-lavables","alfombras-lavables-reverso-tpr-vs-algodon","reverso TPR alfombra qué es","Qué es el reverso TPR en alfombras lavables y si daña parquet"],
  ["alfombras-lavables","como-mantener-flecos-alfombra-lavable-intactos","cuidar flecos alfombra lavadora","Cómo proteger los flecos de una alfombra al meterla en lavadora"],
  ["alfombras-lavables","sirve-suavizante-lavar-alfombras-lavables","suavizante en alfombras lavables","Por qué no conviene usar suavizante al lavar alfombras"],
  ["alfombras-lavables","alfombras-lavables-bebe-alergias-certificacion-oeko-tex","qué es OEKO-TEX en alfombras","Qué garantiza el sello OEKO-TEX Standard 100 en alfombras"],
  ["alfombras-lavables","como-guardar-alfombra-lavable-en-verano","cómo guardar alfombra en verano","Cómo limpiar y guardar una alfombra lavable durante el verano"],
  ["alfombras-lavables","cuanto-dura-alfombra-lavable-con-lavados-frecuentes","duración alfombra lavable","Cuántos lavados aguanta una alfombra lavable antes de deformarse"],
  ["alfombras-lavables","alfombra-cocina-lavable-o-vinilica-guia","diferencia alfombra lavable y vinílica cocina","¿Algodón lavable o vinilo en cocina? Ventajas reales"],
  ["alfombras-lavables","como-aspirar-alfombra-fina-lavable-sin-atascar","aspirar alfombra fina sin succionar","Cómo aspirar una alfombra fina lavable sin que se levante"],
  ["alfombras-lavables","truco-lavar-alfombra-grande-en-lavanderia-autoservicio","lavar alfombra en lavandería autoservicio","Cómo lavar una alfombra grande en lavandería autoservicio"],
  ["alfombras-lavables","alfombras-lavables-color-claro-trucos-no-ensuciar","mantener alfombra blanca limpia","Trucos reales para mantener limpia una alfombra clara"],
  ["alfombras-lavables","como-elegir-grosor-alfombra-lavable-bajo-puertas","grosor alfombra para que abra la puerta","Qué grosor máximo de alfombra permite abrir puertas sin rozar"],
  ["alfombras-lavables","por-que-se-despega-base-alfombra-lavable-goma","base alfombra lavable se despega","Por qué se cuartea la base de goma en alfombras lavables"],

  // ================= CLUSTER 2: alfombras-salon-modernas (22 INFO) =================
  ["alfombras-salon-modernas","medidas-ideales-alfombra-salon-sofa-chaise-longue","medidas alfombra sofá chaise longue","Qué medida de alfombra elegir para un sofá chaise longue o en L"],
  ["alfombras-salon-modernas","tendencias-alfombras-salon-2026-2027-colores-formas","tendencias alfombras 2026 2027","Tendencias en alfombras 2026–2027: colores, texturas y formas"],
  ["alfombras-salon-modernas","que-color-alfombra-combina-sofa-gris-claro-oscuro","color alfombra sofá gris","Qué color de alfombra combina con un sofá gris claro u oscuro"],
  ["alfombras-salon-modernas","que-color-alfombra-sofa-beige-crema-blanco","color alfombra sofá beige","Qué color de alfombra poner con un sofá beige o crema"],
  ["alfombras-salon-modernas","color-alfombra-para-suelo-parquet-roble-o-oscuro","alfombra para suelo madera oscuro","Cómo elegir color de alfombra según el tono de parquet o tarima"],
  ["alfombras-salon-modernas","que-color-alfombra-sofa-verde-azul-marino-cuero","color alfombra sofá verde azul cuero","Cómo combinar alfombras con sofás verdes, azules o cuero camel"],
  ["alfombras-salon-modernas","regla-patas-delanteras-vs-todo-dentro-salon","dónde colocar alfombra en el salón","Patas delanteras dentro o todo encima: cómo colocar la alfombra"],
  ["alfombras-salon-modernas","cuanto-espacio-dejar-entre-alfombra-y-pared","distancia alfombra pared salón","Cuánto suelo libre dejar entre la alfombra y la pared"],
  ["alfombras-salon-modernas","medidas-alfombra-mesa-comedor-rectangular-redonda","medida alfombra mesa comedor","Cómo calcular la medida exacta de alfombra bajo mesa de comedor"],
  ["alfombras-salon-modernas","como-limpiar-alfombra-yute-o-sisal-sin-mojar","cómo limpiar alfombra de yute","Cómo limpiar una alfombra de yute o sisal en seco sin arruinarla"],
  ["alfombras-salon-modernas","diferencia-alfombra-yute-sisal-algas-marinas","diferencia yute vs sisal","Diferencias entre alfombras de yute, sisal y algas marinas"],
  ["alfombras-salon-modernas","alfombra-grande-en-salon-pequeno-efecto-visual","alfombra grande o pequeña en salón pequeño","¿Alfombra grande o pequeña? El truco visual para salones mini"],
  ["alfombras-salon-modernas","como-hacer-layering-superponer-alfombras-salon","cómo superponer alfombras","Layering de alfombras: cómo combinar dos piezas con equilibrio"],
  ["alfombras-salon-modernas","alfombras-formas-organicas-irregulares-decoracion","alfombras formas orgánicas decoración","Cómo decorar un salón moderno con alfombras de formas orgánicas"],
  ["alfombras-salon-modernas","alfombra-redonda-o-rectangular-en-salon-comedor","alfombra redonda o rectangular salón","Alfombra redonda vs rectangular: cuándo elegir cada formato"],
  ["alfombras-salon-modernas","resistencia-termica-tog-alfombras-suelo-radiante","TOG alfombra suelo radiante","Resistencia térmica TOG en alfombras: guía para suelo radiante"],
  ["alfombras-salon-modernas","equivalencia-medidas-alfombras-cm-pies-pulgadas","medidas alfombras cm a pies","Equivalencia de medidas de alfombras: cm (España) vs pies (USA)"],
  ["alfombras-salon-modernas","como-suavizar-alfombra-yute-aspera-al-tacto","suavizar alfombra yute","Por qué pica o suelta polvo una alfombra de yute y cómo suavizarla"],
  ["alfombras-salon-modernas","como-quitar-moho-humedad-alfombra-yute-natural","moho en alfombra de yute","Cómo prevenir y tratar humedad o moho en fibras naturales"],
  ["alfombras-salon-modernas","gramaje-y-puntos-por-metro-cuadrado-alfombras","qué es gramaje alfombra","Qué significa el gramaje (g/m²) y los puntos por m² en alfombras"],
  ["alfombras-salon-modernas","combinar-alfombra-con-cortinas-y-cojines-regla-60-30-10","combinar alfombra cojines cortinas","Regla 60-30-10 para coordinar alfombra, sofá, cortinas y cojines"],
  ["alfombras-salon-modernas","polipropileno-vs-poliester-vs-lana-salon","polipropileno vs poliéster alfombra","Polipropileno vs poliéster vs lana: qué fibra dura más en salón"],

  // ================= CLUSTER 3: alfombras-dormitorio-pelo-largo (23 INFO) =================
  ["alfombras-dormitorio-pelo-largo","medidas-alfombra-dormitorio-cama-135-150-180-king","medida alfombra dormitorio cama","Medidas de alfombra para camas de 135, 150, 180 y King Size"],
  ["alfombras-dormitorio-pelo-largo","regla-dos-tercios-colocar-alfombra-bajo-cama","cómo colocar alfombra bajo la cama","Regla de los 2/3 para colocar la alfombra debajo de la cama"],
  ["alfombras-dormitorio-pelo-largo","como-limpiar-alfombra-pelo-largo-shaggy-en-casa","cómo limpiar alfombra pelo largo","Cómo limpiar una alfombra de pelo largo shaggy sin apelmazarla"],
  ["alfombras-dormitorio-pelo-largo","como-recuperar-pelo-aplastado-alfombra-shaggy","recuperar pelo aplastado alfombra","Cómo levantar el pelo aplastado por muebles con hielo y vapor"],
  ["alfombras-dormitorio-pelo-largo","por-que-suelta-pelusa-alfombra-lana-nueva-shedding","alfombra de lana suelta pelusa","Por qué una alfombra de lana suelta pelusa (shedding) y cuándo para"],
  ["alfombras-dormitorio-pelo-largo","alfombra-grande-o-dos-laterales-dormitorio","alfombra grande vs dos lados cama","Una alfombra grande o dos laterales: qué conviene en tu dormitorio"],
  ["alfombras-dormitorio-pelo-largo","aislamiento-acustico-ruido-impacto-alfombras-pisos","alfombra reducir ruido pisos","Cuántos decibelios reduce una alfombra frente al piso de abajo"],
  ["alfombras-dormitorio-pelo-largo","alfombra-bajo-canape-abatible-soluciones","alfombra con canapé abatible","Cómo poner alfombra en un dormitorio con canapé abatible o cajones"],
  ["alfombras-dormitorio-pelo-largo","como-cepillar-alfombra-piel-sintetica-no-enredar","cepillar alfombra pelo sintético","Cómo cepillar y airear una alfombra de piel sintética suave"],
  ["alfombras-dormitorio-pelo-largo","alfombras-alergia-acaros-dormitorio-que-elegir","alfombras y alergia ácaros","¿Son malas las alfombras con alergia a ácaros? Qué dice la ciencia"],
  ["alfombras-dormitorio-pelo-largo","como-aspirar-alfombra-lana-sin-cepillo-rotatorio","aspirar alfombra lana correctamente","Por qué desactivar el rodillo motorizado al aspirar lana"],
  ["alfombras-dormitorio-pelo-largo","colores-relajantes-alfombra-dormitorio-feng-shui","color alfombra dormitorio calma","Colores de alfombra que transmiten calma y luz en el dormitorio"],
  ["alfombras-dormitorio-pelo-largo","diferencia-pelo-cortado-cut-pile-vs-bucle-loop-pile","cut pile vs loop pile alfombra","Pelo cortado (cut pile) vs bucle (loop pile): tacto y uso"],
  ["alfombras-dormitorio-pelo-largo","como-desinfectar-alfombra-pelo-largo-bicarbonato","desinfectar alfombra bicarbonato","Cómo quitar olores de una alfombra shaggy con bicarbonato sin dañar"],
  ["alfombras-dormitorio-pelo-largo","aislamiento-termico-suelo-frio-habitacion-sin-calefaccion","alfombra para suelo frío invierno","Qué alfombra aísla mejor un dormitorio con suelo frío de baldosa"],
  ["alfombras-dormitorio-pelo-largo","cuanto-mide-pelo-corto-medio-largo-milimetros","altura pelo alfombra milímetros","Guía de alturas de pelo: corto, medio y largo shaggy en mm"],
  ["alfombras-dormitorio-pelo-largo","alfombras-pie-de-cama-decoracion-bancos","decorar pie de cama con alfombra","Ideas para combinar alfombra de pie de cama con banquetas y plaids"],
  ["alfombras-dormitorio-pelo-largo","como-limpiar-polvo-profundo-alfombra-pesada","quitar polvo profundo alfombra","Técnica de sacudido y aspirado cruzado para polvo profundo"],
  ["alfombras-dormitorio-pelo-largo","alfombras-de-lana-de-crevillente-y-hechas-a-mano","alfombras lana Crevillente España","Qué hace especial a la lana de Crevillente y las piezas anudadas"],
  ["alfombras-dormitorio-pelo-largo","como-quitar-electricidad-estatica-en-alfombras","electricidad estática en alfombras","Por qué dan chispazos algunas alfombras y cómo evitarlo"],
  ["alfombras-dormitorio-pelo-largo","como-elegir-alfombra-vestidor-pequeno","alfombra para vestidor","Qué alfombra elegir para un vestidor o armario abierto"],
  ["alfombras-dormitorio-pelo-largo","ventajas-lana-neozelandesa-vs-lana-europea","lana neozelandesa alfombra","Lana de Nueva Zelanda vs lana estándar en alfombras de hogar"],
  ["alfombras-dormitorio-pelo-largo","como-rotar-alfombra-desgaste-y-sol-uniforme","cada cuánto girar la alfombra","Por qué girar tu alfombra 180° cada seis meses duplica su vida"],

  // ================= CLUSTER 4: alfombras-persas-vintage (23 INFO) =================
  ["alfombras-persas-vintage","como-reconocer-alfombra-persa-autentica-a-mano","cómo saber si alfombra persa es auténtica","Cómo saber si una alfombra persa está anudada a mano o a máquina"],
  ["alfombras-persas-vintage","diferencia-alfombra-persa-oriental-y-kilim","diferencia persa oriental kilim","Diferencias reales entre alfombra persa, oriental y kilim"],
  ["alfombras-persas-vintage","significado-patrones-medallon-persa-heriz-tabriz","estilos alfombras persas Heriz Tabriz","Guía rápida de estilos persas: Tabriz, Heriz, Kashan y Gabbeh"],
  ["alfombras-persas-vintage","como-decorar-salon-moderno-con-alfombra-persa","combinar alfombra persa salón moderno","Cómo integrar una alfombra persa en un salón moderno o minimalista"],
  ["alfombras-persas-vintage","por-que-cambia-color-alfombra-segun-lado-luz","alfombra cambia de color según ángulo","Por qué una alfombra persa o de viscosa se ve más clara de un lado"],
  ["alfombras-persas-vintage","que-es-la-seda-de-bambu-y-viscosa-en-alfombras","seda de bambú vs seda natural alfombra","Seda de bambú y viscosa en alfombras: brillo y cuidados delicados"],
  ["alfombras-persas-vintage","como-limpiar-alfombra-persa-sin-destenir","limpiar alfombra persa colores","Cómo limpiar una alfombra persa antigua sin que se mezclen tintes"],
  ["alfombras-persas-vintage","densidad-de-nudos-kpsi-alfombras-orientales","qué es KPSI nudos alfombra persa","Qué son los nudos por pulgada (KPSI) y cuánto influyen en calidad"],
  ["alfombras-persas-vintage","que-es-el-efecto-abrash-alfombras-artesanales","qué es abrash en alfombras","Efecto abrash: las variaciones de color que prueban un tinte natural"],
  ["alfombras-persas-vintage","como-reparar-borde-deshilachado-o-flecos-persa","reparar flecos alfombra persa","Qué hacer si se deshilacha el ribete o los flecos de una alfombra"],
  ["alfombras-persas-vintage","cuidados-alfombra-viscosa-agua-manchas-riesgos","por qué no mojar viscosa alfombra","Por qué el agua deja cercos amarillos en alfombras de viscosa"],
  ["alfombras-persas-vintage","como-proteger-alfombra-persa-del-sol-decoloracion","decoloración alfombra por sol","Cómo evitar que la luz solar decolore una alfombra oriental"],
  ["alfombras-persas-vintage","diferencia-jacquard-belga-vs-alfombra-impresa","jacquard tejido vs alfombra impresa","Alfombra jacquard tejida vs impresa digitalmente: pros y contras"],
  ["alfombras-persas-vintage","tendencia-tonos-profundos-burdeos-azul-moka","alfombras tonos profundos decoración","Por qué vuelven el burdeos, azul marino y marrón moka en alfombras"],
  ["alfombras-persas-vintage","como-proteger-alfombra-lana-persa-de-polillas","proteger alfombra de polillas","Cómo prevenir polillas en alfombras de lana y cómo detectarlas"],
  ["alfombras-persas-vintage","tintes-vegetales-vs-tintes-sinteticos-alfombras","tintes naturales alfombras","Tintes vegetales vs químicos en alfombras orientales: cómo envejecen"],
  ["alfombras-persas-vintage","como-enrollar-y-almacenar-alfombra-persa-largo-plazo","guardar alfombra persa enrollada","Cómo enrollar correctamente una alfombra persa para guardarla"],
  ["alfombras-persas-vintage","alfombra-vintage-desgastada-en-comedor-combina","alfombra vintage en comedor","Por qué el efecto desgastado disimula mejor manchas en comedores"],
  ["alfombras-persas-vintage","que-es-hand-tufted-vs-hand-knotted-vs-power-loomed","hand tufted vs hand knotted","Hand-knotted, hand-tufted o power-loomed: guía de fabricación"],
  ["alfombras-persas-vintage","como-valorar-segunda-mano-alfombra-oriental","comprar alfombra persa segunda mano","Qué revisar antes de comprar una alfombra oriental de segunda mano"],
  ["alfombras-persas-vintage","colocar-alfombra-vintage-pared-tapiz-como-colgar","colgar alfombra en pared","Cómo colgar una alfombra kilim o persa en la pared sin deformarla"],
  ["alfombras-persas-vintage","combinar-alfombra-persa-con-parquet-espiga","alfombra persa suelo espiga","Cómo combinar alfombras orientales con suelo de madera en espiga"],
  ["alfombras-persas-vintage","cloudpile-de-loloi-que-es-como-se-siente","qué es tejido CloudPile Loloi","Qué es la tecnología CloudPile en alfombras lavables y estampadas"],

  // ================= CLUSTER 5: alfombras-infantiles-juego (22 INFO) =================
  ["alfombras-infantiles-juego","desde-que-edad-usar-alfombra-gateo-bebe","cuándo poner alfombra gateo bebé","Desde qué edad conviene usar alfombra acolchada para gateo"],
  ["alfombras-infantiles-juego","diferencia-espuma-xpe-pe-pvc-eva-alfombras-bebe","XPE vs EVA vs PVC alfombra bebé","XPE vs EVA vs PVC: qué material es más seguro para tu bebé"],
  ["alfombras-infantiles-juego","que-es-la-formamida-ftalatos-alfombras-puzzle","formamida alfombras puzzle peligro","Qué es la formamida y cómo comprobar que un puzzle EVA sea seguro"],
  ["alfombras-infantiles-juego","grosor-ideal-alfombra-bebe-gateo-1cm-vs-2cm","grosor ideal alfombra gateo","Grosor de alfombra para bebé: ¿1 cm, 1,5 cm o 2 cm?"],
  ["alfombras-infantiles-juego","como-desinfectar-alfombra-bebe-sin-quimicos-fuertes","desinfectar alfombra bebé natural","Cómo limpiar y desinfectar la alfombra de juego sin tóxicos"],
  ["alfombras-infantiles-juego","como-limpiar-pintura-rotulador-plastilina-alfombra","quitar plastilina y rotulador alfombra","Cómo quitar plastilina, cera y rotulador de una alfombra infantil"],
  ["alfombras-infantiles-juego","como-elegir-alfombra-habitacion-montessori","alfombra habitación Montessori","Cómo elegir una alfombra segura siguiendo el método Montessori"],
  ["alfombras-infantiles-juego","certificacion-en71-ce-alfombras-infantiles","certificado EN71 alfombra infantil","Qué exige la norma europea EN71 y ASTM en alfombras de juego"],
  ["alfombras-infantiles-juego","alfombra-bebe-se-mueve-como-fijar-sin-riesgo","evitar resbale alfombra bebé","Cómo evitar que la alfombra del cuarto infantil resbale al correr"],
  ["alfombras-infantiles-juego","como-quitar-olor-a-nuevo-alfombra-espuma-bebe","olor plástico alfombra bebé nueva","Cómo ventilar y eliminar el olor a nuevo en mantas de espuma"],
  ["alfombras-infantiles-juego","colores-estimulantes-o-neutros-cuarto-bebe","color alfombra cuarto bebé","Colores neutros vs estimulantes en alfombras para bebés"],
  ["alfombras-infantiles-juego","como-proteger-suelo-frio-invierno-zona-juegos","aislar frío suelo juegos bebé","Cómo aislar del frío del suelo la zona de juego del bebé"],
  ["alfombras-infantiles-juego","alfombra-ninos-con-robot-aspirador-compatible","robot aspirador alfombra bebé","¿Suben los robots aspiradores a alfombras acolchadas XPE?"],
  ["alfombras-infantiles-juego","medida-ideal-alfombra-para-corralito-parque-bebe","medida alfombra corralito bebé","Cómo acertar con el tamaño de alfombra dentro de un corralito"],
  ["alfombras-infantiles-juego","ventajas-alfombra-bebe-reversible-crecimiento","alfombra reversible bebé diseño","Por qué una alfombra reversible acompaña varias etapas de crecimiento"],
  ["alfombras-infantiles-juego","como-quitar-marcas-de-muebles-en-espuma-xpe","marcas presión espuma XPE","Cómo evitar marcas permanentes de tronas o juegos sobre espuma XPE"],
  ["alfombras-infantiles-juego","como-transitar-de-alfombra-gateo-a-alfombra-juvenil","transición alfombra bebé a niño","Cuándo pasar de la manta de gateo a una alfombra textil de algodón"],
  ["alfombras-infantiles-juego","peligro-pelo-largo-en-habitacion-bebes-asfixia","pelo largo bebé seguro","Por qué evitar alfombras de pelo muy largo con bebés que gatean"],
  ["alfombras-infantiles-juego","como-cuidar-alfombra-bebe-con-mascotas-en-casa","bebé mascota alfombra higiene","Higiene diaria de la alfombra de juego cuando hay perro o gato"],
  ["alfombras-infantiles-juego","alfombra-algodon-infantil-seca-mas-rapido-consejos","secar alfombra algodón infantil","Consejos para lavar y secar sin moho alfombras de algodón infantiles"],
  ["alfombras-infantiles-juego","como-reparar-borde-mordido-o-rasgado-en-xpe","reparar espuma XPE rota","¿Se puede reparar una muesca en una alfombra de espuma XPE?"],
  ["alfombras-infantiles-juego","ideas-rincon-lectura-infantil-alfombra-redonda","rincón lectura infantil alfombra","Cómo montar un rincón de lectura infantil cálido con alfombra redonda"],

  // ================= CLUSTER 6: alfombras-exterior-oficina (22 INFO) =================
  ["alfombras-exterior-oficina","como-limpiar-alfombra-exterior-manguera-mohos","limpiar alfombra exterior con manguera","Cómo limpiar y secar una alfombra de exterior con manguera"],
  ["alfombras-exterior-oficina","alfombras-exterior-bajo-lluvia-secan-rapido","alfombra exterior mojada lluvia","¿Se puede dejar una alfombra de exterior bajo la lluvia todo el año?"],
  ["alfombras-exterior-oficina","como-evitar-que-vuele-alfombra-terraza-viento","fijar alfombra terraza viento","Cómo fijar una alfombra de terraza o balcón frente al viento"],
  ["alfombras-exterior-oficina","proteger-suelo-madera-ruedas-silla-oficina","proteger parquet ruedas silla oficina","Cómo evitar rayones de la silla de oficina en parquet y laminado"],
  ["alfombras-exterior-oficina","diferencia-ruedas-blandas-pu-vs-alfombra-oficina","ruedas silicona silla vs alfombra","Ruedas de poliuretano vs alfombra protectora: qué protege mejor"],
  ["alfombras-exterior-oficina","medida-ideal-alfombra-pasillo-estrecho-puertas","medida alfombra pasillo estrecho","Cómo medir un pasillo estrecho para que la alfombra no roce puertas"],
  ["alfombras-exterior-oficina","que-es-polipropileno-tratamiento-uv-exterior","protección UV alfombra exterior","Cómo funciona la protección UV en alfombras de terraza y jardín"],
  ["alfombras-exterior-oficina","como-colocar-alfombra-vinilica-sin-burbujas","colocar alfombra vinílica suelo","Cómo colocar y limpiar una alfombra vinílica sin levantar bordes"],
  ["alfombras-exterior-oficina","como-guardar-alfombra-terraza-en-invierno","guardar alfombra terraza invierno","Cómo preparar y guardar tu alfombra de exterior al acabar el verano"],
  ["alfombras-exterior-oficina","alfombras-exterior-para-balcones-pequenos-ideas","alfombra balcón pequeño terraza","Ideas para elegir alfombra en balcones y terrazas urbanas mini"],
  ["alfombras-exterior-oficina","como-pegar-alfombras-peldanos-escalera-sin-danar","instalar peldaños alfombra escalera","Cómo instalar cubre-peldaños en escalera de madera paso a paso"],
  ["alfombras-exterior-oficina","alfombra-en-oficina-reduce-eco-videollamadas","reducir eco oficina en casa alfombra","Cómo mejorar la acústica de videollamadas con alfombras en despacho"],
  ["alfombras-exterior-oficina","policarbonato-vs-pvc-alfombrillas-silla-oficina","policarbonato vs PVC protector silla","Por qué el policarbonato dura más que el PVC en protectores de silla"],
  ["alfombras-exterior-oficina","como-quitar-verdina-algas-alfombra-exterior","quitar verdín alfombra exterior","Cómo eliminar manchas verdes y verdín en alfombras de patio"],
  ["alfombras-exterior-oficina","alfombra-exterior-sobre-cesped-artificial-o-madera","alfombra sobre tarima exterior","¿Es seguro poner alfombra exterior sobre tarima de madera o césped?"],
  ["alfombras-exterior-oficina","medida-ideal-felpudo-entrada-casa-puerta","tamaño felpudo entrada casa","Qué tamaño y material elegir para el felpudo del recibidor"],
  ["alfombras-exterior-oficina","como-decorar-recibidor-largo-con-varias-alfombras","recibidor largo alfombra ideas","Cómo vestir un recibidor estrecho con pasilleras y consola"],
  ["alfombras-exterior-oficina","alfombras-antifatiga-cocina-o-escritorio-de-pie","alfombra antifatiga cocina oficina","¿Cuándo compensa usar una alfombra antifatiga en cocina o despacho?"],
  ["alfombras-exterior-oficina","como-evitar-resbale-alfombra-vinilica-humedad","alfombra vinílica cocina resbala","Por qué se mueve una alfombra vinílica y cómo aumentar su agarre"],
  ["alfombras-exterior-oficina","diferencia-paja-plastica-pp-vs-tejido-flatweave","paja sintética vs flatweave exterior","Paja sintética reciclada vs tejido plano PP en alfombras de jardín"],
  ["alfombras-exterior-oficina","como-limpiar-felpudo-fibra-coco-sin-encoger","limpiar felpudo coco","Cómo limpiar un felpudo de fibra de coco sin deshacer la base"],
  ["alfombras-exterior-oficina","elegir-color-alfombra-exterior-no-quema-al-sol","color alfombra exterior calor","Qué color de alfombra exterior se calienta menos bajo el sol directo"],

  // ================= CLUSTER 7: bases-antideslizantes-fijacion (23 INFO) =================
  ["bases-antideslizantes-fijacion","como-evitar-que-alfombra-se-mueva-en-parquet","evitar que se mueva alfombra","7 soluciones reales para evitar que una alfombra se mueva en parquet"],
  ["bases-antideslizantes-fijacion","como-bajar-esquinas-levantadas-alfombra-nueva","aplanar esquinas levantadas alfombra","Cómo aplanar esquinas levantadas y ondas de alfombra en 24 horas"],
  ["bases-antideslizantes-fijacion","que-base-antideslizante-no-dana-suelo-madera","base antideslizante no daña madera","Por qué algunas mallas baratas manchan o pegan el barniz del parquet"],
  ["bases-antideslizantes-fijacion","medida-exacta-cortar-base-antideslizante-bajo-alfombra","cuánto medir base bajo alfombra","Cuánto más pequeña que la alfombra debe ser la base antideslizante"],
  ["bases-antideslizantes-fijacion","como-poner-alfombra-sobre-moqueta-sin-arrugas","fijar alfombra sobre moqueta","Cómo evitar que una alfombra camine o se arrugue sobre moqueta"],
  ["bases-antideslizantes-fijacion","fieltro-caucho-o-malla-silicona-cual-elegir","fieltro o goma bajo alfombra","Fieltro + caucho vs malla de silicona: guía según tu tipo de suelo"],
  ["bases-antideslizantes-fijacion","como-quitar-residuos-cinta-doble-cara-en-suelo","quitar pegamento cinta suelo","Cómo quitar restos de cinta doble cara de tarima sin rayarla"],
  ["bases-antideslizantes-fijacion","truco-hielo-y-vapor-ondas-alfombra-enrollada","quitar ondas alfombra enrollada","Cómo quitar marcas de enrollado en una alfombra recién abierta"],
  ["bases-antideslizantes-fijacion","cada-cuanto-limpiar-base-antideslizante-polvo","limpiar base antideslizante alfombra","Cómo lavar y recuperar el agarre de una malla o esquinero adherente"],
  ["bases-antideslizantes-fijacion","grosor-base-bajo-alfombra-para-puertas-bajas","grosor base bajo alfombra","Qué grosor de base elegir (2 mm, 4 mm o 6 mm) según cada puerta"],
  ["bases-antideslizantes-fijacion","se-puede-poner-base-antideslizante-con-suelo-radiante","base antideslizante suelo radiante","Bases bajo alfombra y suelo radiante: materiales que no frenan calor"],
  ["bases-antideslizantes-fijacion","como-unir-dos-alfombras-sin-costura-visible","unir dos alfombras por debajo","Cómo unir dos alfombras juntas por detrás con cinta de unión"],
  ["bases-antideslizantes-fijacion","como-evitar-que-sillas-comedor-arruguen-alfombra","alfombra se arruga con sillas","Por qué se hacen ondas al mover sillas y cómo fijar la alfombra"],
  ["bases-antideslizantes-fijacion","como-reparar-borde-deshilachado-alfombra-en-casa","reparar borde deshilachado alfombra","Cómo frenar un borde deshilachado antes de que siga abriéndose"],
  ["bases-antideslizantes-fijacion","beneficios-base-fieltro-vida-util-alfombra","por qué usar base bajo alfombra","Por qué una buena base duplica la vida útil de tu alfombra"],
  ["bases-antideslizantes-fijacion","diferencia-caucho-natural-vs-pvc-bajo-alfombra","caucho natural vs PVC bajo alfombra","Caucho natural vs PVC barato: olor, químicos y marcas en suelo"],
  ["bases-antideslizantes-fijacion","como-cortar-base-fieltro-grueso-sin-deshilachar","cortar base fieltro alfombra","Cómo recortar una base de fieltro grueso con tijera en casa"],
  ["bases-antideslizantes-fijacion","base-antideslizante-para-alfombra-redonda-como-cortar","base para alfombra redonda","Cómo adaptar y centrar una base antideslizante bajo alfombra redonda"],
  ["bases-antideslizantes-fijacion","riesgo-resbalones-personas-mayores-alfombras","evitar caídas alfombras mayores","Checklist de seguridad antideslizante en casas con personas mayores"],
  ["bases-antideslizantes-fijacion","como-fijar-pasillera-larga-en-suelo-marmol-liso","fijar alfombra en suelo mármol","Cómo inmovilizar una alfombra de pasillo en mármol o porcelánico"],
  ["bases-antideslizantes-fijacion","por-que-hace-reaccion-quimica-goma-vinilo-lvt","reacción goma alfombra suelo vinílico","Por qué los suelos vinílicos LVT se amarillean con ciertas gomas"],
  ["bases-antideslizantes-fijacion","como-aplanar-alfombra-muy-fina-en-cocina","aplanar alfombra fina cocina","Trucos para que una alfombra fina de cocina quede totalmente lisa"],
  ["bases-antideslizantes-fijacion","silicona-en-tubo-casera-bajo-alfombra-conviene","truco silicona bajo alfombra","¿Conviene aplicar silicona bajo la alfombra o usar base comercial?"],

  // ================= CLUSTER 8: limpieza-cuidado-alfombras (23 INFO) =================
  ["limpieza-cuidado-alfombras","como-quitar-mancha-orina-perro-gato-alfombra","quitar olor orina mascota alfombra","Cómo eliminar manchas y olor de orina de perro o gato en alfombras"],
  ["limpieza-cuidado-alfombras","por-que-nunca-usar-amoniaco-en-orina-mascota","no usar amoniaco orina perro","Por qué el amoniaco empeora las manchas de orina de mascotas"],
  ["limpieza-cuidado-alfombras","como-quitar-mancha-vino-tinto-alfombra-seca-fresca","quitar vino tinto alfombra","Cómo quitar vino tinto fresco o seco de una alfombra clara"],
  ["limpieza-cuidado-alfombras","como-quitar-cafe-y-te-de-alfombra-blanca","quitar mancha café alfombra","Cómo sacar manchas de café y té de alfombras sin dejar cerco"],
  ["limpieza-cuidado-alfombras","como-quitar-cera-vela-y-chicle-alfombra","quitar chicle y cera alfombra","Cómo quitar chicle o cera de vela endurecida usando hielo"],
  ["limpieza-cuidado-alfombras","como-quitar-grasa-aceite-y-maquillaje-alfombra","quitar grasa y aceite alfombra","Cómo absorber manchas de aceite, grasa y maquillaje en tejidos"],
  ["limpieza-cuidado-alfombras","como-quitar-sangre-fresca-y-seca-alfombra","quitar mancha sangre alfombra","Cómo quitar manchas de sangre de una alfombra con agua fría"],
  ["limpieza-cuidado-alfombras","como-quitar-barro-seco-alfombra-sin-frotar","quitar barro seco alfombra","Por qué esperar a que seque el barro antes de limpiarlo"],
  ["limpieza-cuidado-alfombras","como-usar-lava-aspiradora-inyeccion-extraccion","cómo usar lava-aspiradora alfombras","Guía paso a paso para usar una lava-aspiradora y secar antes"],
  ["limpieza-cuidado-alfombras","como-quitar-pelos-mascota-incrustados-alfombra","quitar pelos perro incrustados","5 métodos para sacar pelo incrustado de alfombras de pelo corto"],
  ["limpieza-cuidado-alfombras","error-frotar-manchas-alfombra-tecnica-toques","cómo secar mancha sin frotar","Por qué nunca debes frotar una mancha y cómo absorber a toques"],
  ["limpieza-cuidado-alfombras","vinagre-bicarbonato-agua-oxigenada-cuando-si-no","vinagre bicarbonato limpiar alfombra","Vinagre, bicarbonato y agua oxigenada: en qué fibras sí y no"],
  ["limpieza-cuidado-alfombras","como-quitar-olor-humedad-y-tabaco-alfombra","quitar olor humedad alfombra","Cómo neutralizar olor a humedad, cerrado o tabaco en alfombras"],
  ["limpieza-cuidado-alfombras","diferencia-limpiador-vapor-vs-inyeccion-extraccion","vapor vs inyección extracción","Limpiador a vapor vs inyección-extracción: qué limpia mejor"],
  ["limpieza-cuidado-alfombras","que-liquido-usar-en-bissell-spotclean-o-cecotec","líquido detergente lava-aspiradora","Qué jabón o fórmula usar en lava-aspiradoras sin saturar de espuma"],
  ["limpieza-cuidado-alfombras","como-desinfectar-alfombra-tras-vomito-o-accidente","limpiar vómito mascota alfombra","Protocolo higiénico paso a paso para limpiar vómito en alfombras"],
  ["limpieza-cuidado-alfombras","cuanto-tarda-secar-alfombra-tras-limpieza-humeda","tiempo secado alfombra limpia","Cómo bajar el secado de una alfombra húmeda a menos de 2 horas"],
  ["alfombras-infantiles-juego","como-limpiar-mancha-chocolate-helado-alfombra","quitar chocolate alfombra","Cómo eliminar manchas de chocolate y helado sin fijar grasa"],
  ["limpieza-cuidado-alfombras","como-mantener-limpia-la-manguera-lava-aspiradora","limpiar manguera lava-aspiradora","Cómo limpiar la manguera y depósitos de tu lava-aspiradora"],
  ["limpieza-cuidado-alfombras","como-quitar-tinta-boligrafo-y-esmalte-alfombra","quitar tinta bolígrafo alfombra","Cómo tratar tinta de bolígrafo y esmalte de uñas en alfombras"],
  ["limpieza-cuidado-alfombras","como-evitar-que-mancha-reaparezca-efecto-mecha","por qué reaparece mancha alfombra","Efecto mecha (wicking): por qué reaparece una mancha al secar"],
  ["limpieza-cuidado-alfombras","cada-cuanto-aspirar-alfombra-salon-pasillo","frecuencia aspirado alfombra","Frecuencia ideal de aspirado según tráfico del salón y mascotas"],
  ["limpieza-cuidado-alfombras","cuando-llamar-limpieza-profesional-alfombras","cuándo lavar alfombra en tintorería","Cuándo compensa llevar una alfombra a limpieza profesional"],
];

if (txRaw.length !== 180) throw new Error(`Expected 180 txRaw, got ${txRaw.length}`);
if (infoRaw.length !== 180) throw new Error(`Expected 180 infoRaw, got ${infoRaw.length}`);

// Validate unique clusters & pick Day-1 indexed (9 per cluster: 5 TX + 4 INFO = 72 total)
const CLUSTERS = [
  "alfombras-lavables",
  "alfombras-salon-modernas",
  "alfombras-dormitorio-pelo-largo",
  "alfombras-persas-vintage",
  "alfombras-infantiles-juego",
  "alfombras-exterior-oficina",
  "bases-antideslizantes-fijacion",
  "limpieza-cuidado-alfombras",
];

const txByCluster = new Map(CLUSTERS.map((c) => [c, []]));
for (const row of txRaw) txByCluster.get(row[0]).push(row);

const infoByCluster = new Map(CLUSTERS.map((c) => [c, []]));
for (const row of infoRaw) infoByCluster.get(row[0]).push(row);

const day1TxSlugs = new Set();
const day1InfoSlugs = new Set();
const pillarSlugsByCluster = new Map();

for (const c of CLUSTERS) {
  const cTx = txByCluster.get(c);
  // Ensure ALL requiresImage=true go to Day 1 first, then fill up to 5 TX
  const required = cTx.filter((r) => r[6] === true);
  const rest = cTx.filter((r) => r[6] !== true);
  // Pick 1 brand/vs/product-type variety to fill remaining slots
  const picked = [...required, ...rest.slice(0, 5 - required.length)];
  if (picked.length !== 5) throw new Error(`Cluster ${c} could not pick 5 Day-1 TX`);
  for (const p of picked) day1TxSlugs.add(p[2]);
  pillarSlugsByCluster.set(c, picked.map((p) => p[2]));

  const cInfo = infoByCluster.get(c);
  const pickedInfo = cInfo.slice(0, 4);
  for (const p of pickedInfo) day1InfoSlugs.add(p[1]);
}

// Build vault release dates: 120 days from 2026-12-31, pattern [3,2,2,3,2] = 288 items
const startMs = Date.parse(`${LAUNCH_DATE}T00:00:00Z`);
const pattern = [3, 2, 2, 3, 2];
const releaseSlots = [];
for (let d = 1; d <= 120; d++) {
  const dt = new Date(startMs + d * 86400 * 1000).toISOString().slice(0, 10);
  const count = pattern[(d - 1) % 5];
  for (let k = 0; k < count; k++) releaseSlots.push(dt);
}
if (releaseSlots.length !== 288) throw new Error(`Expected 288 vault slots, got ${releaseSlots.length}`);

// Collect vault pools per cluster alternating TX / INFO
const vaultPools = CLUSTERS.map((c) => {
  const vTx = txByCluster.get(c).filter((r) => !day1TxSlugs.has(r[2]));
  const vInfo = infoByCluster.get(c).filter((r) => !day1InfoSlugs.has(r[1]));
  const mixed = [];
  const max = Math.max(vTx.length, vInfo.length);
  for (let i = 0; i < max; i++) {
    if (i < vTx.length) mixed.push({ kind: "tx", row: vTx[i] });
    if (i < vInfo.length) mixed.push({ kind: "info", row: vInfo[i] });
  }
  return mixed;
});

// Round-robin flatten vault items
const vaultOrdered = [];
let idxPtr = 0;
while (vaultOrdered.length < 288) {
  let added = false;
  for (let ci = 0; ci < CLUSTERS.length; ci++) {
    if (idxPtr < vaultPools[ci].length) {
      vaultOrdered.push(vaultPools[ci][idxPtr]);
      added = true;
    }
  }
  if (!added) break;
  idxPtr++;
}
if (vaultOrdered.length !== 288) throw new Error(`Expected 288 vault items, got ${vaultOrdered.length}`);

const releaseDateMap = new Map();
vaultOrdered.forEach((v, i) => {
  const slug = v.kind === "tx" ? v.row[2] : v.row[1];
  releaseDateMap.set(slug, releaseSlots[i]);
});

const SUBTYPE_INTENT = {
  "top-ranking": "Ranking comercial con tabla comparativa superior y los mejores modelos reales de Amazon.",
  "single-product": "Análisis individual profundo de modelo concreto de Amazon con ficha técnica, pros/contras y alternativas.",
  "product-type": "Guía de compra enfocada en un tipo específico de producto, estancia, material o presupuesto.",
  brand: "Guía comparativa de las líneas y modelos actuales de una marca líder en Amazon.",
  "vs-comparison": "Duelo directo cara a cara entre dos modelos o materiales para decidir cuál comprar.",
};

function makeSecondary(primary, cluster, brands) {
  const base = primary.split(" ").slice(0, 3).join(" ");
  if (brands && brands.length > 0) {
    return [
      `${base} opiniones`,
      `${brands[0]} amazon`,
      `${cluster.replace(/-/g, " ")} comparativa`,
      `medidas ${base}`,
    ];
  }
  return [
    `${base} guía práctica`,
    `${base} trucos casa`,
    `${cluster.replace(/-/g, " ")} consejos`,
    `cuidados ${base}`,
  ];
}

function makeMetaDesc(title, isTx, brands) {
  const cleanTitle = title.replace(/\.$/, "");
  if (isTx) {
    const b = (brands || []).slice(0, 2).join(" y ");
    const txt = `${cleanTitle}. Comparamos ${b} con medidas cm/pies, gramaje, pros, contras y precios en Amazon España y USA/Latam.`;
    return txt.length > 155 ? txt.slice(0, 152).replace(/\s+\S*$/, "") + "..." : txt;
  }
  const txt = `${cleanTitle}. Guía práctica con respuesta directa, tabla técnica, consejos de mantenimiento y productos recomendados en Amazon.`;
  return txt.length > 155 ? txt.slice(0, 152).replace(/\s+\S*$/, "") + "..." : txt;
}

const finalPlan = [];
let id = 1;

// Emit TX
for (const row of txRaw) {
  const [cluster, subtype, slug, primaryKeyword, title, amazonBrandsModels, requiresImage, uniqueVisualBrief] = row;
  const isDay1 = day1TxSlugs.has(slug);
  const seoStatus = isDay1 ? "indexed" : "vault";
  const releaseAt = isDay1 ? LAUNCH_DATE : releaseDateMap.get(slug);
  const related = (pillarSlugsByCluster.get(cluster) || []).filter((s) => s !== slug).slice(0, 3);
  finalPlan.push({
    id: id++,
    type: "transactional",
    transactionalSubtype: subtype,
    cluster,
    slug,
    primaryKeyword,
    secondaryKeywords: makeSecondary(primaryKeyword, cluster, amazonBrandsModels),
    searchIntentSummary: SUBTYPE_INTENT[subtype],
    title,
    metaDescription: makeMetaDesc(title, true, amazonBrandsModels),
    relatedClusterSlugs: related,
    amazonBrandsModels,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage: Boolean(requiresImage),
    uniqueVisualBrief: requiresImage ? uniqueVisualBrief : null,
    seoStatus,
    releaseAt,
    status: "pending",
  });
}

// Emit INFO
for (const row of infoRaw) {
  const [cluster, slug, primaryKeyword, title] = row;
  const isDay1 = day1InfoSlugs.has(slug);
  const seoStatus = isDay1 ? "indexed" : "vault";
  const releaseAt = isDay1 ? LAUNCH_DATE : releaseDateMap.get(slug);
  const related = (pillarSlugsByCluster.get(cluster) || []).slice(0, 3);
  finalPlan.push({
    id: id++,
    type: "informational",
    transactionalSubtype: null,
    cluster,
    slug,
    primaryKeyword,
    secondaryKeywords: makeSecondary(primaryKeyword, cluster, null),
    searchIntentSummary: "Guía educativa y práctica optimizada para respuestas directas (Featured Snippets y AI Overviews).",
    title,
    metaDescription: makeMetaDesc(title, false, null),
    relatedClusterSlugs: related,
    amazonBrandsModels: [],
    targetWords: "900-1300",
    minWords: 850,
    requiresImage: false,
    uniqueVisualBrief: null,
    seoStatus,
    releaseAt,
    status: "pending",
  });
}

const outPath = path.join(process.cwd(), "data", "seo-plan.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, "[\n" + finalPlan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n", "utf8");
console.log(`Generated ${outPath} with ${finalPlan.length} compact entries.`);
