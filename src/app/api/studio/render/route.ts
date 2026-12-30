import sharp from "sharp";
import path from "path";
import { readFile } from "fs/promises";
import { z } from "zod";
import assets from "@/data/studio-assets.json";
import { composeEditorial, type EmbeddedImage } from "@/lib/studio-svg";
import type { EditorialSlide } from "@/lib/studio-editorial";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const schema=z.object({
  slide:z.object({
    title:z.string().max(85),copy:z.string().max(280),
    layout:z.enum(["cover","design","cabin","power","price","features","verdict","closing"]),
    images:z.array(z.object({url:z.string().max(200),source:z.string().max(1000),label:z.string().max(100),data:z.string().max(9000000).optional()})).max(2),
    metrics:z.array(z.object({name:z.string().max(35),value:z.number().finite().nonnegative().max(1000000),unit:z.string().max(20),display:z.string().max(35).optional()})).max(4).optional(),
    matrix:z.object({columns:z.tuple([z.string().max(30),z.string().max(30)]),rows:z.array(z.object({label:z.string().max(30),values:z.tuple([z.string().max(35),z.string().max(35)])})).max(4)}).optional(),
    recommendations:z.array(z.object({label:z.string().max(35),copy:z.string().max(110)})).max(2).optional(),
    sourceIds:z.array(z.string()).max(20),factIds:z.array(z.string()).max(20)
  }),
  direction:z.enum(["Cinematic","Atelier","Technical"]),size:z.enum(["Portrait","Square","Story"]),
  index:z.number().int().min(0).max(7),total:z.number().int().min(1).max(8),
  website:z.string().max(200).refine(s=>{try{return ["http:","https:"].includes(new URL(s).protocol);}catch{return false;}})
});
const allowed=new Map(Object.values(assets).map(a=>[a.url,a]));
const cache=new Map<string,Promise<EmbeddedImage>>();
function embed(url:string) {
  let p=cache.get(url);
  if(!p) {
    p=(async()=>{
      const file=path.join(process.cwd(),"public",url.replace(/^\//,""));
      const original=await readFile(file), meta=await sharp(original).metadata();
      if(!meta.width||!meta.height)throw new Error("Invalid image");
      const bytes=await sharp(original).jpeg({quality:93}).toBuffer();
      return {data:"data:image/jpeg;base64,"+bytes.toString("base64"),width:meta.width,height:meta.height};
    })();cache.set(url,p);
  }
  return p;
}
export async function POST(req:Request) {
  let input:z.infer<typeof schema>;
  try {input=schema.parse(await req.json());} catch {return Response.json({error:"Invalid artwork configuration"},{status:400});}
  if(input.slide.images.some(i=>!allowed.has(i.url) && !i.data))return Response.json({error:"Select a library image or upload a licensed image"},{status:400});
  try {
    const images=await Promise.all(input.slide.images.map(async i=>{
      if(allowed.has(i.url))return embed(i.url);
      const match=i.data?.match(/^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
      if(!match)throw new Error("Invalid image");
      const buffer=await sharp(Buffer.from(match[1],"base64"),{limitInputPixels:25000000}).resize({width:1800,height:2200,fit:"inside",withoutEnlargement:true}).jpeg({quality:93}).toBuffer();
      const meta=await sharp(buffer).metadata();
      return {data:"data:image/jpeg;base64,"+buffer.toString("base64"),width:meta.width!,height:meta.height!};
    }));
    const {svg,warnings}=composeEditorial(input.slide as EditorialSlide,input.direction,input.size,images,input.index,input.total,input.website);
    const png=await sharp(Buffer.from(svg)).png().toBuffer();
    return new Response(new Uint8Array(png),{headers:{"Content-Type":"image/png","Cache-Control":"no-store","X-Studio-Warnings":encodeURIComponent(JSON.stringify(warnings))}});
  } catch {return Response.json({error:"Artwork rendering failed"},{status:500});}
}
