#!/usr/bin/env node
/**
 * Validates data/seo-plan.json against anti-cannibalization, volume, vault calendar & image cap rules.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const VALID_CLUSTERS = new Set([
  "alfombras-lavables",
  "alfombras-salon-modernas",
  "alfombras-dormitorio-pelo-largo",
  "alfombras-persas-vintage",
  "alfombras-infantiles-juego",
  "alfombras-exterior-oficina",
  "bases-antideslizantes-fijacion",
  "limpieza-cuidado-alfombras",
]);

const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);

if (plan.length !== 360) errors.push(`Expected 360 entries, got ${plan.length}`);

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
const imgs = plan.filter((p) => p.requiresImage === true);
const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");

if (tx.length !== 180) errors.push(`Expected 180 transactional, got ${tx.length}`);
if (info.length !== 180) errors.push(`Expected 180 informational, got ${info.length}`);
if (imgs.length !== 20) errors.push(`Expected exactly 20 requiresImage=true, got ${imgs.length}`);
if (indexed.length !== 72) errors.push(`Expected 72 indexed (20%), got ${indexed.length}`);
if (vault.length !== 288) errors.push(`Expected 288 vault (80%), got ${vault.length}`);

const subtypeCounts = {};
const seenSlugs = new Map();
const seenKw = new Map();
const seenTitles = new Map();
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const clusterIndexed = {};
const clusterTotal = {};
const releaseCounts = {};

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

for (const item of plan) {
  if (!VALID_CLUSTERS.has(item.cluster)) {
    errors.push(`Invalid cluster ${item.cluster} in ${item.slug}`);
  }
  clusterTotal[item.cluster] = (clusterTotal[item.cluster] || 0) + 1;
  if (item.seoStatus === "indexed") {
    clusterIndexed[item.cluster] = (clusterIndexed[item.cluster] || 0) + 1;
  }
  releaseCounts[item.releaseAt] = (releaseCounts[item.releaseAt] || 0) + 1;

  if (seenSlugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  seenSlugs.set(item.slug, true);

  const nk = norm(item.primaryKeyword);
  if (seenKw.has(nk)) errors.push(`Duplicate primaryKeyword "${item.primaryKeyword}" (${item.slug} vs ${seenKw.get(nk)})`);
  seenKw.set(nk, item.slug);

  const nt = norm(item.title);
  if (seenTitles.has(nt)) errors.push(`Duplicate title "${item.title}" (${item.slug} vs ${seenTitles.get(nt)})`);
  seenTitles.set(nt, item.slug);

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype in ${item.slug}: ${item.transactionalSubtype}`);
    }
    subtypeCounts[item.transactionalSubtype] = (subtypeCounts[item.transactionalSubtype] || 0) + 1;
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length === 0) {
      errors.push(`Missing amazonBrandsModels in ${item.slug}`);
    }
    if (item.minWords !== 1100) errors.push(`Expected minWords=1100 in ${item.slug}`);
  } else {
    if (item.transactionalSubtype !== null) errors.push(`Info article ${item.slug} must have transactionalSubtype=null`);
    if (item.requiresImage) errors.push(`Info article ${item.slug} MUST NOT require image`);
    if (item.minWords !== 850) errors.push(`Expected minWords=850 in ${item.slug}`);
  }

  if (item.requiresImage) {
    if (item.type !== "transactional") errors.push(`Non-transactional requiresImage: ${item.slug}`);
    if (item.seoStatus !== "indexed") errors.push(`requiresImage item ${item.slug} MUST be indexed Day 1`);
    if (!item.uniqueVisualBrief || item.uniqueVisualBrief.length < 30) {
      errors.push(`Missing/short uniqueVisualBrief for ${item.slug}`);
    }
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`${item.slug} links to non-existent slug ${rel}`);
    } else if (target.releaseAt > item.releaseAt) {
      errors.push(`FUTURE LINK VIOLATION: ${item.slug} (${item.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

for (const c of VALID_CLUSTERS) {
  if ((clusterIndexed[c] || 0) < 3) {
    errors.push(`Cluster ${c} has fewer than 3 Day-1 indexed articles (${clusterIndexed[c] || 0})`);
  }
}

const vaultDates = Object.entries(releaseCounts)
  .filter(([d]) => d > "2026-12-30")
  .sort((a, b) => a[0].localeCompare(b[0]));
const maxPerDay = vaultDates.reduce((m, [, v]) => Math.max(m, v), 0);
if (maxPerDay > 4) errors.push(`Spike detected in vault release calendar: max ${maxPerDay} in one day`);

console.log("=== SEO PLAN AUDIT (MiAlfombra.top) ===");
console.log(`Total: ${plan.length} | TX: ${tx.length} | INFO: ${info.length} | Images: ${imgs.length}`);
console.log(`Day-1 Indexed: ${indexed.length} | Vault: ${vault.length} | Vault days: ${vaultDates.length} (max/day: ${maxPerDay})`);
console.log("Subtypes:", subtypeCounts);
console.log("Day-1 by cluster:", clusterIndexed);
console.log("Total by cluster:", clusterTotal);

if (errors.length > 0) {
  console.error(`\nFAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 30)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
