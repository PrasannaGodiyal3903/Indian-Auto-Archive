const fs=require("fs"),sharp=require("sharp");
const read=p=>JSON.parse(fs.readFileSync(p,"utf8").replace(/^\uFEFF/,""));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+"\n");
const root=".qa/tata-more";
const config={
  nexon:{hero:"p4-102",views:["p7-149","p8-161"],source:"nexon/year-2026/ice/promoting-vc/brochures/may/nexon-brochure-may.pdf"},
  harrier:{hero:"p1-168",views:["p2-140","p2-36"],source:"harrier/year-2026/ice/promoting-vc/brouchers/may/harrier-red-dark-brochure.pdf"},
  safari:{hero:"p1-175",views:["p2-142","p2-40"],source:"safari/year-2026/ice/promoting-vc/brouchers/may/safari-red-dark-brochure.pdf"}
};
const manifest=read("src/data/official-images.json"),galleries=read("src/data/official-galleries.json");
const attrs=read("public/images/ATTRIBUTION.json"),reviews=read("src/data/image-reviews.json");
(async()=>{
 for(const [model,c] of Object.entries(config)){
  const id="veh-tata-"+model,base="https://tatamotors-prod.adobecqms.net/content/dam/tml/pv/products/"+c.source;
  galleries[id]=[];
  for(const [i,name] of [c.hero,...c.views].entries()){
   const page=Number(name.match(/^p(\d+)/)[1]),file=i===0?"tata-"+model+"-manufacturer.webp":"tata-"+model+"-cabin-"+i+".webp",url=base+"#page="+page;
   await sharp(root+"/"+model+"-"+name+".jpeg").resize({width:1920,withoutEnlargement:true}).webp({quality:90}).toFile("public/images/"+file);
   attrs[file]={title:"Tata "+model+" brochure",author:"Tata Motors",license:"Manufacturer copyright; reuse permission not established",commonsUrl:url,sourceType:"manufacturer"};
   reviews[file]={status:"Exact Match",generation:"2026 India brochure",evidence:"Visually reviewed Tata brochure page "+page,reference:url};
   if(i===0) manifest[id]={file,sourcePage:url,mediaKind:"Manufacturer promotional image"};
   else galleries[id].push({id:file,type:"image",url:"/images/"+file,viewType:"Interior",galleryCategory:"Interior",caption:"Tata "+model+" · Cabin",is3D:false,sourceType:"manufacturer",mediaKind:"Manufacturer promotional image",licenseInformation:attrs[file].license,sourceUrl:url});
  }
 }
 write("src/data/official-images.json",manifest);write("src/data/official-galleries.json",galleries);
 write("public/images/ATTRIBUTION.json",attrs);write("src/data/image-reviews.json",reviews);
})();
