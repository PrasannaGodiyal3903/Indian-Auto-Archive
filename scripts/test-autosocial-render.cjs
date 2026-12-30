// Offline rendering smoke test. All storage requests are intercepted.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const Module=require("node:module");
const ts=require("typescript");
const sharp=require("sharp");
const originalLoad=Module._load;
Module._load=function(request,...args) {
  if(request==="server-only") return {};
  return originalLoad.call(this,request,...args);
};
require.extensions[".ts"]=(module,filename)=>{
  const source=fs.readFileSync(filename,"utf8");
  module._compile(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,filename);
};
process.env.NEXT_PUBLIC_SUPABASE_URL="https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY="test";
process.env.NEXT_PUBLIC_ARCHIVE_URL="https://example.test";
(async()=>{
  const fixture=await sharp({create:{width:1920,height:1080,channels:3,background:"#53605b"}}).jpeg().toBuffer();
  const uploads=[];
  global.fetch=async(_url,init)=>{
    if(init.method==="GET") return new Response(fixture);
    uploads.push(Buffer.from(init.body));
    return new Response("{}");
  };
  const {renderPost}=require("../src/lib/autosocial/render.ts");
  const post={id:"test",topic:"Automotive technology",research:{claims:[1,2,3,4,5,6].map(i=>({
    text:"Test claim number "+i,sourceUrl:"https://example.test/article"
  }))}};
  const asset={id:"test",rights_status:"approved",verified_at:new Date().toISOString(),width:1920,height:1080,
    storage_path:"fixture.jpg",vehicle:"Test fixture",photographer:"Test",license:"CC0"};
  const slides=await renderPost(post,asset);
  assert.equal(slides.length,8);
  assert.equal(uploads.length,8);
  for(const bytes of uploads) {
    const m=await sharp(bytes).metadata();
    assert.equal(m.width,1080);assert.equal(m.height,1350);assert.equal(m.format,"jpeg");
  }
  await assert.rejects(()=>renderPost(post,{...asset,rights_status:"pending"}));
  console.log("Offline Playwright rendering and rights gate passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});
