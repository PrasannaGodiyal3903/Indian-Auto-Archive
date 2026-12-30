const fs = require("fs"), sharp = require("sharp");
const read = p => JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
const write = (p,v) => fs.writeFileSync(p,JSON.stringify(v,null,2)+"\n");
const galleries = read("src/data/official-galleries.json");
const attrs = read("public/images/ATTRIBUTION.json");
const reviews = read("src/data/image-reviews.json");
const choices = [
  [".qa/brochure-review","veh-maruti-suzuki-wagon-r",2],
  [".qa/brochure-review","veh-mg-motor-hector",4],
];
(async () => {
  for (const [dir,id,page] of choices) {
    const entry = read(dir+"/metadata.json").find(x=>x.id===id && x.page===page);
    if (!entry) continue;
    const file = id.slice(4)+"-cabin-"+page+".webp";
    const url = entry.url+"#page="+page;
    await sharp(dir+"/"+entry.file).resize({width:1600,withoutEnlargement:true}).webp({quality:88}).toFile("public/images/"+file);
    attrs[file] = {title:id+" cabin",author:"Manufacturer",license:"Manufacturer copyright; reuse permission not established",commonsUrl:url,sourceType:"manufacturer"};
    reviews[file] = {status:"Exact Match",evidence:"Visually reviewed manufacturer brochure cabin",reference:url};
    const list = galleries[id] ??= [];
    if (!list.some(a=>a.url==="/images/"+file)) list.push({id:file,type:"image",url:"/images/"+file,viewType:"Interior",galleryCategory:"Interior",
      caption:"Manufacturer brochure · Cabin",is3D:false,sourceType:"manufacturer",mediaKind:"Manufacturer promotional image",
      licenseInformation:attrs[file].license,sourceUrl:url});
  }
  write("src/data/official-galleries.json",galleries);
  write("public/images/ATTRIBUTION.json",attrs);
  write("src/data/image-reviews.json",reviews);
})();
