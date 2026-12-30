const {spawn}=require("child_process");
const path=require("path");
const next=path.join(process.cwd(),"node_modules","next","dist","bin","next");
const server=spawn(process.execPath,[next,"start","-p","3197","-H","127.0.0.1"],{stdio:["ignore","pipe","pipe"]});
let logs="";
server.stdout.on("data",b=>logs+=b);server.stderr.on("data",b=>logs+=b);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  try {
    let ready=false;
    for(let i=0;i<90;i++){
      if(server.exitCode!==null)throw Error("Server exited: "+logs);
      try {await fetch("http://127.0.0.1:3197/studio");ready=true;break;}catch{}
      await delay(1000);
    }
    if(!ready)throw Error("Server did not start: "+logs);
    const test=spawn(process.execPath,["scripts/smoke-studio-api.cjs"],{
      stdio:"inherit",env:{...process.env,STUDIO_TEST_URL:"http://127.0.0.1:3197"}
    });
    const status=await new Promise(r=>test.on("exit",r));
    if(status!==0)throw Error("Smoke test failed: "+status);
  } finally {server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
