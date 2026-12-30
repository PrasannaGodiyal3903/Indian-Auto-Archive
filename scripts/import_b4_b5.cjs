/**
 * Imports approved Batch 4 exteriors (+ Mercedes-Benz GLC Electric from Batch 3)
 * and approved Batch 4 + Batch 5 interiors/technology photos into public/images/,
 * updating ATTRIBUTION.json, image-reviews.json, commons-verified.json, and interior-verified.json.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const IMG_DIR = path.join(process.cwd(), "public/images");
const load = (p, fb = {}) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : fb);

async function optimizeWrite(src, outFile, minW = 1600, minH = 900) {
  const meta = await sharp(src).metadata();
  await sharp(src).stats();
  const w = meta.width || 0, h = meta.height || 0;
  if (w < minW || h < minH) return null;
  const outPath = path.join(IMG_DIR, outFile);
  let pipe = sharp(src).rotate();
  if (w > 2400 && Math.round((2400 * h) / w) >= minH) pipe = pipe.resize({ width: 2400, withoutEnlargement: true });
  await pipe.jpeg({ quality: 87, mozjpeg: true }).toFile(outPath);
  const fm = await sharp(outPath).metadata();
  return { w: fm.width || 0, h: fm.height || 0, sw: w, sh: h, bytes: fs.statSync(outPath).size };
}

(async () => {
  const attr = load("public/images/ATTRIBUTION.json");
  const reviews = load("src/data/image-reviews.json");
  const cv = load("src/data/commons-verified.json");
  const iv = load("src/data/interior-verified.json");

  const b3 = load(".qa/commons-research-batch3.json");
  const b4e = load(".qa/b4-exteriors.json");
  const v4e = load(".qa/b4-ext-verdicts.json");
  const b4i = load(".qa/b4-interiors.json");
  const v4i = load(".qa/b4-int-verdicts.json");
  const b5i = load(".qa/b5-interiors.json");
  const v5i = load(".qa/b5-int-verdicts.json");

  let extImported = 0, intImported = 0;

  // 1. Batch 4 approved exteriors
  for (const [vid, verdict] of Object.entries(v4e)) {
    if (verdict.verdict !== "approve") continue;
    const rec = b4e[vid];
    if (!rec?.savedFile || !fs.existsSync(rec.savedFile)) continue;
    const cand = rec.bestCandidate;
    const outFile = `${vid.replace(/^veh-/, "")}-ext-hi.jpg`;
    try {
      const info = await optimizeWrite(rec.savedFile, outFile, 1600, 900);
      if (!info) continue;
      const author = cand.artist || "Wikimedia Commons contributor";
      const commonsUrl = cand.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(cand.title.replace(/ /g, "_"))}`;
      attr[outFile] = { title: cand.title, author, license: cand.license, commonsUrl, originalUrl: cand.url, bytes: info.bytes, sourceWidth: info.sw, sourceHeight: info.sh };
      const revStatus = verdict.status === "Verified Exact Match" ? "Exact Match" : "Global Twin";
      reviews[outFile] = { status: revStatus, generation: `${rec.brand} ${rec.model} (${verdict.status})`, identifiers: verdict.note, evidence: `${verdict.note}. Source: Wikimedia Commons (${cand.title}).`, reference: commonsUrl, author, license: cand.license };
      cv[vid] = { file: outFile, status: verdict.status, reviewStatus: revStatus, viewType: verdict.view || "Front Three-Quarter", caption: `${rec.brand} ${rec.model} exterior photograph (${verdict.status})`, author, license: cand.license, commonsUrl, originalUrl: cand.url, title: cand.title, width: info.w, height: info.h, sourceWidth: info.sw, sourceHeight: info.sh, mediaKind: "Photograph", note: verdict.note };
      extImported++;
      console.log(`[EXT] ${rec.brand} ${rec.model} -> ${outFile} (${info.w}x${info.h})`);
    } catch (e) { console.log(`[EXT FAIL] ${vid}:`, e.message); }
  }

  // 2. Mercedes-Benz GLC Electric (verified Nov 2026 India launch) from Batch 3 saved file
  const glcRec = b3["veh-mercedes-benz-glc"];
  if (glcRec?.savedFile && fs.existsSync(glcRec.savedFile)) {
    const outFile = "mercedes-benz-glc-electric-ext-hi.jpg";
    const info = await optimizeWrite(glcRec.savedFile, outFile, 1600, 900);
    if (info) {
      const c = glcRec.bestCandidate;
      const author = c.artist || "Wikimedia Commons contributor";
      const commonsUrl = c.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(c.title.replace(/ /g, "_"))}`;
      attr[outFile] = { title: c.title, author, license: c.license, commonsUrl, originalUrl: c.url, bytes: info.bytes, sourceWidth: info.sw, sourceHeight: info.sh };
      reviews[outFile] = { status: "Global Twin", generation: "Mercedes-Benz GLC Electric (IAA 2025)", identifiers: "EQ Technology GLC rear/3-4", evidence: "Matches November 2026 India-launched GLC 400 4MATIC Electric.", reference: commonsUrl, author, license: c.license };
      cv["veh-mercedes-benz-glc-electric"] = { file: outFile, status: "Verified Global Twin", reviewStatus: "Global Twin", viewType: "Rear Three-Quarter", caption: "Mercedes-Benz GLC Electric exterior photograph (Verified Global Twin)", author, license: c.license, commonsUrl, originalUrl: c.url, title: c.title, width: info.w, height: info.h, sourceWidth: info.sw, sourceHeight: info.sh, mediaKind: "Photograph", note: "IAA 2025 production GLC with EQ Technology" };
      extImported++;
      console.log(`[EXT] Mercedes-Benz GLC Electric -> ${outFile} (${info.w}x${info.h})`);
    }
  }

  // 3. Approved Batch 4 & Batch 5 interiors / technology
  for (const [data, verdicts] of [[b4i, v4i], [b5i, v5i]]) {
    for (const [vid, verdict] of Object.entries(verdicts)) {
      if (verdict.verdict !== "approve") continue;
      const rec = data[vid];
      if (!rec?.savedFile || !fs.existsSync(rec.savedFile)) continue;
      const cand = rec.bestCandidate;
      const outFile = `${vid.replace(/^veh-/, "")}-interior-hi.jpg`;
      try {
        const info = await optimizeWrite(rec.savedFile, outFile, 1200, 720);
        if (!info) continue;
        const author = cand.artist || "Wikimedia Commons contributor";
        const commonsUrl = cand.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(cand.title.replace(/ /g, "_"))}`;
        attr[outFile] = { title: cand.title, author, license: cand.license, commonsUrl, originalUrl: cand.url, bytes: info.bytes, sourceWidth: info.sw, sourceHeight: info.sh };
        reviews[outFile] = { status: "Global Twin", generation: `${rec.brand} ${rec.model} (${verdict.galleryCategory || "Interior"})`, identifiers: verdict.note, evidence: `${verdict.note}. Source: Wikimedia Commons (${cand.title}).`, reference: commonsUrl, author, license: cand.license };
        iv[vid] = { file: outFile, viewType: verdict.view || "Dashboard", galleryCategory: verdict.galleryCategory || "Interior", caption: `${rec.brand} ${rec.model} ${verdict.note}`, author, license: cand.license, commonsUrl, width: info.w, height: info.h };
        intImported++;
        console.log(`[INT] ${rec.brand} ${rec.model} -> ${outFile} (${info.w}x${info.h}, ${verdict.galleryCategory || "Interior"})`);
      } catch (e) { console.log(`[INT FAIL] ${vid}:`, e.message); }
    }
  }

  fs.writeFileSync("public/images/ATTRIBUTION.json", JSON.stringify(attr, null, 2) + "\n");
  fs.writeFileSync("src/data/image-reviews.json", JSON.stringify(reviews, null, 2) + "\n");
  fs.writeFileSync("src/data/commons-verified.json", JSON.stringify(cv, null, 2) + "\n");
  fs.writeFileSync("src/data/interior-verified.json", JSON.stringify(iv, null, 2) + "\n");
  console.log(`\nDONE: +${extImported} exteriors (total cv=${Object.keys(cv).length}), +${intImported} interiors (total iv=${Object.keys(iv).length})`);
})();
