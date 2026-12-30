import "server-only";
import { type Claim } from "./db";
import { allowedUrl as hostIn, extractUrl } from "./sources";
export { research } from "./editorial";
export const categories=["news","spotlight","comparison","engineering","manufacturer","history","ev"] as const;
export function categoryForDay(date=new Date()) {
  const day=new Intl.DateTimeFormat("en-US",{weekday:"short",timeZone:"Asia/Kolkata"}).format(date);
  return ({Mon:"news",Tue:"spotlight",Wed:"comparison",Thu:"engineering",Fri:"news",Sat:"manufacturer",Sun:"history"} as Record<string,string>)[day]??"ev";
}
export { discoverPhoto } from "./photos";
export async function verifySources(claims:Claim[],automatic:boolean) {
  const urls=[...new Set(claims.flatMap(c=>[c.sourceUrl,c.corroborationUrl]).filter(Boolean))];
  await Promise.all(urls.map(async url=>{
    if(!hostIn(url)) throw new Error("Unsupported evidence URL");
    const doc=await extractUrl(url);
    const quotes=claims.flatMap(c=>[c.sourceUrl===url?c.quote:"",c.corroborationUrl===url?c.corroborationQuote:""]).filter(Boolean);
    if(quotes.some(q=>!doc.text.includes(q))) throw new Error("Evidence has changed");
    if(automatic && doc.official && (!doc.published || Date.now()-Date.parse(doc.published)>72*3600000 || !Number.isFinite(Date.parse(doc.published)) || Date.parse(doc.published)>Date.now()))
      throw new Error("News evidence is no longer current");
  }));
}
