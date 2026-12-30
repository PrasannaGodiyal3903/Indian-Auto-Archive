const fs = require("fs");
const sharp = require("sharp");
const read = p => JSON.parse(fs.readFileSync(p, "utf8"));
const write = (p, value) => fs.writeFileSync(p, JSON.stringify(value, null, 2) + "\n");
(async () => {
  const manifest = read("src/data/official-images.json");
  const reviews = read("src/data/image-reviews.json");
  const attrs = read("public/images/ATTRIBUTION.json");
  const galleries = read("src/data/official-galleries.json");
  const page = "https://www.renault.co.in/events/duster-mega-reveal.html";
  const views = {1:"Rear Three-Quarter", 2:"Interior", 3:"Front Three-Quarter", 4:"Side", 5:"Front"};
  for (let i = 1; i <= 5; i++) {
    const file = i === 3 ? "renault-duster-manufacturer.webp" : `renault-duster-launch-${i}.webp`;
    await sharp(`.qa/renault-launch/duster-event-${i}.jpg`).webp({quality:90}).toFile("public/images/" + file);
    attrs[file] = {title:"Renault Duster launch imagery", author:"Renault", license:"Manufacturer copyright; reuse permission not established", commonsUrl:page, originalUrl:`https://cdn.group.renault.com/ren/in/duster2026/event-pictures/event_${i}.jpg`, sourceType:"manufacturer"};
    if (i === 3) {
      manifest["veh-renault-duster"] = {file, sourcePage:page};
      reviews[file] = {status:"Exact Match", generation:"2026 India Duster", identifiers:"Front three-quarter exterior", evidence:"Visually reviewed Renault India launch-event imagery.", reference:page};
    } else {
      (galleries["veh-renault-duster"] ??= []).push({id:`duster-launch-${i}`, type:"image", url:"/images/" + file, viewType:views[i], caption:"Renault launch imagery · " + views[i], is3D:false, sourceType:"manufacturer", licenseInformation:attrs[file].license, sourceUrl:page});
    }
  }
  delete manifest["veh-renault-triber"];
  write("src/data/official-images.json", manifest);
  write("src/data/image-reviews.json", reviews);
  write("public/images/ATTRIBUTION.json", attrs);
  write("src/data/official-galleries.json", galleries);
})();
