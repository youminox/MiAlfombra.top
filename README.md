# MiAlfombra.top

Guía especializada en español sobre alfombras para salas, dormitorios, comedores, oficinas y exteriores. Incluye una portada interactiva basada en **Ravel Knitwear Scroll Film** (escenario fijado por scroll `700svh` a 60fps con curva cúbica monótona de Hermite, riel con ovillo SVG rotatorio e hilo rojo continuo SVG auto-dibujable), un **Simulador Interactivo 2D de Medidas de Alfombra** (`/simulador-medidas-alfombra/`), y **360 artículos SEO únicos** monetizados con Amazon Afiliados España (`charlielingan-21`) y USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Simulador Interactivo 2D (`/simulador-medidas-alfombra/` y Home `#simulador`):** plano arquitectónico cenital SVG a escala que calcula la medida comercial exacta en centímetros (`cm`) y pies (`ft`) según estancia, mueble principal, distribución, estilo decorativo, tono de suelo, mascotas, niños, suelo radiante (TOG) y lavado en lavadora.
- **360 Artículos Únicos (0% Canibalización · 8 Clusters × 45 artículos):**
  - **180 artículos transaccionales** (`16 top-ranking`, `82 single-product`, `42 product-type`, `16 brand`, `24 vs-comparison`) con mínimo estricto `1,100` palabras (`1,200–1,800` objetivo), tablas comparativas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **180 artículos informativos** basados en tendencias reales de búsqueda en español (medidas, tendencias 2026–2027, combinación de colores sofá/suelo, limpieza de manchas, mascotas, suelo radiante TOG, acústica y seguridad infantil) con mínimo estricto `850` palabras (`900–1,300` objetivo) y `0` imágenes.
- **Imágenes WebP (`< 100 KB`, tope estricto `20`):** `scripts/generate-image.mjs` configurado para `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`, `sharp < 100 KB` (`840×560`) y control anti-similitud en `data/used-image-prompts.json` exclusivamente para los 20 artículos transaccionales estrella de la Ola Inicial.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **72 artículos activos el Día 1 (20%, 9 por cluster)** + **288 artículos en bóveda (80%)** liberándose automáticamente a ritmo diario uniforme (`2–3/día`, `72/mes` = `20%` mensual) durante `120 días` (`2026-12-31` a `2027-04-29`) en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms`):** conectado a Supabase (`mialfombra-chat`, `mialfombra_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario ISR de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 360 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica integral (360 artículos, WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
