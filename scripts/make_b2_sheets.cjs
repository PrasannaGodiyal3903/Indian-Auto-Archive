const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const OUT_DIR = ".qa/review_sheets_b2";
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const b2 = JSON.parse(fs.readFileSync(".qa/commons-research-batch2.json", "utf8"));
  const items = [];
  for (const [id, rec] of Object.entries(b2)) {
    if (rec.downloadResult === "ok" && rec.savedFile && fs.existsSync(rec.savedFile)) {
      const bc = rec.bestCandidate || {};
      items.push({
        id,
        label: `${rec.brand} ${rec.model}`,
        title: (bc.title || "").replace(/^File:/, "").slice(0, 52),
        dims: `${bc.width || "?"}x${bc.height || "?"}`,
        file: rec.savedFile,
      });
    }
  }
  items.sort((a, b) => a.label.localeCompare(b.label));
  console.log(`Generating Batch 2 contact sheets for ${items.length} candidates...`);

  const COLS = 4, ROWS = 4, PER = 16, TW = 440, TH = 280, LH = 42, PAD = 12;
  const W = COLS * (TW + PAD) + PAD;
  const H = ROWS * (TH + LH + PAD) + PAD;

  for (let s = 0; s < Math.ceil(items.length / PER); s++) {
    const slice = items.slice(s * PER, (s + 1) * PER);
    const composites = [];
    for (let i = 0; i < slice.length; i++) {
      const item = slice[i];
      const x = PAD + (i % COLS) * (TW + PAD);
      const y = PAD + Math.floor(i / COLS) * (TH + LH + PAD);
      try {
        const thumb = await sharp(item.file).rotate().resize(TW, TH, { fit: "cover", position: "center" }).jpeg({ quality: 80 }).toBuffer();
        composites.push({ input: thumb, left: x, top: y });
        const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const svg = `<svg width="${TW}" height="${LH}">
          <rect width="${TW}" height="${LH}" fill="#17191d"/>
          <text x="8" y="16" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#f7f5f0">${esc(s * PER + i + 1 + ". " + item.label)} (${esc(item.dims)})</text>
          <text x="8" y="33" font-family="Arial,sans-serif" font-size="11" fill="#c2c4c8">${esc(item.title)}</text>
        </svg>`;
        composites.push({ input: Buffer.from(svg), left: x, top: y + TH });
      } catch (err) {
        console.log(`  skip ${item.label}: ${err.message}`);
      }
    }
    const outPath = path.join(OUT_DIR, `b2-sheet-${s + 1}.jpg`);
    await sharp({ create: { width: W, height: H, channels: 3, background: { r: 10, g: 11, b: 13 } } }).composite(composites).jpeg({ quality: 84 }).toFile(outPath);
    console.log(`  Wrote ${outPath} (${slice.length} vehicles)`);
  }
})();
