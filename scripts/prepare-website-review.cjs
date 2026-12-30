const fs = require("fs"), sharp = require("sharp");
const root = process.argv[2] || ".qa/website-review", out = root + "/eligible";
fs.mkdirSync(out, {recursive:true});
(async () => {
  const entries = JSON.parse(fs.readFileSync(root + "/metadata.json", "utf8"));
  const eligible = [];
  for (const [i, item] of entries.entries()) {
    try {
      const {width, height} = await sharp(root + "/" + item.file).metadata();
      if (width < 1200 || height < 675) continue;
      fs.copyFileSync(root + "/" + item.file, out + "/" + item.file);
      eligible.push({...item, page:i, width, height});
    } catch {}
  }
  fs.writeFileSync(out + "/metadata.json", JSON.stringify(eligible, null, 2));
  console.log("Eligible candidates", eligible.length);
})();
