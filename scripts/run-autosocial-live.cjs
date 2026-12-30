// Runs the actual server modules against configured services. Never publishes.
const {loadEnvConfig}=require("@next/env");
loadEnvConfig(process.cwd(),true);
const fs=require("node:fs"),Module=require("node:module"),ts=require("typescript");
const original=Module._load;
Module._load=function(request,...args) {
  if(request==="server-only") return {};
  return original.call(this,request,...args);
};
require.extensions[".ts"]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,"utf8"),
  {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,filename);
process.env.PLAYWRIGHT_BROWSERS_PATH ||= require("node:path").join(process.cwd(),".autosocial-browser");
(async()=>{
  const {db}=require("../src/lib/autosocial/db.ts");
  const settings=await db("autosocial_settings?id=eq.true");
  if(!settings[0]) throw Error("AutoSocial settings row missing");
  if(settings[0].enabled) await db("autosocial_settings?id=eq.true","PATCH",{enabled:false});
  console.log("Automatic publishing paused.");
  const {searchSources,plans}=require("../src/lib/autosocial/sources.ts");
  const docs=await searchSources(plans[0]);
  console.log("Live Brave relevant sources:",docs.length,docs.map(d=>new URL(d.url).hostname).join(", "));
  const {initialConcept}=require("../src/lib/autosocial/pipeline.ts");
  const selection=process.argv.find(a=>a.startsWith("--indices="));
  const indices=selection?selection.slice(10).split(",").map(Number):Array.from({length:process.argv.includes("--all")?14:1},(_,i)=>i);
  let failures=0;
  for(const i of indices) {
    try {
      const result=await initialConcept(i);
      const posts=await db("autosocial_posts?topic=eq."+encodeURIComponent(plans[i].topic));
      const slides=posts[0]?await db("autosocial_slides?post_id=eq."+posts[0].id):[];
      console.log(JSON.stringify({index:i,result:typeof result==="string"?"saved":"existing",status:posts[0]?.status,slides:slides.length,ready:posts[0]?.quality?.passed===true}));
      if(slides.length!==8 || !posts[0]?.quality?.passed) failures++;
    } catch(e) {failures++;console.log(JSON.stringify({index:i,error:e.message}));}
    await new Promise(r=>setTimeout(r,1500));
  }
  if(failures) process.exitCode=1;
})().catch(e=>{console.log("Live workflow blocked:",e.message);process.exitCode=1;});
