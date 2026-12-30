#!/usr/bin/env node
/**
 * Validates authored article JSONs in src/content/articles/*.json against strict SEO & word-count rules.
 * Usage:
 *   node scripts/validate-articles.mjs
 *   node scripts/validate-articles.mjs --require-all
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const requireAll = process.argv.includes("--require-all");

const FORBIDDEN_CLICHES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "ya seas un experto o un principiante",
  "en conclusión",
  "es crucial destacar que",
];

function extractAllText(a) {
  const parts = [];
  if (a.title) parts.push(a.title);
  if (a.directAnswer) parts.push(a.directAnswer);
  if (a.comparisonTable) {
    parts.push(...(a.comparisonTable.headers || []));
    for (const r of a.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of a.products || []) {
    parts.push(
      p.name,
      p.bestFor,
      p.analysis,
      ...(p.keySpecs || []),
      ...(p.pros || []),
      ...(p.cons || [])
    );
  }
  for (const s of a.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  if (a.buyersGuide) parts.push(a.buyersGuide.heading, ...(a.buyersGuide.paragraphs || []));
  for (const f of a.faqs || []) parts.push(f.question, f.answer);
  return parts
    .filter(Boolean)
    .join(" ")
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planMap = new Map(plan.map((p) => [p.slug, p]));
const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const errors = [];
let txOk = 0;
let infoOk = 0;
let minTxWords = Infinity;
let minInfoWords = Infinity;

if (requireAll && files.length !== plan.length) {
  errors.push(`Expected ${plan.length} articles on disk, found ${files.length}`);
}

for (const file of files) {
  const fp = path.join(ARTICLES_DIR, file);
  let art;
  try {
    art = JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch (e) {
    errors.push(`Invalid JSON in ${file}: ${e.message}`);
    continue;
  }

  const p = planMap.get(art.slug);
  if (!p) {
    errors.push(`Article ${file} has slug "${art.slug}" not in data/seo-plan.json`);
    continue;
  }

  const text = extractAllText(art);
  const words = text ? text.split(" ").length : 0;
  const minReq = p.type === "transactional" ? 1100 : 850;
  if (words < minReq) {
    errors.push(`${art.slug} (${p.type}): ${words} words (< ${minReq} min)`);
  }
  if (p.type === "transactional") {
    minTxWords = Math.min(minTxWords, words);
    if (words >= minReq) txOk++;
  } else {
    minInfoWords = Math.min(minInfoWords, words);
    if (words >= minReq) infoOk++;
  }

  const lower = text.toLowerCase();
  for (const cliche of FORBIDDEN_CLICHES) {
    if (lower.includes(cliche)) {
      errors.push(`${art.slug}: contains forbidden AI cliché "${cliche}"`);
    }
  }

  if (!art.directAnswer || art.directAnswer.length < 120) {
    errors.push(`${art.slug}: missing or too short directAnswer`);
  }
  if (!Array.isArray(art.sections) || art.sections.length < 4) {
    errors.push(`${art.slug}: needs >= 4 sections, found ${art.sections?.length || 0}`);
  }
  const hasTable =
    (art.comparisonTable?.rows?.length || 0) > 0 ||
    (art.sections || []).some((s) => (s.table?.rows?.length || 0) > 0);
  if (!hasTable) errors.push(`${art.slug}: missing HTML table data`);
  if (!Array.isArray(art.products) || art.products.length < 1) {
    errors.push(`${art.slug}: needs >= 1 Amazon product recommendation`);
  }
  if (!Array.isArray(art.faqs) || art.faqs.length < 3) {
    errors.push(`${art.slug}: needs >= 3 FAQs`);
  }
  if (p.type === "informational" && (art.requiresImage || art.image)) {
    errors.push(`${art.slug}: informational article MUST NOT have an image`);
  }
  if (p.type === "transactional" && !p.requiresImage && art.requiresImage) {
    errors.push(`${art.slug}: non-image transactional item MUST have requiresImage=false`);
  }
  for (const rel of art.relatedSlugs || []) {
    const target = planMap.get(rel);
    if (!target) {
      errors.push(`${art.slug}: relatedSlug "${rel}" does not exist in plan`);
    } else if (target.releaseAt > p.releaseAt) {
      errors.push(`${art.slug}: relatedSlug "${rel}" releases later (${target.releaseAt} > ${p.releaseAt})`);
    }
  }
}

console.log("=== ARTICLES VALIDATION (MiAlfombra.top) ===");
console.log(
  `Files: ${files.length}/${plan.length} | TX valid: ${txOk} (min ${Number.isFinite(minTxWords) ? minTxWords : 0}w) | INFO valid: ${infoOk} (min ${Number.isFinite(minInfoWords) ? minInfoWords : 0}w)`
);
if (errors.length > 0) {
  console.error(`\nFAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("ALL ARTICLES PASSED VALIDATION (0 errors).");
