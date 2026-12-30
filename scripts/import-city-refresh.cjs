const fs=require("fs"), sharp=require("sharp");
const read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+"\n");
const page="https://www.hondacarindia.com/honda-city";
const manifest=read("src/data/official-images.json"), attrs=read("public/images/ATTRIBUTION.json");
const reviews=read("src/data/image-reviews.json"), galleries=read("src/data/official-galleries.json");
(async()=>{
  for(let i=0;i<4;i++){
    const n=String(i).padStart(2,"0");
    const file=i===0?"honda-city-manufacturer.webp":"honda-city-exterior-"+n+".webp";
    const originalUrl="https://www.hondacarindia.com/web-data/models/2026/hondaCity/Exterior/CITY_EHEV_BLACK_01_desk_new13/CITY_EHEV_BLACK_01_desk_"+n+".jpg";
    await sharp(".qa/city-refresh/"+n+".image").resize({width:1600,withoutEnlargement:true}).webp({quality:90}).toFile("public/images/"+file);
    attrs[file]={title:"Honda City 2026 exterior",author:"Honda Cars India",license:"Manufacturer copyright; reuse permission not established",commonsUrl:page,originalUrl,sourceType:"manufacturer"};
    reviews[file]={status:"Exact Match",generation:"2026 facelift",evidence:"Honda India 2026 City model page",reference:page};
    if(i===0) manifest["veh-honda-city"]={file,sourcePage:page,mediaKind:"Manufacturer promotional image"};
    else {
      const list=galleries["veh-honda-city"]??=[];
      if(!list.some(a=>a.id===file)) list.push({id:file,type:"image",url:"/images/"+file,viewType:"Front Three-Quarter",galleryCategory:"Exterior",
        caption:"Honda City · Exterior view "+i,is3D:false,sourceType:"manufacturer",mediaKind:"Manufacturer promotional image",licenseInformation:attrs[file].license,sourceUrl:page});
    }
  }
  write("src/data/official-images.json",manifest);write("public/images/ATTRIBUTION.json",attrs);
  write("src/data/image-reviews.json",reviews);write("src/data/official-galleries.json",galleries);
})();
