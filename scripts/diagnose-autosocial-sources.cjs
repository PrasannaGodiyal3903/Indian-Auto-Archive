const {loadEnvConfig}=require("@next/env");loadEnvConfig(process.cwd(),true);
const fs=require("node:fs"),Module=require("node:module"),ts=require("typescript");
const original=Module._load;Module._load=function(r,...a){return r==="server-only"?{}:original.call(this,r,...a);};
require.extensions[".ts"]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"),
  {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
(async()=>{
  const {plans,allowedUrl,extractUrl,relevant}=require("../src/lib/autosocial/sources.ts");
  const plan=plans[0];
  for(const q of plan.queries) {
    const res=await fetch("https://api.search.brave.com/res/v1/web/search?"+new URLSearchParams({q,count:"20",country:"IN"}),
      {headers:{"X-Subscription-Token":process.env.BRAVE_SEARCH_API_KEY,Accept:"application/json"}});
    const data=await res.json();
    for(const item of data.web?.results??[]) {
      if(!allowedUrl(item.url) || /\.pdf/i.test(item.url)) continue;
      try {
        const doc=await extractUrl(item.url);
        console.log(JSON.stringify({url:doc.url,title:doc.title,length:doc.text.length,relevant:relevant(doc.title+" "+doc.text.slice(0,4500),plan.terms),sample:doc.text.slice(0,100)}));
      } catch(e){console.log(JSON.stringify({url:item.url,error:e.message}));}
    }
  }
})().catch(e=>{console.log(e.message);process.exitCode=1;});
