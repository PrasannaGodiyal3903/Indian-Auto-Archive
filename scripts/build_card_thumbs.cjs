/**
 * Generates fast 720px-wide WebP card thumbnails in public/images/thumbs/
 * so /explore, /manufacturers, and homepage tiles stop transferring 90MB of raw 2400px JPEGs.
 * Full-resolution originals stay untouched in public/images/ for Detail Hero & Full-Screen Lightbox!
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC_DIR = path.join(process.cwd(), "public/images");
const OUT_DIR = path.join(SRC_DIR, "thumbs");
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const files = fs.readdirSync(SRC_DIR).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  let created = 0, skipped = 0, srcTotal = 0, outTotal = 0;

  for (const f of files) {
    const srcPath = path.join(SRC_DIR, f);
    const outName = f.replace(/\.(jpg|jpeg|png|webp)$/i, ".webp");
    const outPath = path.join(OUT_DIR, outName);
    srcTotal += fs.statSync(srcPath).size;
    if (fs.existsSync(outPath)) {
      outTotal += fs.statSync(outPath).size;
      skipped++;
      continue;
    }
    try {
      await sharp(srcPath)
        .rotate()
        .resize({ width: 720, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(outPath);
      outTotal += fs.statSync(outPath).size;
      created++;
    } catch (e) {
      console.log("skip", f, e.message);
    }
  }
  console.log(JSON.stringify({
    totalFiles: files.length,
    created,
    skipped,
    originalsMB: (srcTotal / 1048576).toFixed(1),
    thumbnailsMB: (outTotal / 1048576).toFixed(1),
    reductionPct: `${Math.round((1 - outTotal / Math.max(srcTotal, 1)) * 100)}%`,
  }, null, 2));
})();
