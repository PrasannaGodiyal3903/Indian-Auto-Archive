const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

async function buildSheet(items, outDir, prefix) {
  fs.mkdirSync(outDir, { recursive: true });
  items.sort((a, b) => a.label.localeCompare(b.label));
  const COLS = 4, ROWS = 4, PER = 16, TW = 440, TH = 280, LH = 42, PAD = 12;
  const W = COLS * (TW + PAD) + PAD, H = ROWS * (TH + LH + PAD) + PAD;
  for (let s = 0; s < Math.ceil(items.length / PER); s++) {
    const slice = items.slice(s * PER, (s + 1) * PER);
    const composites = [];
    for (let i = 0; i < slice.length; i++) {
      const item = slice[i];
      const x = PAD + (i % COLS) * (TW + PAD), y = PAD + Math.floor(i / COLS) * (TH + LH + PAD);
      try {
        const thumb = await sharp(item.file).rotate().resize(TW, TH, { fit: "cover", position: "center" }).jpeg({ quality: 80 }).toBuffer();
        composites.push({ input: thumb, left: x, top: y });
        const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const svg = `<svg width="${TW}" height="${LH}"><rect width="${TW}" height="${LH}" fill="#17191d"/><text x="8" y="16" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#f7f5f0">${esc(s*PER+i+1+". "+item.label)} (${esc(item.dims)})</text><text x="8" y="33" font-family="Arial,sans-serif" font-size="11" fill="#c2c4c8">${esc(item.title)}</text></svg>`;
        composites.push({ input: Buffer.from(svg), left: x, top: y + TH });
      } catch (e) { console.log("skip", item.label, e.message); }
    }
    const out = path.join(outDir, `${prefix}-${s + 1}.jpg`);
    await sharp({ create: { width: W, height: H, channels: 3, background: { r: 10, g: 11, b: 13 } } }).composite(composites).jpeg({ quality: 82 }).toFile(out);
    console.log("Wrote", out, `(${slice.length})`);
  }
}

(async () => {
  const load = (p) => fs.existsSync(p) ? Object.values(JSON.parse(fs.readFileSync(p, "utf8"))).filter((r) => r.downloadResult === "ok" && r.savedFile && fs.existsSync(r.savedFile)).map((r) => ({ label: `${r.brand} ${r.model}`, dims: `${r.bestCandidate?.width}x${r.bestCandidate?.height}`, title: (r.bestCandidate?.title || "").replace(/^File:/, "").slice(0, 50), file: r.savedFile })) : [];
  await buildSheet(load(".qa/b4-exteriors.json"), ".qa/review_sheets_b4", "ext4");
  await buildSheet(load(".qa/b4-interiors.json"), ".qa/review_sheets_b4", "int4");
})();
