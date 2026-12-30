const fs=require("fs"), sharp=require("sharp");
const root=".qa/studio-research";
const entries=JSON.parse(fs.readFileSync(root+"/extract.json","utf8"));
(async()=>{
  for(const model of ["city","virtus"]) {
    const items=entries.filter(e=>e.model===model);
    for(let start=0;start<items.length;start+=24) {
      const batch=items.slice(start,start+24), layers=[];
      for(let i=0;i<batch.length;i++) {
        const e=batch[i], x=(i%4)*300, y=Math.floor(i/4)*195;
        const image=await sharp(root+"/"+e.file).resize(292,164,{fit:"contain",background:"#dedbd3"}).png().toBuffer();
        const label=Buffer.from(`<svg width="292" height="25"><text x="4" y="17" font-family="Arial" font-size="14">${e.file} · ${e.width}×${e.height}</text></svg>`);
        layers.push({input:image,left:x,top:y},{input:label,left:x,top:y+164});
      }
      await sharp({create:{width:1200,height:Math.ceil(batch.length/4)*195,channels:3,background:"#dedbd3"}}).composite(layers).png().toFile(root+"/"+model+"-sheet-"+start+".png");
    }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
