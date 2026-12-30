import "server-only";
import { load } from "cheerio";
import { event } from "./db";

const official=["marutisuzuki.com","tatamotors.com","tatamotors.ev","mahindra.com","hyundai.com","hondacarindia.com","toyotabharat.com","skoda-auto.co.in","kia.com","mgmotor.co.in","volkswagen.co.in","pib.gov.in","bharatncap.com"];
const press=["autocarindia.com","carwale.com","cardekho.com","team-bhp.com","zigwheels.com","v3cars.com","overdrive.in","rushlane.com"];
export type Plan={category:string;topic:string;queries:string[];terms:string[]};
export type Document={url:string;title:string;text:string;published:string|null;official:boolean;retrieved:string};
const officialReferences:Record<string,string[]>={
  "Škoda Kylaq powertrain":["https://www.skoda-auto.co.in/models/kylaq/kylaq/engine"],
  "Maruti Suzuki e VITARA deliveries":["https://www.marutisuzuki.com/corporate/media/press-releases/2026/february/india-goes-electric-with-maruti-suzuki-e-vitara-introductory-baas-price-starts"],
  "Mahindra BE 6 electric SUV":["https://auto.mahindra.com/press-release/mahindra-esuvs-to-open-bookings-from-fourteenth-feb.html",
    "https://auto.mahindra.com/hi-in/press-release/both-built-on-mahindras-electric-origin-architecture-inglo.html"],
  "Hyundai CRETA Electric battery choices":["https://www.hyundai.com/in/en/find-a-car/creta-electric/specification"],
  "Škoda Slavia powertrains":["https://www.skoda-auto.co.in/models/slavia/slavia"],
  "Maruti Jimny and Mahindra Thar ROXX":["https://www.marutisuzuki.com/corporate/media/press-releases/2023/january/maruti-suzuki-further-strengthens-its-suv-line-up","https://auto.mahindra.com/press-release/mahindra-launches-the-suv-thar-roxx.html"],
  "Tata acti.ev electric architecture":["https://static-assets.tatamotors.com/Production/www-tatamotors-com-NEW/wp-content/uploads/2024/01/PR-Tata-Passenger-Electric-Mobility-launches-Pure-EV-architecture-acti.ev_.pdf"],
  "Maruti 800 India history":["https://www.marutisuzuki.com/corporate/media/press-releases/2008/december/maruti-suzuki-completes-25-years"],
  "Tata Sierra and Indica milestones":["https://www.tatamotors.com/wp-content/uploads/2023/11/Tata-Motors-Corporate-Presentation-2023.pdf"]
};
export const plans:Plan[]=[
  {category:"spotlight",topic:"Škoda Kylaq powertrain",queries:["Skoda Kylaq India specifications engine 1.0 TSI","Skoda Kylaq India review engine transmission"],terms:["kylaq"]},
  {category:"news",topic:"Maruti Suzuki e VITARA deliveries",queries:["Maruti Suzuki e VITARA India deliveries battery launch","e VITARA India launch battery specifications"],terms:["vitara","electric"]},
  {category:"news",topic:"Mahindra BE 6 electric SUV",queries:["Mahindra BE 6 India battery variants launch","Mahindra BE 6 India specifications battery"],terms:["mahindra","be 6"]},
  {category:"ev",topic:"Hyundai CRETA Electric battery choices",queries:["Hyundai Creta Electric India battery MIDC range","Creta Electric 42 51.4 battery India range"],terms:["creta","electric"]},
  {category:"spotlight",topic:"Škoda Slavia powertrains",queries:["Skoda Slavia India engine transmission specifications","Slavia India 1.0 1.5 TSI gearbox"],terms:["slavia"]},
  {category:"comparison",topic:"Maruti Jimny and Mahindra Thar ROXX",queries:["Maruti Jimny India 4WD specifications engine","Mahindra Thar Roxx India 4x4 engine specifications"],terms:["jimny|roxx"]},
  {category:"manufacturer",topic:"Honda City e HEV hybrid technology",queries:["Honda City e HEV India hybrid powertrain","Honda City e HEV India hybrid drive modes"],terms:["city","hybrid|e hev"]},
  {category:"comparison",topic:"Škoda Slavia and Kushaq engines",queries:["Skoda Slavia India engine transmission","Skoda Kushaq India engine transmission"],terms:["slavia|kushaq"]},
  {category:"engineering",topic:"Active cylinder technology",queries:["Skoda India active cylinder technology 1.5 TSI","Skoda cylinder deactivation light load TSI India"],terms:["cylinder","active|deactivation"]},
  {category:"engineering",topic:"Regenerative braking in EVs",queries:["Hyundai India regenerative braking electric vehicles energy","electric car regenerative braking India motor energy"],terms:["regenerative","braking"]},
  {category:"ev",topic:"EV battery management systems",queries:["Hyundai India EV battery management system charging temperature","electric vehicle battery management system India"],terms:["battery","management"]},
  {category:"manufacturer",topic:"Tata acti.ev electric architecture",queries:["Tata Motors acti ev architecture India electric platform","Tata acti.ev architecture battery platform launch"],terms:["acti ev|acti.ev"]},
  {category:"history",topic:"Maruti 800 India history",queries:["Maruti 800 first rolled off 1983 India history","Maruti Suzuki 800 first car 1983 anniversary"],terms:["maruti","800"]},
  {category:"history",topic:"Tata Sierra and Indica milestones",queries:["Tata Sierra Indica India history launch 1991 1998","Tata Motors Sierra Indica history milestones"],terms:["sierra|indica"]},
];
export function allowedUrl(raw:string) {
  try {
    const u=new URL(raw);
    return u.protocol==="https:" && !u.username && !u.password && !u.port &&
      [...official,...press].some(d=>u.hostname===d || u.hostname.endsWith("."+d));
  } catch{return false;}
}
const isOfficial=(raw:string)=>official.some(d=>new URL(raw).hostname===d || new URL(raw).hostname.endsWith("."+d));
export const normalize=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9.]+/g," ").trim();
export function relevant(text:string,terms:string[]) {
  const n=" "+normalize(text).replace(/\./g," ")+" ";
  return terms.every(group=>group.split("|").some(term=>n.includes(" "+normalize(term).replace(/\./g," ")+" ")));
}
export async function extractUrl(raw:string):Promise<Document> {
  let url=raw;
  for(let step=0;step<4;step++) {
    if(!allowedUrl(url)) throw new Error("Source URL is outside the approved publishers");
    const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(15000),cache:"no-store",
      headers:{"User-Agent":"Mozilla/5.0 (compatible; IndianAutoArchiveResearch/1.0)",Accept:"text/html"}});
    if(r.status>=300 && r.status<400) {
      const location=r.headers.get("location");if(!location) throw new Error("Redirect without location");
      url=new URL(location,url).toString();continue;
    }
    if(!r.ok) throw new Error("Source HTTP "+r.status);
    if(r.headers.get("content-type")?.includes("pdf") || /\.pdf(?:$|[?#])/i.test(url)) {
      if(Number(r.headers.get("content-length")??0)>12000000) throw new Error("PDF exceeds size limit");
      const bytes=Buffer.from(await r.arrayBuffer());if(bytes.length>12000000) throw new Error("PDF exceeds size limit");
      const {PDFParse}=await import("pdf-parse");
      const parser=new PDFParse({data:bytes});
      try {
        const result=await parser.getText({first:30});
        const text=result.text.replace(/\s+/g," ").trim().slice(0,18000);
        if(text.length<120) throw new Error("Source has insufficient readable content");
        return {url,title:decodeURIComponent(new URL(url).pathname.split("/").pop()??"Manufacturer PDF"),
          text,published:null,official:isOfficial(url),retrieved:new Date().toISOString()};
      } finally {await parser.destroy();}
    }
    if(!r.headers.get("content-type")?.includes("html")) throw new Error("Source is not an HTML article");
    const html=(await r.text()).slice(0,2500000), $=load(html);
    const title=($("meta[property='og:title']").attr("content")||$("h1").first().text()||$("title").text()).trim();
    const date=$("meta[property='article:published_time']").attr("content")||$("meta[itemprop='datePublished']").attr("content")||
      html.match(/"datePublished"\s*:\s*"([^"]+)/i)?.[1]||null;
    $("script,style,nav,header,footer,aside,form,iframe,noscript,svg,button").remove();
    const root=$("article").first().length?$("article").first():$("main").first().length?$("main").first():$("body");
    const blocks=root.find("h1,h2,h3,h4,p,li,tr,dd").map((_,el)=>$(el).text().replace(/\s+/g," ").trim()).get()
      .filter(s=>s.length>=20);
    const description=$("meta[name='description']").attr("content")||$("meta[property='og:description']").attr("content")||"";
    const text=[title,description,...blocks].filter(Boolean).join(" ").replace(/\s+/g," ").slice(0,18000);
    if(text.length<120) throw new Error("Source has insufficient readable content");
    return {url,title,text,published:date,official:isOfficial(url),retrieved:new Date().toISOString()};
  }
  throw new Error("Too many source redirects");
}
export async function searchSources(plan:Plan):Promise<Document[]> {
  const key=process.env.BRAVE_SEARCH_API_KEY;
  if(!key) throw new Error("BRAVE_SEARCH_API_KEY is missing.");
  const candidates=new Set<string>(officialReferences[plan.topic]??[]);let total=0, rejected=0;
  const queries=[...plan.queries,plan.topic+" India site:autocarindia.com",plan.topic+" India site:carwale.com"];
  for(const q of queries) {
    let r:Response|undefined;
    for(let attempt=0;attempt<3;attempt++) {
      try {r=await fetch("https://api.search.brave.com/res/v1/web/search?"+new URLSearchParams({q,count:"20",country:"IN"}),
        {headers:{"X-Subscription-Token":key,Accept:"application/json"},signal:AbortSignal.timeout(20000)});}
      catch {if(attempt===2) throw new Error("Brave network request failed.");}
      if(r && r.status!==429 && r.status<500) break;
      if(attempt<2) await new Promise(resolve=>setTimeout(resolve,1000*2**attempt));
    }
    if(!r || !r.ok) throw new Error("Brave Search failed (HTTP "+(r?.status??"network")+"). Check key and quota.");
    const data=await r.json() as {web?:{results?:{url?:string;title?:string}[]}};
    if(!Array.isArray(data.web?.results)) {
      if(!data.web) {await event("Brave returned no web results",{query:q});continue;}
      throw new Error("Brave returned an unexpected response structure.");
    }
    for(const item of data.web.results) {
      total++;
      if(!item.url || !allowedUrl(item.url)) {rejected++;continue;}
      candidates.add(item.url);
    }
  }
  // Read official pages first, while retaining independent publications.
  const all=[...candidates];
  const score=(url:string)=>plan.terms.reduce((n,t)=>n+Number(t.split("|").some(w=>normalize(url).includes(normalize(w)))),0);
  const rank=(a:string,b:string)=>score(b)-score(a);
  const urls=[...all.filter(isOfficial).sort(rank).slice(0,6),...all.filter(u=>!isOfficial(u)).sort(rank).slice(0,10)];
  const docs:Document[]=[];const failures:Record<string,number>={};
  for(let offset=0;offset<urls.length;offset+=4) {
    await Promise.all(urls.slice(offset,offset+4).map(async url=>{
      try {
        const doc=await extractUrl(url);
        if(!relevant(doc.title+" "+doc.text.slice(0,4500),plan.terms)) {rejected++;return;}
        if(!docs.some(d=>d.url===doc.url)) docs.push(doc);
      } catch(e) {
        const reason=e instanceof Error?e.message:"Fetch failed";
        const safe=/^Source HTTP \d+$|^Source is not an HTML article$|^Source has insufficient readable content$/.test(reason)?reason:"Source retrieval failed";
        failures[safe]=(failures[safe]??0)+1;
      }
    }));
  }
  await event("Sources discovered",{query:plan.topic,results:total,allowed:candidates.size,usable:docs.length,rejected,failures});
  if(docs.length<2) throw new Error("Insufficient relevant accessible sources for "+plan.topic+
    " ("+docs.length+" usable of "+total+" results). "+JSON.stringify(failures));
  return docs;
}
