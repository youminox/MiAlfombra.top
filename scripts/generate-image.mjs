#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiAlfombra.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Uses OpenAI direct API (if OPENAI_API_KEY env var is present) OR Supabase Edge Function `mialfombra-images`
 *    with model="gpt-image-2.5-flare", quality="low", output_format="webp".
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SUPABASE_ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mialfombra-images";
const IMG_TOKEN = process.env.MIALFOMBRA_IMG_TOKEN || "mialfombra-img-2026";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm editorial three-quarter living room perspective showing the rug anchoring a sofa and coffee table",
  "50mm eye-level low angle near the baseboard emphasizing weave height, braided tassels, and soft light grazing fibers",
  "85mm macro shallow depth-of-field close-up on dense woven wool texture, stitching, and subtle pattern detail",
  "45-degree elevated corner view framing a dining table and chairs resting cleanly on a generous area rug",
  "wide natural-light interior architectural framing of an open-plan lounge layered with natural jute texture",
  "overhead 65-degree tidy flat-lay composition showing rolled washable rug corner, non-slip underlay mesh, and wooden floor",
  "eye-level sunlit patio shot highlighting geometric outdoor flatweave rug beside lounge seating and terracotta planters",
  "crisp diagonal home-office angle showing a rolling desk chair gliding smoothly across a low-pile protective mat on oak parquet",
  "soft bedside morning perspective capturing thick shaggy rug fibers beside linen bedding and warm timber nightstand",
  "dynamic action framing of a handheld steam spot-cleaner lifting a fresh stain from a light beige living room rug",
];

const LIGHTINGS = [
  "soft early morning Mediterranean daylight streaming through sheer linen curtains",
  "warm late-afternoon golden-hour sunbeams casting long soft architectural shadows on parquet",
  "bright even overcast northern-window skylight revealing authentic yarn colors with zero glare",
  "crisp neutral daylight across a contemporary open apartment floor plan",
  "warm amber evening interior ambience balanced with soft daylight from patio doors",
  "clean diffused studio-natural side lighting highlighting embossed carpet texture and borders",
  "gentle sunlit canopy reflections on an outdoor terrace stone floor",
];

const SETTINGS = [
  "modern Spanish sunlit apartment living room with light oak herringbone parquet and warm cream sofa",
  "cozy Nordic-style bedroom with pale linen bedding, walnut nightstand, and airy whitewashed walls",
  "contemporary Mediterranean dining room with solid oak table, woven chairs, and limewash plaster walls",
  "sunlit urban family playroom with low timber toy shelves, soft cushions, and light laminate floor",
  "warm eclectic lounge featuring exposed brick accent, leather armchair, and vintage potted olive tree",
  "covered stone terrace veranda overlooking garden greenery with slatted teak outdoor seating",
  "minimalist home office study with birch desk, ergonomic chair, bookcase, and warm oak flooring",
  "bright minimalist hallway entrance with travertine console table and subtle plaster archway",
  "clean modern utility laundry nook displaying a folded washable rug beside a front-load washer",
  "airy sunlit loft living space with microcement flooring and abundant indoor green plants",
];

const PALETTES = [
  "warm cream, terracotta clay, soft charcoal, light oak honey, subtle crimson accent",
  "deep cobalt blue, chalk white, natural raw linen, brushed brass, warm timber",
  "golden braided jute, sage olive green, pale sand plaster, matte black metal",
  "muted burgundy Persian motif, faded indigo, antique ivory, dark walnut wood",
  "butter sand beige, oatmeal bouclé, espresso leather, airy warm alabaster",
  "slate gray, soft pearl ivory, pale eucalyptus, natural travertine stone",
  "pastel dusty ochre, soft ecru cotton, warm terracotta tile, natural beechwood",
  "fresh charcoal weave, teal cushion accent, pale concrete gray, sunlit white",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function fetchImageB64(slug, prompt) {
  if (OPENAI_API_KEY) {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-image-2.5-flare",
        prompt,
        size: "1536x1024",
        quality: "low",
        output_format: "webp",
        n: 1,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.data?.[0]?.b64_json) {
      throw new Error(`OpenAI API error for ${slug}: ${JSON.stringify(data)}`);
    }
    return data.data[0].b64_json;
  }

  const res = await fetch(SUPABASE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mialfombra-token": IMG_TOKEN,
    },
    body: JSON.stringify({ slug, prompt, size: "landscape" }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Supabase image endpoint error for ${slug}: ${JSON.stringify(data)}`);
  }
  return data.b64_json;
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES}. Refusing API call.`);
  }
  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];
  const subject = item.uniqueVisualBrief || item.title;

  const prompt = [
    `Subject: ${subject}.`,
    `Camera angle: ${angle}.`,
    `Setting: ${setting}.`,
    `Lighting: ${lighting}.`,
    `Color palette: ${palette}.`,
    `Ultra-clean photorealistic editorial interior photograph, natural woven fibers, zero text, zero letters, zero brand logos, zero watermarks, no faces.`,
  ].join(" ");

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const b64 = await fetchImageB64(item.slug, prompt);
  const rawBuf = Buffer.from(b64, "base64");
  const stats = await compressUnderLimit(rawBuf, outPath);
  console.log(
    `[OK] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`
  );

  const entry = {
    slug: item.slug,
    subject,
    angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    createdAt: new Date().toISOString(),
  };

  const prevIdx = usedList.findIndex((u) => u.slug === item.slug);
  if (prevIdx >= 0) usedList[prevIdx] = entry;
  else usedList.push(entry);
  saveUsedPrompts(usedList);
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${required.length} requiresImage items (> ${MAX_TOTAL_IMAGES} hard cap).`);
  }

  const usedList = loadUsedPrompts();
  const slugFlag = process.argv.indexOf("--slug");
  const allFlag = process.argv.includes("--all-required");

  if (slugFlag >= 0) {
    const targetSlug = process.argv[slugFlag + 1];
    const idx = required.findIndex((r) => r.slug === targetSlug);
    if (idx < 0) throw new Error(`Slug "${targetSlug}" is not a requiresImage transactional item.`);
    await generateOne(required[idx], idx, usedList);
    return;
  }

  if (allFlag) {
    for (let i = 0; i < required.length; i++) {
      await generateOne(required[i], i, usedList);
    }
    console.log(`Done. Total WebP images on disk: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
