import { NextResponse } from "next/server";
import { EDITIONS } from "@/lib/studio-editions";

export const dynamic="force-dynamic";
const allowed=["hondacarindia.com","volkswagen.co.in","autocarindia.com","tatamotors.com","hyundai.com","mahindra.com","skoda-auto.co.in","marutisuzuki.com","energy.gov","global.honda","jeep.com"];
function permitted(raw:string) {
  try {
    const u=new URL(raw);
    return u.protocol==="https:" && !u.username && !u.password && !u.port &&
      allowed.some(d=>u.hostname===d || u.hostname.endsWith("."+d));
  } catch {return false;}
}
function clean(s:string) {
  return s.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
}
async function inspect(url:string) {
  if(!permitted(url))return {url,status:"Unsupported source"};
  try {
    const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000),cache:"no-store",headers:{"User-Agent":"Mozilla/5.0 IndianAutoArchiveResearch"}});
    if(!r.ok)return {url,status:"HTTP "+r.status};
    if(!(r.headers.get("content-type")||"").includes("html"))return {url,status:"Source available for manual review"};
    const body=(await r.text()).slice(0,250000);
    const title=clean(body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"");
    const description=clean(body.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']*)/i)?.[1]||"");
    const paragraphs=[...body.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
      .map(m=>clean(m[1])).filter(p=>p.length>=45 && p.length<=350 && /\d/.test(p))
      .slice(0,8);
    return {url,status:"Reached",title,description:description.slice(0,500),paragraphs};
  } catch {return {url,status:"Could not reach source"};}
}
export async function POST(req:Request) {
  let topic="";
  try {
    const input=await req.json();
    if(input.sourceUrl) {
      if(!permitted(String(input.sourceUrl)))return NextResponse.json({error:"Unsupported source"},{status:400});
      return NextResponse.json(await inspect(String(input.sourceUrl)));
    }
    topic=String(input.topic||"").trim().slice(0,160);
  } catch {return NextResponse.json({error:"Invalid request"},{status:400});}
  if(topic.length<3)return NextResponse.json({error:"Enter at least three characters."},{status:400});
  const words=topic.toLowerCase().split(/\W+/).filter(x=>x.length>2 && !["vs","the","and","india"].includes(x));
  const match=EDITIONS.filter(e=>words.length>0 && words.every(w=>e.topic.toLowerCase().includes(w))).sort((a,b)=>a.topic.length-b.topic.length)[0];
  if(match) {
    const results=await Promise.all(match.sources.map(async s=>({...s,...await inspect(s.url)})));
    return NextResponse.json({edition:match,results,mode:"curated",checked:new Date().toISOString().slice(0,10)});
  }
  // Bing's RSS endpoint supplies candidate links. Only approved publisher domains are returned.
  try {
    const r=await fetch("https://www.bing.com/search?format=rss&q="+encodeURIComponent(topic+" India automotive specifications manufacturer"),{
      signal:AbortSignal.timeout(15000),cache:"no-store",redirect:"error"
    });
    if(!r.ok)throw new Error("Search unavailable");
    const xml=await r.text();
    const results=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m=>{
      const item=m[1],url=clean(item.match(/<link>([\s\S]*?)<\/link>/)?.[1]||"");
      return {url,title:clean(item.match(/<title>([\s\S]*?)<\/title>/)?.[1]||""),description:clean(item.match(/<description>([\s\S]*?)<\/description>/)?.[1]||""),status:"Candidate"};
    }).filter(x=>permitted(x.url)).slice(0,8);
    return NextResponse.json({results,mode:"search",checked:new Date().toISOString().slice(0,10)});
  } catch {
    return NextResponse.json({results:[],mode:"unavailable",checked:new Date().toISOString().slice(0,10),error:"Online search is unavailable. Review a curated edition or retry when the server has internet access."});
  }
}
