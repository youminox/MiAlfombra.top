#!/usr/bin/env node
/**
 * Vault CLI Manager for MiAlfombra.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const cmd = process.argv[2] || "status";
const todayIso = new Date().toISOString().slice(0, 10);
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

if (cmd === "status") {
  const active = plan.filter((p) => p.seoStatus === "indexed" || p.releaseAt <= todayIso);
  const vault = plan.filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso);
  const byMonth = {};
  for (const v of vault) {
    const ym = v.releaseAt.slice(0, 7);
    byMonth[ym] = (byMonth[ym] || 0) + 1;
  }
  const completed = plan.filter((p) => p.status === "completed").length;
  console.log(`=== VAULT STATUS (${todayIso}) ===`);
  console.log(`Total plan: ${plan.length} | Authored completed: ${completed}`);
  console.log(`Active & indexable today: ${active.length} (${((active.length / plan.length) * 100).toFixed(1)}%)`);
  console.log(`Scheduled in vault: ${vault.length} (${((vault.length / plan.length) * 100).toFixed(1)}%)`);
  console.log("Monthly vault release schedule:", byMonth);
  process.exit(0);
}

if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx >= 0 ? Math.max(1, Number(process.argv[idx + 1]) || 0) : 5;
  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const c of candidates) {
    c.seoStatus = "indexed";
    c.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${c.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  const lines = plan.map((p) => JSON.stringify(p));
  fs.writeFileSync(PLAN_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
  if (fs.existsSync(INDEX_PATH)) {
    const idxData = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    const releasedSet = new Set(candidates.map((c) => c.slug));
    for (const row of idxData) {
      if (releasedSet.has(row.slug)) {
        row.seoStatus = "indexed";
        row.releaseAt = todayIso;
        row.updatedAt = todayIso;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(idxData, null, 2) + "\n", "utf8");
  }
  console.log(`Released ${candidates.length} vault articles to active/indexed (${todayIso}).`);
  process.exit(0);
}

console.log("Usage: node scripts/manage_vault.mjs status | release --count N");
