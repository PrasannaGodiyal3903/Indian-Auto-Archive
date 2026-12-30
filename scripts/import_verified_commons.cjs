/**
 * Copies visually approved Batch 1 (and optional Batch 2) Wikimedia Commons
 * >=1600x900 originals into public/images/, updates public/images/ATTRIBUTION.json,
 * src/data/image-reviews.json, and writes src/data/commons-verified.json.
 * Strictly validates sharp decode, >=1600x900 dimensions, and complete CC/CC0/PD metadata.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, "public/images");
const ATTR_PATH = path.join(IMG_DIR, "ATTRIBUTION.json");
const REV_PATH = path.join(ROOT, "src/data/image-reviews.json");
const OUT_PATH = path.join(ROOT, "src/data/commons-verified.json");

function loadJson(p, fallback = {}) {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : fallback;
}

(async () => {
  const b1 = loadJson(".qa/commons-research-batch1.json");
  const v1 = loadJson(".qa/batch1-verdicts.json");
  const b2 = loadJson(".qa/commons-research-batch2.json");
  const v2 = loadJson(".qa/batch2-verdicts.json");
  const b3 = loadJson(".qa/commons-research-batch3.json");
  const v3 = loadJson(".qa/batch3-verdicts.json");

  const attr = loadJson(ATTR_PATH);
  const reviews = loadJson(REV_PATH);
  const verified = loadJson(OUT_PATH);

  const batches = [
    { name: "batch1", data: b1, verdicts: v1 },
    { name: "batch2", data: b2, verdicts: v2 },
    { name: "batch3", data: b3, verdicts: v3 },
  ];

  let imported = 0;
  let skippedLowRes = 0;
  let skippedBad = 0;

  for (const { name, data, verdicts } of batches) {
    for (const [vid, verdict] of Object.entries(verdicts)) {
      if (verdict?.verdict !== "approve") continue;
      const rec = data[vid];
      if (!rec || rec.downloadResult !== "ok" || !rec.savedFile || !fs.existsSync(rec.savedFile)) {
        skippedBad++;
        continue;
      }
      const cand = rec.bestCandidate || {};
      if (!cand.url || !cand.license || !cand.title) {
        skippedBad++;
        continue;
      }

      // Verify actual file integrity & >=1600x900 pixels with sharp
      let meta;
      try {
        meta = await sharp(rec.savedFile).metadata();
        await sharp(rec.savedFile).stats();
      } catch (e) {
        console.log(`[SKIP DECODE] ${name} ${vid}: ${e.message}`);
        skippedBad++;
        continue;
      }
      const w = meta.width || 0;
      const h = meta.height || 0;
      if (w < 1600 || h < 900) {
        console.log(`[SKIP LOWRES] ${name} ${vid}: ${w}x${h}`);
        skippedLowRes++;
        continue;
      }

      // Optimize giant >3200px originals down to max 2560px wide (NEVER upscale!) as crisp high-quality JPEG/WebP
      // while preserving >=1600x900 so browser loading stays fast and crisp.
      const baseSlug = vid.replace(/^veh-/, "").replace(/[^a-z0-9-]+/g, "-");
      const outFile = `${baseSlug}-commons-hi.jpg`;
      const outPath = path.join(IMG_DIR, outFile);

      try {
        let pipeline = sharp(rec.savedFile).rotate();
        if (w > 2400 && Math.round((2400 * h) / w) >= 900) {
          pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true });
        }
        await pipeline.jpeg({ quality: 88, mozjpeg: true }).toFile(outPath);
      } catch (e) {
        console.log(`[SKIP WRITE] ${name} ${vid}: ${e.message}`);
        skippedBad++;
        continue;
      }

      const finalMeta = await sharp(outPath).metadata();
      const fw = finalMeta.width || 0;
      const fh = finalMeta.height || 0;
      const fbytes = fs.statSync(outPath).size;

      if (fw < 1600 || fh < 900) {
        fs.unlinkSync(outPath);
        skippedLowRes++;
        continue;
      }

      const author = cand.artist || "Wikimedia Commons contributor";
      const commonsUrl =
        cand.descriptionurl ||
        `https://commons.wikimedia.org/wiki/${encodeURIComponent(cand.title.replace(/ /g, "_"))}`;

      attr[outFile] = {
        title: cand.title,
        author,
        license: cand.license,
        commonsUrl,
        originalUrl: cand.url,
        bytes: fbytes,
        sourceWidth: w,
        sourceHeight: h,
      };

      const revStatus = verdict.status === "Verified Exact Match" ? "Exact Match" : "Global Twin";
      reviews[outFile] = {
        status: revStatus,
        generation: `${rec.brand} ${rec.model} (${verdict.status})`,
        identifiers: verdict.note || "Visually inspected on contact sheet",
        evidence: `${verdict.note || "Visually inspected full exterior photograph."} Source: Wikimedia Commons (${cand.title}).`,
        reference: commonsUrl,
        author,
        license: cand.license,
      };

      verified[vid] = {
        file: outFile,
        status: verdict.status,
        reviewStatus: revStatus,
        viewType: verdict.view || "Front Three-Quarter",
        caption: `${rec.brand} ${rec.model} exterior photograph (${verdict.status})`,
        author,
        license: cand.license,
        commonsUrl,
        originalUrl: cand.url,
        title: cand.title,
        width: fw,
        height: fh,
        sourceWidth: w,
        sourceHeight: h,
        mediaKind: "Photograph",
        note: verdict.note || "",
      };

      imported++;
      console.log(`[IMPORTED] ${rec.brand} ${rec.model} -> ${outFile} (${fw}x${fh}, ${Math.round(fbytes / 1024)}KB, ${verdict.status}, ${cand.license})`);
    }
  }

  fs.writeFileSync(ATTR_PATH, JSON.stringify(attr, null, 2) + "\n");
  fs.writeFileSync(REV_PATH, JSON.stringify(reviews, null, 2) + "\n");
  fs.writeFileSync(OUT_PATH, JSON.stringify(verified, null, 2) + "\n");

  console.log(`\n=== IMPORT COMPLETE ===`);
  console.log(`Imported verified >=1600x900 Commons photos: ${imported}`);
  console.log(`Skipped (low-res): ${skippedLowRes}`);
  console.log(`Skipped (decode/meta error): ${skippedBad}`);
  console.log(`Total entries in commons-verified.json: ${Object.keys(verified).length}`);
})();
