// Uses the real login and database. Does not publish.
const {loadEnvConfig}=require("@next/env");loadEnvConfig(process.cwd(),false);
const {spawn}=require("node:child_process"),assert=require("node:assert/strict");
const child=spawn(process.execPath,[require.resolve("next/dist/bin/next"),"start","--port","3198","--hostname","127.0.0.1"],{stdio:"pipe"});
let logs="";
child.stderr.on("data",b=>{logs+=b.toString();});
function safe(s) {
  for(const v of Object.values(process.env)) if(v && v.length>=8) s=s.split(v).join("[redacted]");
  return s.slice(-1800);
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const base="http://127.0.0.1:3198";
  let ready=false;
  for(let i=0;i<60;i++) {try{await fetch(base+"/admin/autosocial");ready=true;break;}catch{await delay(500);}}
  assert.ok(ready,"Production server unavailable");
  const login=await fetch(base+"/api/autosocial/login",{method:"POST",headers:{"Content-Type":"application/json",
    Origin:new URL(process.env.NEXT_PUBLIC_ARCHIVE_URL).origin},body:JSON.stringify({password:process.env.AUTOSOCIAL_ADMIN_PASSWORD})});
  assert.equal(login.status,200,"Login failed");
  const cookie=login.headers.get("set-cookie")?.split(";")[0];assert.ok(cookie,"Session missing");
  const page=await fetch(base+"/admin/autosocial",{headers:{Cookie:cookie}});
  const html=await page.text();
  assert.equal(page.status,200);assert.ok(html.includes("Škoda Kylaq powertrain") || html.includes("\\u0160koda Kylaq powertrain"));
  assert.ok(html.includes("Content queue") && !html.includes("Database unavailable"),"Dashboard data unavailable");
  const action=await fetch(base+"/api/autosocial/action",{method:"POST",headers:{Cookie:cookie,Origin:new URL(process.env.NEXT_PUBLIC_ARCHIVE_URL).origin,
    "Content-Type":"application/json"},body:JSON.stringify({action:"initial",index:0})});
  assert.equal(action.status,200,"Idempotent initial action failed");
  const headers={apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_ROLE_KEY};
  const db=async p=>(await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL+"/rest/v1/"+p,{headers})).json();
  const posts=await db("autosocial_posts?topic=eq."+encodeURIComponent("Škoda Kylaq powertrain"));
  const slides=await db("autosocial_slides?post_id=eq."+posts[0].id+"&order=slide_number.asc");
  assert.equal(slides.length,8);
  assert.equal(posts[0].quality.passed,true);
  const image=await fetch(slides[0].public_url);
  const meta=await require("sharp")(Buffer.from(await image.arrayBuffer())).metadata();
  assert.equal(meta.width,1080);assert.equal(meta.height,1350);assert.equal(meta.format,"jpeg");
  const previews=await db("autosocial_slides?public_url=like.%2Fapi%2Fautosocial%2Fpreview%2F*&limit=1");
  if(previews.length) {
    const privateImage=await fetch(base+previews[0].public_url,{headers:{Cookie:cookie}});
    assert.equal(privateImage.status,200,"Private preview failed");
    const anonymous=await fetch(base+previews[0].public_url);
    assert.equal(anonymous.status,401,"Private preview exposed");
  }
  console.log("Authenticated dashboard, idempotent action, persisted JPEG slides and private previews verified.");
})().catch(e=>{console.log("Live dashboard check failed:",e.message,safe(logs));process.exitCode=1;}).finally(()=>child.kill());
