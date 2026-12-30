const fs=require("fs"),sharp=require("sharp");
const read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+"\n");
const candidates=read(".qa/missing-review/metadata.json");
const manifest=read("src/data/official-images.json"),attrs=read("public/images/ATTRIBUTION.json"),reviews=read("src/data/image-reviews.json");
(async()=>{
 for(const i of [17,18]){
  const e=candidates[i],file=e.id.slice(4)+"-manufacturer.webp";
  await sharp(e.path).resize({width:1600,withoutEnlargement:true}).webp({quality:90}).toFile("public/images/"+file);
  manifest[e.id]={file,sourcePage:e.url,mediaKind:"Manufacturer promotional image"};
  attrs[file]={title:e.name,author:e.brand,license:"Manufacturer copyright; reuse permission not established",commonsUrl:e.url,originalUrl:e.imageUrl,sourceType:"manufacturer"};
  reviews[file]={status:"Exact Match",evidence:"Visually reviewed manufacturer model page",reference:e.url};
 }
 write("src/data/official-images.json",manifest);write("public/images/ATTRIBUTION.json",attrs);write("src/data/image-reviews.json",reviews);
})();
