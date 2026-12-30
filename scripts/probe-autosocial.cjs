const {loadEnvConfig}=require("@next/env");
loadEnvConfig(process.cwd(),true);
(async()=>{
  const {GoogleGenAI}=await import("@google/genai");
  if(process.env.GEMINI_API_KEY) {
    try {
      const ai=new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY});
      const r=await ai.models.generateContent({model:process.env.GEMINI_MODEL||"gemini-3.5-flash-lite",
        contents:"Return a JSON object with ok set to true.",config:{responseMimeType:"application/json"}});
      console.log("Gemini structured response:",JSON.parse(r.text||"{}").ok===true);
    } catch(e) {console.log("Gemini failed:",String(e.status||e.name),String(e.message).replaceAll(process.env.GEMINI_API_KEY,"[redacted]").slice(0,250));}
  } else console.log("Gemini key missing");
  if(process.env.BRAVE_SEARCH_API_KEY) {
    for(const q of ["latest India car launches price announcements automotive industry news -used cars","Skoda Kylaq India specifications"]) {
      try {
        const r=await fetch("https://api.search.brave.com/res/v1/web/search?"+new URLSearchParams({q,count:"20"}),
          {headers:{"X-Subscription-Token":process.env.BRAVE_SEARCH_API_KEY,Accept:"application/json"},signal:AbortSignal.timeout(20000)});
        const data=await r.json();
        const results=data.web?.results||[];
        console.log("Brave",JSON.stringify({query:q,status:r.status,keys:Object.keys(data),count:results.length,urls:results.slice(0,8).map(x=>x.url)}));
        for(const x of results.slice(0,4)) {
          try {
            const page=await fetch(x.url,{redirect:"follow",signal:AbortSignal.timeout(12000)});
            console.log("Page",new URL(x.url).hostname,page.status,page.headers.get("content-type"),new URL(page.url).hostname);
          } catch(e){console.log("Page failed",new URL(x.url).hostname,e.cause?.code||e.name);}
        }
      } catch(e){console.log("Brave failed",e.cause?.code||e.name);}
    }
  } else console.log("Brave key missing");
})().catch(e=>{console.error(e.name);process.exitCode=1;});
