const sharp=require("sharp"),fs=require("fs");
const base="https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/models/the-new-virtus/brochure.pdf";
const picks={
  "virtus-road":["hero",1], "virtus-hero":["motion",2], "virtus-cabin":["cabin",4],
  "virtus-red":["detail",3], "virtus-rear":["rear",3], "virtus-motion":["side",10]
};
(async()=>{
  const manifest=JSON.parse(fs.readFileSync("src/data/studio-assets.json","utf8"));
  for(const [id,[crop,page]] of Object.entries(picks)) {
    const file=".qa/studio-research/vn-"+crop+".png", meta=await sharp(file).metadata();
    await sharp(file).resize({width:2000,withoutEnlargement:true}).webp({quality:94})
      .toFile("public/images/studio/"+id+".webp");
    manifest[id]={url:"/images/studio/"+id+".webp",source:base+"#page="+page,
      label:"Volkswagen Virtus · "+crop,width:meta.width,height:meta.height,
      media:"Manufacturer promotional imagery; may include CGI",credit:"Volkswagen India"};
  }
  fs.writeFileSync("src/data/studio-assets.json",JSON.stringify(manifest,null,2)+"\n");
})().catch(e=>{console.error(e);process.exitCode=1});
