import "server-only";
import sharp from "sharp";
import { z } from "zod";
import { db, event, storage, type Asset } from "./db";
import { geminiJson, obj, bool, visionModel } from "./gemini";
import { normalize } from "./sources";
import { photoResolutionOK } from "./policy";

type Info={url:string;descriptionurl:string;width:number;height:number;extmetadata:Record<string,{value:string}>};
const clean=(s:string)=>s.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
// Exact Commons filenames found in the corresponding model's Wikipedia gallery.
// Metadata and visual identity are still checked before any use.
const galleryFiles:Record<string,string[]>={
  "maruti suzuki e vitara":["Suzuki e Vitara Auto Zuerich 2025 DSC 3426.jpg","Suzuki e Vitara Auto Zuerich 2025 DSC 3427.jpg"],
  "hyundai creta electric":["Hyundai Creta Electric SU2 EV PE (1).jpg","Hyundai Creta Electric SU2 EV PE (2).jpg"],
  "maruti suzuki jimny":["2021-2024 Suzuki Jimny XL.jpg","2021-2024 Suzuki Jimny XL rear.jpg"],
    "mahindra thar roxx":["Mahindra Thar ROXX on rocks (cropped).jpg","Mahindra Thar ROXX on dirt.jpg"],
    "tata punch ev":["Tata punch.ev.jpg"]
  ,"mahindra be 6":["Mahindra BE6 pic 1 (cropped).jpg","Mahindra BE6 pic 2.jpg"]
};
const photoName=(s:string)=>normalize(s).replace(/\./g," ");
function matchesVehicle(title:string,vehicle:string) {
  const key=photoName(vehicle),name=photoName(title);
  if(name.includes(key)) return true;
  if(key==="maruti suzuki e vitara") return name.includes("suzuki e vitara");
  if(key==="maruti suzuki jimny") return name.includes("suzuki jimny xl");
  if(key==="mahindra be 6") return name.includes("mahindra be6");
  return false;
}
async function galleryMetadata(vehicle:string):Promise<Record<string,{title:string;imageinfo?:Info[]}>> {
  const files=galleryFiles[photoName(vehicle)];if(!files) return {};
  const r=await fetch("https://commons.wikimedia.org/w/api.php?"+new URLSearchParams({
    action:"query",titles:files.map(f=>"File:"+f).join("|"),prop:"imageinfo",iiprop:"url|size|extmetadata",format:"json"
  }),{headers:{"User-Agent":"IndianAutoArchiveResearch/1.0"},signal:AbortSignal.timeout(20000)});
  if(!r.ok) return {};
  const body=await r.text();
  try {return (JSON.parse(body) as {query?:{pages?:Record<string,{title:string;imageinfo?:Info[]}>}}).query?.pages??{};}
  catch {return {};}
}
export function licenseUrl(license:string) {
  const m=license.match(/^CC BY(?:-SA)? ([\d.]+)$/i);
  if(m) return "https://creativecommons.org/licenses/"+(license.toUpperCase().includes("SA")?"by-sa/":"by/")+m[1]+"/";
  if(/^CC0(?: 1.0)?$/i.test(license)) return "https://creativecommons.org/publicdomain/zero/1.0/";
  return "";
}
async function commonsViaBrave(query:string):Promise<Record<string,{title:string;imageinfo?:Info[]}>> {
  const key=process.env.BRAVE_SEARCH_API_KEY;if(!key) throw new Error("Brave key missing");
  const r=await fetch("https://api.search.brave.com/res/v1/web/search?"+new URLSearchParams({
    q:"site:commons.wikimedia.org/wiki/File: "+query,count:"20"}),{headers:{"X-Subscription-Token":key,Accept:"application/json"},signal:AbortSignal.timeout(20000)});
  if(!r.ok) throw new Error("Commons fallback search HTTP "+r.status);
  const data=await r.json() as {web?:{results?:{url:string}[]}};
  const titles=(data.web?.results??[]).flatMap(x=>{
    try {
      const u=new URL(x.url),path=decodeURIComponent(u.pathname);
      return u.hostname==="commons.wikimedia.org" && path.startsWith("/wiki/File:")?[path.slice(6)]:[];
    } catch{return [];}
  });
  if(!titles.length) return {};
  const api=await fetch("https://commons.wikimedia.org/w/api.php?"+new URLSearchParams({
    action:"query",titles:titles.slice(0,12).join("|"),prop:"imageinfo",iiprop:"url|size|extmetadata",format:"json"
  }),{headers:{"User-Agent":"IndianAutoArchiveResearch/1.0"},signal:AbortSignal.timeout(25000)});
  if(!api.ok) throw new Error("Commons metadata HTTP "+api.status);
  const result=await api.json() as {query?:{pages?:Record<string,{title:string;imageinfo?:Info[]}>}};
  return result.query?.pages??{};
}
export async function discoverPhoto(vehicle:string,generation:string):Promise<Asset|null> {
  const query=vehicle.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9 ]/g," ").trim();
  let pages:Record<string,{title:string;imageinfo?:Info[]}>=await galleryMetadata(vehicle);
  for(let attempt=0;attempt<3 && !Object.keys(pages).length;attempt++) {
    const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrnamespace:"6",gsrlimit:"12",
      prop:"imageinfo",iiprop:"url|size|extmetadata",format:"json"});
    const r=await fetch("https://commons.wikimedia.org/w/api.php?"+params,{headers:{"User-Agent":"IndianAutoArchiveResearch/1.0"},
      signal:AbortSignal.timeout(25000)});
    if(!r.ok) throw new Error("Commons search HTTP "+r.status);
    const data=await r.json() as {error?:{code:string};query?:{pages?:typeof pages}};
    if(!data.error) {pages=data.query?.pages??{};break;}
    if(attempt===2) {pages=await commonsViaBrave(query);break;}
    await new Promise(resolve=>setTimeout(resolve,1000*2**attempt));
  }
  if(!Object.keys(pages).length) pages=await commonsViaBrave(query);
  const found:Asset[]=[];
  for(const page of Object.values(pages)) {
    const i=page.imageinfo?.[0];
    if(!i || !photoResolutionOK(i.width,i.height) || !/\.(?:jpe?g|png|webp)$/i.test(new URL(i.url).pathname) ||
      new URL(i.url).hostname!=="upload.wikimedia.org" || new URL(i.descriptionurl).hostname!=="commons.wikimedia.org") continue;
    // Search can return similarly named bicycles, other models and petrol variants.
    // Only queue candidates whose title explicitly identifies the requested vehicle.
    if(!matchesVehicle(page.title,vehicle)) continue;
    const meta=i.extmetadata,license=clean(meta.LicenseShortName?.value??""),licenseLink=licenseUrl(license);
    const author=clean(meta.Artist?.value??"");
    if(!licenseLink || !author || /^unknown$/i.test(author)) continue;
    const existing=await db<Asset[]>("autosocial_image_assets?original_url=eq."+encodeURIComponent(i.descriptionurl)+"&vehicle=eq."+encodeURIComponent(vehicle));
    if(existing[0]) {if(existing[0].rights_status!=="revoked") found.push(existing[0]);continue;}
    const r=await fetch(i.url,{redirect:"error",signal:AbortSignal.timeout(25000)});
    if(!r.ok || Number(r.headers.get("content-length")??0)>15000000) continue;
    const bytes=Buffer.from(await r.arrayBuffer());if(bytes.length>15000000) continue;
    const jpeg=await sharp(bytes,{limitInputPixels:50000000}).rotate().jpeg({quality:93}).toBuffer();
    let verified=false;
    const named=matchesVehicle(page.title,vehicle);
    if(named) {
      try {
        const small=await sharp(jpeg).resize({width:1024,withoutEnlargement:true}).jpeg().toBuffer();
        const verdict=await geminiJson<{photograph:boolean;sharp:boolean;watermark:boolean;identityMatches:boolean}>([
          {role:"user",parts:[{text:"Inspect this image for editorial use. Expected vehicle: "+vehicle+
            ". Commons title: "+page.title+". Be conservative. Identity must match the named model and generation. "+
            (photoName(vehicle)==="maruti suzuki jimny"?"The Suzuki Jimny XL is the five-door version; reject three-door versions. ":"")+
            ". Return the four booleans."},
            {inlineData:{mimeType:"image/jpeg",data:small.toString("base64")}}]}
        ],obj({photograph:bool,sharp:bool,watermark:bool,identityMatches:bool}),visionModel());
        const v=z.object({photograph:z.boolean(),sharp:z.boolean(),watermark:z.boolean(),identityMatches:z.boolean()}).parse(verdict);
        verified=v.photograph && v.sharp && !v.watermark && v.identityMatches;
      } catch(e){await event("Photo verification deferred",{reason:e instanceof Error?e.message:"Vision failed"});}
    }
    const path="research/"+crypto.randomUUID()+".jpg";
    await storage(path,jpeg,"autosocial-research");
    const rows=await db<Asset[]>("autosocial_image_assets","POST",{original_url:i.descriptionurl,storage_path:path,
      photographer:author.slice(0,300),license,copyright:clean(meta.Credit?.value??author).slice(0,500),
      width:i.width,height:i.height,vehicle,generation:verified?(generation||vehicle):generation,image_type:"exterior",
      rights_evidence:licenseLink,rights_status:verified?"approved":"pending",
      ...(verified?{verified_by:"Commons license, filename and Gemini vision",verified_at:new Date().toISOString()}:{})});
    found.push(rows[0]);if(verified || found.length>=3) break;
  }
  return found.find(a=>a.rights_status==="approved")??found[0]??null;
}
