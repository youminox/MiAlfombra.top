#!/usr/bin/env node
/**
 * Builds lightweight data/article-index.json from src/content/articles/*.json
 * so server-only listings/sitemaps never parse all full article bodies on every render.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const cleanImg = art.image ? String(art.image).replace(/^\/+/, "") : "";
  const absImg = cleanImg ? path.join(PUBLIC_DIR, cleanImg) : "";
  const validImg =
    art.type === "transactional" &&
    art.requiresImage &&
    cleanImg &&
    fs.existsSync(absImg) &&
    fs.statSync(absImg).size < 100 * 1024;

  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.type === "transactional" ? art.transactionalSubtype : null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: art.wordCount || 0,
    requiresImage: Boolean(art.requiresImage && validImg),
    image: validImg ? art.image : null,
    imageWidth: validImg ? art.imageWidth || 840 : null,
    imageHeight: validImg ? art.imageHeight || 560 : null,
    imageAlt: validImg ? art.imageAlt || art.title : null,
    readTime: art.readTime || `${Math.max(4, Math.ceil((art.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: art.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries (${index.filter((i) => i.image).length} with valid local WebP).`);
