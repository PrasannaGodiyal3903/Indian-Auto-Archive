// Visually reviewed embedded manufacturer brochure images. No enlargement.
const fs = require("fs");
const sharp = require("sharp");
const selections = [
  [".qa/extra-official", "veh-toyota-hycross", 1],
  [".qa/extra-official", "veh-kia-seltos", 3],
  [".qa/extra-official-2", "veh-hyundai-creta", 1],
  [".qa/extra-official-2", "veh-hyundai-i20", 1],
  [".qa/extra-official-2", "veh-hyundai-verna", 1],
  [".qa/extra-official-2", "veh-toyota-glanza", 1],
  [".qa/extra-official-2", "veh-toyota-urban-cruiser-taisor", 1],
  [".qa/extra-official-2", "veh-toyota-urban-cruiser-hyryder", 2],
  [".qa/extra-official-3", "veh-hyundai-alcazar", 1],
  [".qa/extra-official-3", "veh-hyundai-exter", 3],
  [".qa/extra-official-3", "veh-hyundai-creta-electric", 1],
  [".qa/extra-official-3", "veh-toyota-camry", 3],
  [".qa/official-brochures-more", "veh-mercedes-benz-glc", 1],
  [".qa/official-brochures", "veh-lexus-lm", 1],
  [".qa/brochure-review", "veh-hyundai-i20-n-line", 3],
  [".qa/brochure-review", "veh-mg-motor-hector", 6],
];
const read = p => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const write = (p, value) => fs.writeFileSync(p, JSON.stringify(value, null, 2) + "\n", "utf8");
(async () => {
  const manifest = read("src/data/official-images.json");
  const reviews = read("src/data/image-reviews.json");
  const attribution = read("public/images/ATTRIBUTION.json");
  for (const [dir, id, page] of selections) {
    const sourceId = id === "veh-toyota-hycross" ? "veh-toyota-innova-hycross" : id;
    const entry = read(dir + "/metadata.json").find(x => x.id === sourceId && x.page === page);
    if (!entry) throw new Error("Missing " + id);
    const file = id.slice(4) + "-manufacturer.webp";
    const source = entry.url + "#page=" + page;
    const brand = id.split("-")[1];
    await sharp(dir + "/" + entry.file).rotate().resize({width:1920, withoutEnlargement:true})
      .webp({quality:90}).toFile("public/images/" + file);
    manifest[id] = {file, sourcePage:source};
    attribution[file] = {title:id + " manufacturer brochure image", author:brand,
      license:"Manufacturer copyright; reuse permission not established", commonsUrl:source,
      originalUrl:entry.url, sourceType:"manufacturer"};
    reviews[file] = {status:"Exact Match", generation:"Manufacturer India brochure",
      identifiers:"Vehicle exterior and model identity visually checked in the brochure image.",
      evidence:"Embedded brochure image reviewed on page " + page + ".", reference:source};
  }
  write("src/data/official-images.json", manifest);
  write("src/data/image-reviews.json", reviews);
  write("public/images/ATTRIBUTION.json", attribution);
})();
