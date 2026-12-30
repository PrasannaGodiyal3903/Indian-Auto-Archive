const fs = require("fs"), sharp = require("sharp");
const root = ".qa/tata-refresh";
const read = p => JSON.parse(fs.readFileSync(p, "utf8"));
const write = (p, x) => fs.writeFileSync(p, JSON.stringify(x, null, 2) + "\n");
const pages = {
  punch: "https://tatamotors-prod.adobecqms.net/content/dam/tml/pv/products/punch/year-2026/ice/promoting-vc/brochures/november/new-tata-punch-brochure.pdf",
  altroz: "https://tatamotors-prod.adobecqms.net/content/dam/tml/pv/products/altroz/year-2025/ice/promoting-vc/brochure/january/main-brochure.pdf"
};
const views = {
  punch: [["p5-145","Interior"],["p6-155","Interior"],["p7-168","Interior"],["p20-382","Exterior"]],
  altroz: [["p6-268","Interior"],["p5-27","Interior"],["p3-9","Interior"],["p2-3","Exterior"]]
};
const manifest = read("src/data/official-images.json"), reviews = read("src/data/image-reviews.json");
const attrs = read("public/images/ATTRIBUTION.json"), galleries = read("src/data/official-galleries.json");
function record(file, model, page) {
  attrs[file] = {title:"Tata " + model + " manufacturer imagery", author:"Tata Motors", license:"Manufacturer copyright; reuse permission not established", commonsUrl:pages[model] + "#page=" + page, sourceType:"manufacturer"};
  reviews[file] = {status:"Exact Match", generation:model === "punch" ? "2026 facelift" : "2025 facelift", evidence:"Visually reviewed Tata India brochure", reference:attrs[file].commonsUrl};
}
(async () => {
  for (const model of ["punch", "altroz"]) {
    const id = "veh-tata-" + model, file = "tata-" + model + "-manufacturer.webp";
    if (model === "punch") {
      const cutout = await sharp(root + "/punch-cutout.png").trim().resize({width:1220,height:700,fit:"inside",withoutEnlargement:true}).png().toBuffer({resolveWithObject:true});
      await sharp({create:{width:1500,height:850,channels:3,background:"#e7e5df"}})
        .composite([{input:cutout.data,gravity:"centre"}]).webp({quality:90}).toFile("public/images/" + file);
    } else {
      await sharp(root + "/altroz-p1-320.jpeg").resize({width:1920,withoutEnlargement:true}).webp({quality:90}).toFile("public/images/" + file);
    }
    manifest[id] = {file, sourcePage:pages[model] + "#page=1", mediaKind:"Manufacturer promotional image"};
    record(file, model, 1);
    galleries[id] = [];
    for (const [name, category] of views[model]) {
      const page = Number(name.match(/^p(\d+)/)[1]);
      const target = `tata-${model}-${name}.webp`;
      await sharp(`${root}/${model}-${name}.jpeg`).resize({width:1600,withoutEnlargement:true}).webp({quality:90}).toFile("public/images/" + target);
      record(target, model, page);
      galleries[id].push({id:target,type:"image",url:"/images/" + target,viewType:category === "Interior" ? "Interior" : "Side",
        galleryCategory:category,caption:"Tata " + model + " · " + category,is3D:false,sourceType:"manufacturer",
        mediaKind:"Manufacturer promotional image",attributionAuthor:"Tata Motors",
        licenseInformation:attrs[target].license,sourceUrl:attrs[target].commonsUrl});
    }
  }
  write("src/data/official-images.json", manifest);
  write("src/data/image-reviews.json", reviews);
  write("public/images/ATTRIBUTION.json", attrs);
  write("src/data/official-galleries.json", galleries);
})();
