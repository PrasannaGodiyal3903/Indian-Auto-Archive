require("./load-catalog.cjs");
require("@next/env").loadEnvConfig(process.cwd(), false);
const fs=require("fs"),path=require("path"),sharp=require("sharp");
const {EDITIONS}=require("../src/lib/studio-editions.ts");
const {composeEditorial}=require("../src/lib/studio-svg.ts");
const website=process.env.NEXT_PUBLIC_ARCHIVE_URL || "";
async function imageData(img) {
  const bytes=fs.readFileSync(path.join(process.cwd(),"public",img.url.replace(/^\//,"")));
  const meta=await sharp(bytes).metadata();
  const jpeg=await sharp(bytes).jpeg({quality:93}).toBuffer();
  return {data:"data:image/jpeg;base64,"+jpeg.toString("base64"),width:meta.width,height:meta.height};
}
(async()=>{
  for(const edition of EDITIONS) {
    const dir=path.join("creative-exports","premium",edition.id);
    fs.mkdirSync(dir,{recursive:true});
    const checks=[];
    for(let i=0;i<edition.slides.length;i++) {
      const slide=edition.slides[i],images=await Promise.all(slide.images.map(imageData));
      const {svg,warnings}=composeEditorial(slide,edition.direction,edition.size,images,i,edition.slides.length,website);
      if(warnings.length)throw new Error(edition.id+" slide "+(i+1)+": "+warnings.join(", "));
      const file=String(i+1).padStart(2,"0")+".png";
      await sharp(Buffer.from(svg)).png().toFile(path.join(dir,file));
      checks.push({file,layout:slide.layout,warnings});
    }
    fs.writeFileSync(path.join(dir,"research-and-caption.json"),JSON.stringify({...edition,website,checks},null,2));
    fs.writeFileSync(path.join(dir,"caption.txt"),edition.caption+"\n\n"+edition.hashtags.map(t=>"#"+t).join(" ")+"\n\n"+edition.sources.map(s=>s.url+" · "+s.checked).join("\n")+"\n\nManufacturer promotional imagery may include CGI. Confirm reuse rights.\n");
    console.log(edition.id,JSON.stringify(checks));
  }
})().catch(e=>{console.error(e);process.exitCode=1});
