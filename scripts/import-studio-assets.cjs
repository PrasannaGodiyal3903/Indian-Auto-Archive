const sharp=require("sharp"),fs=require("fs");
const root=".qa/studio-research";
const picks={
  "city-hero":"city-p1-14.jpeg", "city-motion":"city-p10-648.jpeg", "city-overhead":"city-p3-90.jpeg",
  "city-rear":"city-p4-201.jpeg", "city-front":"city-p4-143.jpeg",
  "city-cabin":"city-p6-241.jpeg", "city-dash":"city-p7-321.jpeg",
  "city-screen":"city-p8-471.jpeg", "city-seats":"city-p7-433.jpeg",
  "virtus-hero":"virtus-p2-3.jpeg", "virtus-red":"virtus-p3-14.jpeg", "virtus-motion":"virtus-p7-73.jpeg",
  "virtus-cabin":"virtus-p4-42.jpeg", "virtus-rear":"virtus-p8-77.jpeg"
};
const manifest={};
(async()=>{
  fs.mkdirSync("public/images/studio",{recursive:true});
  for(const [id,file] of Object.entries(picks)) {
    const model=id.startsWith("city")?"city":"virtus";
    const page=Number(file.match(/-p(\d+)-/)[1]);
    const source=fs.readFileSync(root+"/"+model+".source","utf8").trim()+"#page="+page;
    const meta=await sharp(root+"/"+file).metadata();
    await sharp(root+"/"+file).resize({width:1800,withoutEnlargement:true}).webp({quality:92}).toFile("public/images/studio/"+id+".webp");
    manifest[id]={url:"/images/studio/"+id+".webp",source,label:(model==="city"?"Honda City":"Volkswagen Virtus")+" · "+id.slice(model.length+1),width:meta.width,height:meta.height,media:"Manufacturer promotional imagery; may include CGI",credit:model==="city"?"Honda Cars India":"Volkswagen India"};
  }
  const road="public/images/vw-virtus-manufacturer.webp", meta=await sharp(road).metadata();
  await sharp(road).webp({quality:93}).toFile("public/images/studio/virtus-road.webp");
  manifest["virtus-road"]={url:"/images/studio/virtus-road.webp",source:"https://www.volkswagen.co.in/app/site/pages/content/assets/images/modelimages/virtus1-gal-ext-desk.jpg",label:"Volkswagen Virtus · road",width:meta.width,height:meta.height,media:"Manufacturer promotional imagery; may include CGI",credit:"Volkswagen India"};
  fs.writeFileSync("src/data/studio-assets.json",JSON.stringify(manifest,null,2)+"\n");
})().catch(e=>{console.error(e);process.exitCode=1});
