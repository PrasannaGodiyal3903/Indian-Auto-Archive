const fs = require("fs"), sharp = require("sharp");
const selected = {
  "veh-vw-virtus": [".qa/embedded-review/eligible", "veh-vw-virtus-1.image", "Volkswagen"],
  "veh-vw-taigun": [".qa/embedded-review/eligible", "veh-vw-taigun-0.image", "Volkswagen"],
  "veh-mahindra-be6": [".qa/embedded-review/eligible", "veh-mahindra-be6-0.image", "Mahindra", "CGI render"],
};
const read = p => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const write = (p, data) => fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
(async () => {
  const manifest = read("src/data/official-images.json");
  const reviews = read("src/data/image-reviews.json");
  const attrs = read("public/images/ATTRIBUTION.json");
  for (const [id, [dir, input, brand, mediaKind]] of Object.entries(selected)) {
    const entries = read(dir + "/metadata.json");
    const entry = entries.find(e => e.id === id && e.file === input);
    if (!entry) throw new Error("Missing " + id);
    const file = id.slice(4) + "-manufacturer.webp";
    await sharp(dir + "/" + input).rotate().webp({quality:90}).toFile("public/images/" + file);
    manifest[id] = {file, sourcePage:entry.url, ...(mediaKind ? {mediaKind} : {})};
    reviews[file] = {status:"Exact Match", generation:"Manufacturer India model page",
      identifiers:"Front three-quarter exterior on the model's India page.",
      evidence:"Visually reviewed the manufacturer model-page image.", reference:entry.url};
    attrs[file] = {title:id + " manufacturer promotional image", author:brand,
      license:"Manufacturer copyright; reuse permission not established", commonsUrl:entry.url,
      originalUrl:entry.imageUrl, sourceType:"manufacturer"};
  }
  write("src/data/official-images.json", manifest);
  write("src/data/image-reviews.json", reviews);
  write("public/images/ATTRIBUTION.json", attrs);
})();
