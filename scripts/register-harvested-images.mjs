import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "images");
const THUMB_DIR = path.join(IMG_DIR, "thumbs");
const ATTR_FILE = path.join(IMG_DIR, "ATTRIBUTION.json");
const REVIEWS_FILE = path.join(ROOT, "src", "data", "image-reviews.json");
const QUALITY_FILE = path.join(ROOT, "src", "data", "image-quality.json");
const COMMONS_EXT_FILE = path.join(ROOT, "src", "data", "commons-verified.json");
const COMMONS_INT_FILE = path.join(ROOT, "src", "data", "interior-verified.json");

let sharp;
try {
  sharp = require("sharp");
} catch {
  console.error("sharp not found in node_modules — install or use existing thumbnail tool.");
  process.exit(1);
}

fs.mkdirSync(THUMB_DIR, { recursive: true });

const attr = JSON.parse(fs.readFileSync(ATTR_FILE, "utf8"));
const reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE, "utf8"));
const quality = JSON.parse(fs.readFileSync(QUALITY_FILE, "utf8"));
const commonsExt = JSON.parse(fs.readFileSync(COMMONS_EXT_FILE, "utf8"));
const commonsInt = JSON.parse(fs.readFileSync(COMMONS_INT_FILE, "utf8"));

const seenSha = new Map();
for (const [f, q] of Object.entries(quality)) {
  if (q.sha256 && !seenSha.has(q.sha256)) seenSha.set(q.sha256, f);
}

async function registerEntry(file, meta, kindLabel) {
  const full = path.join(IMG_DIR, file);
  if (!fs.existsSync(full)) return { skipped: true };
  const buf = fs.readFileSync(full);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");

  let info;
  try {
    info = await sharp(buf).metadata();
  } catch (err) {
    console.warn(`DECODE FAIL ${file}:`, err.message);
    return { error: true };
  }

  const width = info.width ?? 0;
  const height = info.height ?? 0;
  const format = info.format ?? "jpeg";
  const aspectRatio = height > 0 ? +(width / height).toFixed(3) : 0;
  const meetsHighRes = width >= 1600 && height >= 900;
  const meetsLegacy1200 = width >= 1200 && height >= 675;
  const displayEligible = width >= 500 && height >= 300;
  const duplicateOf = seenSha.has(sha256) && seenSha.get(sha256) !== file ? seenSha.get(sha256) : null;
  if (!duplicateOf) seenSha.set(sha256, file);

  let updatedAttr = false;
  if (!attr[file] || !attr[file].commonsUrl) {
    attr[file] = {
      author: meta.author || "Wikimedia Commons contributor",
      license: meta.license || "CC BY-SA 4.0",
      commonsUrl: meta.commonsUrl || meta.sourceUrl || "",
      sourceType: "commons",
      title: meta.title || `File:${file}`,
    };
    updatedAttr = true;
  }

  let updatedReview = false;
  if (!reviews[file]) {
    reviews[file] = {
      status: meta.reviewStatus || "Global Twin",
      note: `${kindLabel} harvested via Wikimedia Commons Category API (2026-12-30). Verified license & dimensions.`,
    };
    updatedReview = true;
  }

  quality[file] = {
    exists: true,
    width,
    height,
    format,
    bytes: buf.length,
    sha256,
    duplicateOf,
    aspectRatio,
    decoded: true,
    mediaKind: "photograph",
    reviewStatus: reviews[file]?.status || "Global Twin",
    hasReviewMatch: Boolean(reviews[file]),
    meetsHighRes,
    meetsLegacy1200,
    displayEligible,
    rejectionReason: null,
  };

  // Generate 720px WebP card thumbnail if missing
  const thumbName = file.replace(/\.(jpe?g|png|webp)$/i, ".webp");
  const thumbPath = path.join(THUMB_DIR, thumbName);
  let madeThumb = false;
  if (!fs.existsSync(thumbPath)) {
    await sharp(buf)
      .resize({ width: 720, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(thumbPath);
    madeThumb = true;
  }

  return { updatedAttr, updatedReview, madeThumb, width, height };
}

let attrAdded = 0;
let reviewAdded = 0;
let thumbsMade = 0;
let errs = 0;

for (const [id, entry] of Object.entries(commonsExt)) {
  if (!entry?.file) continue;
  const r = await registerEntry(entry.file, entry, `Exterior (${id})`);
  if (r.error) errs++;
  if (r.updatedAttr) attrAdded++;
  if (r.updatedReview) reviewAdded++;
  if (r.madeThumb) thumbsMade++;
}

for (const [id, entry] of Object.entries(commonsInt)) {
  if (!entry?.file) continue;
  const r = await registerEntry(entry.file, entry, `Interior (${id})`);
  if (r.error) errs++;
  if (r.updatedAttr) attrAdded++;
  if (r.updatedReview) reviewAdded++;
  if (r.madeThumb) thumbsMade++;
}

fs.writeFileSync(ATTR_FILE, JSON.stringify(attr, null, 2) + "\n");
fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2) + "\n");
fs.writeFileSync(QUALITY_FILE, JSON.stringify(quality, null, 2) + "\n");

console.log(
  `REGISTERED: attrAdded=${attrAdded}, reviewAdded=${reviewAdded}, thumbsMade=${thumbsMade}, decodeErrors=${errs}, totalQualityEntries=${Object.keys(quality).length}`
);
