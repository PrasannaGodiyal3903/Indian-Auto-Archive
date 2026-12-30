const sharp=require("sharp"),fs=require("fs"),path=require("path");
(async()=>{
  for(const id of fs.readdirSync("creative-exports/premium",{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name)) {
    const dir=path.join("creative-exports","premium",id),files=fs.readdirSync(dir).filter(f=>f.endsWith(".png")).sort(),layers=[];
    for(let i=0;i<files.length;i++) {
      const file=path.join(dir,files[i]),meta=await sharp(file).metadata();
      if(meta.width!==1080||meta.height!==1350)throw new Error("Incorrect dimensions: "+file);
      const thumb=await sharp(file).resize(360,450).png().toBuffer();
      layers.push({input:thumb,left:(i%4)*360,top:Math.floor(i/4)*450});
    }
    fs.mkdirSync(".qa/studio-research",{recursive:true});
    await sharp({create:{width:1440,height:Math.ceil(files.length/4)*450,channels:3,background:"#222"}}).composite(layers).png().toFile(".qa/studio-research/"+id+"-qa.png");
    console.log(id,files.length,"slides checked");
  }
})().catch(e=>{console.error(e);process.exitCode=1});
