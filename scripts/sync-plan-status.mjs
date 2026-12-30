#!/usr/bin/env node
/**
 * Syncs status ("completed" vs "pending") in data/seo-plan.json based on existing JSON files in src/content/articles/.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
let completed = 0;
let pending = 0;
for (const item of plan) {
  const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (fs.existsSync(fp)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
    pending++;
  }
}

const lines = plan.map((p) => JSON.stringify(p));
fs.writeFileSync(PLAN_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
console.log(`Plan status synced: ${completed} completed / ${pending} pending (total ${plan.length}).`);
