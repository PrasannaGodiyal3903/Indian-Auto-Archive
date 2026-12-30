const {test}=require("node:test");
const assert=require("node:assert/strict");
const ts=require("typescript");
const fs=require("node:fs");
const vm=require("node:vm");
const Module=require("node:module");
const original=Module._load;
Module._load=function(request,...args){return request==="server-only"?{}:original.call(this,request,...args);};
require.extensions[".ts"]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,"utf8"),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}
}).outputText,filename);
const source=fs.readFileSync("src/lib/autosocial/policy.ts","utf8");
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const mod={exports:{}};
vm.runInNewContext(js,{exports:mod.exports,Date,Intl});
const {localDay,scheduled,canPublish}=mod.exports;
const base={status:"pending",category:"news",confidence:"high",auto_eligible:true,initial_batch:false,media_id:null};
test("09:00 IST is 03:30 UTC throughout the year",()=>{
  assert.equal(scheduled("2026-01-01"),"2026-01-01T03:30:00.000Z");
  assert.equal(scheduled("2026-07-01"),"2026-07-01T03:30:00.000Z");
  assert.equal(localDay(new Date("2026-01-01T20:00:00Z")),"2026-01-02");
});
test("only eligible verified news can bypass approval",()=>{
  assert.equal(canPublish(base),true);
  for(const change of [{category:"history"},{confidence:"medium"},{confidence:"low"},{initial_batch:true},{auto_eligible:false},{status:"rejected"},{media_id:"123"}])
    assert.equal(canPublish({...base,...change}),false);
  assert.equal(canPublish({...base,status:"approved",category:"history"}),true);
});
test("publisher validation rejects lookalikes and normalizes model names",()=>{
  const {allowedUrl,relevant}=require("../src/lib/autosocial/sources.ts");
  assert.equal(allowedUrl("https://www.skoda-auto.co.in/models/kylaq"),true);
  assert.equal(allowedUrl("https://skoda-auto.co.in.evil.example/"),false);
  assert.equal(allowedUrl("http://www.autocarindia.com/"),false);
  assert.equal(relevant("Škoda Kylaq engine specifications",["kylaq"]),true);
  assert.equal(relevant("A different SUV",["kylaq"]),false);
});
test("Gemini failures distinguish authentication, quota and unavailable models",()=>{
  const {providerError}=require("../src/lib/autosocial/gemini.ts");
  assert.match(providerError({status:403}).message,/authentication/);
  assert.match(providerError({status:429,message:"daily quota exceeded"}).message,/quota exhausted/);
  assert.match(providerError({status:404}).message,/model unavailable/);
});
test("photo resolution checks the actual cover crop",()=>{
  const {photoResolutionOK}=require("../src/lib/autosocial/policy.ts");
  assert.equal(photoResolutionOK(1440,892),true);
  assert.equal(photoResolutionOK(640,480),false);
  assert.equal(photoResolutionOK(1920,1080),true);
});
