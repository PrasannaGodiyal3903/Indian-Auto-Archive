const fs = require("fs");
const sharp = require("sharp");
const selections = [
  [".qa/official-brochures", "veh-kia-ev6", 2, "Rear Three-Quarter"],
  [".qa/official-brochures", "veh-kia-carnival", 2, "Side"],
  [".qa/extra-official-3", "veh-hyundai-alcazar", 2, "Rear Three-Quarter"],
  [".qa/extra-official-3", "veh-hyundai-creta-electric", 2, "Interior"],
  [".qa/extra-official-3", "veh-toyota-vellfire", 2, "Side"],
  [".qa/official-brochures", "veh-lexus-lm", 2, "Rear Three-Quarter"],
  [".qa/brochure-review", "veh-hyundai-i20-n-line", 5, "Interior"],
  [".qa/brochure-review", "veh-mg-motor-hector", 5, "Interior"],
  [".qa/brochure-review", "veh-maruti-fronx", 8, "Interior"],
];
const read = p => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
(async () => {
  const galleries = {};
  for (const [dir, id, page, viewType] of selections) {
    const entry = read(dir + "/metadata.json").find(x => x.id === id && x.page === page);
    if (!entry) { console.log("Missing", id); continue; }
    const input = dir + "/" + entry.file;
    const {width, height} = await sharp(input).metadata();
    if (width < 1200 || height < 675) { console.log("Below threshold", id, width, height); continue; }
    const file = id.slice(4) + "-brochure-" + page + ".webp";
    await sharp(input).rotate().resize({width:1920, withoutEnlargement:true}).webp({quality:90}).toFile("public/images/" + file);
    galleries[id] = [{
      id: id + "-brochure-" + page, type:"image", url:"/images/" + file, viewType,
      caption:"Manufacturer brochure · " + viewType, is3D:false, sourceType:"manufacturer",
      licenseInformation:"Manufacturer copyright; reuse permission not established",
      sourceUrl:entry.url + "#page=" + page
    }];
  }
  fs.writeFileSync("src/data/official-galleries.json", JSON.stringify(galleries, null, 2) + "\n", "utf8");
})();
