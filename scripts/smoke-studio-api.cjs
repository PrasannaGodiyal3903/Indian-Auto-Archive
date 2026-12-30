require("./load-catalog.cjs");
const {EDITIONS}=require("../src/lib/studio-editions.ts");
const sharp=require("sharp");
const base=process.env.STUDIO_TEST_URL||"http://127.0.0.1:3100";
(async()=>{
  const page=await fetch(base+"/studio");
  if(!page.ok || !(await page.text()).includes("Creative Studio"))throw Error("Studio page failed");
  for(const [size,direction,width,height] of [["Portrait","Cinematic",1080,1350],["Square","Atelier",1080,1080],["Story","Technical",1080,1920]]) {
    const r=await fetch(base+"/api/studio/render",{method:"POST",headers:{"content-type":"application/json"},
      body:JSON.stringify({slide:EDITIONS[0].slides[0],size,direction,index:0,total:8,website:base})});
    if(!r.ok)throw Error("Render failed "+size+" "+r.status);
    const meta=await sharp(Buffer.from(await r.arrayBuffer())).metadata();
    if(meta.width!==width||meta.height!==height)throw Error("Wrong dimensions "+size);
    const warnings=JSON.parse(decodeURIComponent(r.headers.get("x-studio-warnings")||"%5B%5D"));
    if(warnings.length)throw Error("Render warnings "+warnings.join(", "));
    console.log(size,meta.width,meta.height);
  }
  const bad=await fetch(base+"/api/studio/render",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});
  if(bad.status!==400)throw Error("Invalid input accepted");
  const research=await fetch(base+"/api/studio/research",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({topic:"ab"})});
  if(research.status!==400)throw Error("Invalid research topic accepted");
  console.log("API smoke checks passed");
})().catch(e=>{console.error(e);process.exitCode=1});
