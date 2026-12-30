const fs=require("fs"),sharp=require("sharp");
require("./load-catalog.cjs");
const {VEHICLES}=require("../src/data/vehicles.ts");
const missing=new Set(VEHICLES.filter(v=>["Active","Newly Launched"].includes(v.status)&&v.photoMatchStatus==="pending-photo").map(v=>v.id));
const dirs=["official-brochures","official-brochures-more","brochure-review","extra-official","extra-official-2","extra-official-3","website-review","embedded-review"];
(async()=>{
 const candidates=[];
 for(const dir of dirs){
  const root=".qa/"+dir, meta=root+"/metadata.json";
  if(!fs.existsSync(meta)) continue;
  const rows=JSON.parse(fs.readFileSync(meta,"utf8").replace(/^\uFEFF/,""));
  for(const row of rows){
   if(!missing.has(row.id)) continue;
   const path=root+"/"+row.file;
   try{const m=await sharp(path).metadata();if(m.width>=500&&m.height>=300)candidates.push({...row,path,width:m.width,height:m.height});}catch{}
  }
 }
 const out=".qa/missing-review";fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(out+"/metadata.json",JSON.stringify(candidates,null,2));
 for(let start=0;start<candidates.length;start+=24){
  const layers=[],batch=candidates.slice(start,start+24);
  for(let i=0;i<batch.length;i++){
   const e=batch[i],x=i%4*300,y=Math.floor(i/4)*190;
   const input=await sharp(e.path).resize(294,160,{fit:"contain",background:"#ddd"}).png().toBuffer();
   const label=Buffer.from(`<svg width="294" height="26"><text x="3" y="17" font-size="12">${start+i}: ${e.id} p${e.page||0}</text></svg>`);
   layers.push({input,left:x,top:y},{input:label,left:x,top:y+160});
  }
  await sharp({create:{width:1200,height:1140,channels:3,background:"#eee"}}).composite(layers).png().toFile(out+"/sheet-"+start+".png");
 }
 console.log("Candidates",candidates.length,"models",new Set(candidates.map(e=>e.id)).size);
})();
