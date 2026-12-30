const fs = require("fs"), sharp = require("sharp");
const root = process.argv[2] || ".qa/tata-refresh";
(async () => {
  const entries = JSON.parse(fs.readFileSync(root + "/extract.json", "utf8"));
  for (const model of [...new Set(entries.map(e => e.model))]) {
    const list = entries.filter(e => e.model === model);
    for (let start = 0; start < list.length; start += 24) {
      const batch = list.slice(start, start + 24), layers = [];
      for (let i = 0; i < batch.length; i++) {
        const e = batch[i], x = i % 4 * 260, y = Math.floor(i / 4) * 170;
        const image = await sharp(root + "/" + e.file).resize(254, 142, {fit:"contain", background:"#eee"}).png().toBuffer();
        const label = Buffer.from(`<svg width="254" height="24"><text x="4" y="17" font-size="13" fill="black">${e.file}</text></svg>`);
        layers.push({input:image,left:x,top:y},{input:label,left:x,top:y+142});
      }
      await sharp({create:{width:1040,height:1020,channels:3,background:"#ddd"}}).composite(layers).png().toFile(`${root}/${model}-sheet-${start}.png`);
    }
    console.log(model, list.length);
  }
})();
