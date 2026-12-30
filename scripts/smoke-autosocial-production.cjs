const {spawn}=require("node:child_process");
const assert=require("node:assert/strict");
const child=spawn(process.execPath,[require.resolve("next/dist/bin/next"),"start","--port","3198","--hostname","127.0.0.1"],{stdio:"pipe"});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const base="http://127.0.0.1:3198";
  let ready=false;
  for(let i=0;i<40;i++) {
    try {await fetch(base+"/admin/autosocial");ready=true;break;} catch {await delay(500);}
  }
  assert.ok(ready,"Production server did not start");
  const page=await fetch(base+"/admin/autosocial");
  assert.equal(page.status,200);
  assert.ok((await page.text()).includes("Administrator sign in"));
  const market=await fetch(base+"/admin/market-data",{redirect:"manual"});
  assert.ok([307,308].includes(market.status));
  for(const [path,method] of [["cron","POST"],["action","POST"],["oauth/start","GET"]]) {
    const r=await fetch(base+"/api/autosocial/"+path,{method});
    assert.equal(r.status,401,path);
  }
  console.log("Production route protection smoke test passed.");
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>child.kill());
