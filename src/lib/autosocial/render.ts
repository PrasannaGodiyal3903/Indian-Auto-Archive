import "server-only";
import sharp from "sharp";
import { readFileSync } from "fs";
import path from "path";
import { parse } from "opentype.js";
import { chromium } from "playwright";
import { db, storage, type Asset, type Post } from "./db";
import { photoResolutionOK } from "./policy";

const font=parse((()=>{const b=readFileSync(path.join(process.cwd(),"src/assets/fonts/Manrope-700.ttf"));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer;})());
const escape=(s:string)=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
function text(s:string,x:number,y:number,size:number,color:string) {
  return `<path fill="${color}" d="${font.getPath(s,x,y,size,{kerning:true}).toPathData(2)}"/>`;
}
function lines(s:string,width:number,size:number) {
  const result:string[]=[];let line="";
  for(const w of s.split(/\s+/)) {
    const n=line?line+" "+w:w;
    if(line && font.getAdvanceWidth(n,size)>width){result.push(line);line=w;} else line=n;
  }
  if(line) result.push(line);return result;
}
export async function renderPost(post:Post,asset:Asset|null,only?:number,alternates:Asset[]=[]) {
  if(asset && (asset.rights_status!=="approved" || !asset.verified_at || !photoResolutionOK(asset.width,asset.height)))
    throw new Error("A verified, licensed high-resolution photo is required");
  const website=process.env.NEXT_PUBLIC_ARCHIVE_URL;
  if(!website || !/^https?:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(website)) throw new Error("Configure the archive origin for the CTA");
  const photos=await Promise.all((asset?[asset,...alternates.filter(a=>a.id!==asset.id && a.rights_status==="approved" &&
    a.verified_at && a.vehicle===asset.vehicle && a.generation===asset.generation && photoResolutionOK(a.width,a.height))].slice(0,3):[]).map(async a=>{
    const photo=await storage(a.storage_path,undefined,"autosocial-research") as Buffer;
    const jpeg=await sharp(photo,{limitInputPixels:50000000}).rotate().jpeg({quality:94}).toBuffer();
    return {asset:a,image:"data:image/jpeg;base64,"+jpeg.toString("base64")};
  }));
  const claims=post.research.claims??[];
  if(claims.length<3) throw new Error("Insufficient verified claims");
  if(claims.length!==6) throw new Error("An eight-slide carousel requires six verified claims");
  const pages=[{title:post.topic,copy:asset?.vehicle??"Indian Auto Archive editorial preview"},...claims.map(c=>({title:c.text,copy:new URL(c.sourceUrl).hostname})),
    {title:"Want to know more about these cars?",copy:"Explore detailed vehicle specifications, variants, prices, colours, comparisons, photographs and the latest automotive updates."}];
  const output:{storage_path:string;public_url:string;alt_text:string;validation:{passed:boolean};content:{title:string;copy:string;assetId?:string}}[]=[];
  const logo="data:image/png;base64,"+readFileSync(path.join(process.cwd(),"logo.png")).toString("base64");
  const browser=await chromium.launch({headless:true});
  try {
  const page=await browser.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
  await page.route("**/*",route=>route.abort());
  for(let i=0;i<pages.length;i++) {
    if(only!==undefined && i!==only-1) continue;
    const p=pages[i], closing=i===pages.length-1, cream="#f4f0e7", dark="#202320", red="#b73529";
    const selected=photos.length?photos[i%photos.length]:undefined;
    const elements:string[]=[`<rect width="1080" height="1350" fill="${closing?cream:dark}"/>`];
    const rect=(x:number,y:number,w:number,h:number,c:string)=>elements.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
    const t=(s:string,x:number,y:number,z:number,c:string)=>elements.push(text(s,x,y,z,c));
    const pic=(x:number,y:number,w:number,h:number)=>{
      if(selected) elements.push(`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${selected.asset.width} ${selected.asset.height}" preserveAspectRatio="xMidYMid slice"><image width="${selected.asset.width}" height="${selected.asset.height}" href="${escape(selected.image)}"/></svg>`);
    };
    const block=(s:string,x:number,y:number,w:number,z:number,c:string,max:number)=>{
      let rows=lines(s,w,z);
      while((rows.length>max || rows.some(r=>font.getAdvanceWidth(r,z)>w)) && z>Math.ceil(z*0.75) && z>38) {
        z-=2;rows=lines(s,w,z);
      }
      if(rows.length>max || rows.some(r=>font.getAdvanceWidth(r,z)>w)) throw new Error("Text exceeds slide bounds");
      rows.forEach((r,j)=>t(r,x,y+j*z*1.24,z,c));return rows.length*z*1.24;
    };
    if(closing) {
      rect(64,110,62,6,red);t("Indian Auto Archive",64,178,34,dark);
      elements.push(`<image x="64" y="192" width="76" height="76" href="${logo}"/>`);
      block(p.title,60,345,950,78,dark,3);
      block(p.copy,64,680,925,38,"#53564f",5);
      rect(64,1020,65,6,red);t("DISCOVER MORE AT INDIAN AUTO ARCHIVE",64,1095,28,dark);
      t(website.replace(/^https:\/\//,"").replace(/\/$/,""),64,1160,32,red);
    } else if(i===0 && !selected) {
      rect(64,120,65,6,red);t("INDIAN AUTO ARCHIVE",64,190,30,cream);
      block(p.title,60,410,960,94,cream,5);
      block(p.copy,64,1130,940,34,"#bfc3bc",3);
    } else if(i===0) {
      pic(0,0,1080,900);rect(0,900,1080,450,dark);rect(64,948,65,6,red);
      block(p.title,60,1050,960,76,cream,3);t("Indian Auto Archive",64,1300,27,cream);
    } else if(i%2===0 && selected && post.category!=="comparison") {
      const photoHeight=only!==undefined?625:555;
      pic(0,0,1080,photoHeight);
      rect(64,photoHeight+42,65,6,red);
      const used=block(p.title,60,photoHeight+125,960,52,cream,5);
      if(photoHeight+125+used>1230) throw new Error("Slide text exceeds footer");
      block(p.copy,64,1270,820,24,"#bfc3bc",1);
      t(String(i+1).padStart(2,"0")+" / "+String(pages.length).padStart(2,"0"),920,1310,22,cream);
    } else {
      rect(0,0,1080,1350,cream);
      rect(64,96,65,6,red);
      t("INDIAN AUTO ARCHIVE",64,155,25,dark);
      t(String(i).padStart(2,"0"),60,390,160,red);
      block(p.title,60,535,950,64,dark,6);
      rect(64,1130,65,6,red);
      block(p.copy,64,1220,900,26,"#53564f",2);
    }
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350">${elements.join("")}</svg>`;
    await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
    const bytes=await page.screenshot({type:"jpeg",quality:92});
    const meta=await sharp(bytes).metadata();
    if(meta.width!==1080 || meta.height!==1350) throw new Error("Invalid output dimensions");
    const storage_path=`${post.id}/${crypto.randomUUID()}-${i+1}.jpg`;
    let public_url:string;
    if(asset) public_url=await storage(storage_path,bytes) as string;
    else {
      await storage(storage_path,bytes,"autosocial-research");
      public_url="/api/autosocial/preview/"+storage_path;
    }
    output.push({storage_path,public_url,alt_text:closing||!selected?p.title:`${selected.asset.vehicle}. ${p.title}. Photo: ${selected.asset.photographer}, ${selected.asset.license}.`,
      validation:{passed:!!asset},content:{...p,...(selected?{assetId:selected.asset.id}:{})}});
  }
  } finally {await browser.close();}
  return output;
}
export async function installTextPreview(post:Post) {
  const slides=await renderPost(post,null);
  await db("autosocial_slides?post_id=eq."+post.id,"DELETE");
  await db("autosocial_slides","POST",slides.map((s,i)=>({...s,post_id:post.id,slide_number:i+1})));
}
export async function replaceSlide(post:Post,asset:Asset,number:number) {
  const rows=await renderPost(post,asset,number);
  if(!rows[0]) throw new Error("Slide does not exist");
  await db("autosocial_slides?post_id=eq."+post.id+"&slide_number=eq."+number,"PATCH",rows[0]);
}
export async function installSlides(post:Post,asset:Asset) {
  const alternates=await db<Asset[]>("autosocial_image_assets?rights_status=eq.approved&vehicle=eq."+encodeURIComponent(asset.vehicle));
  const slides=await renderPost(post,asset,undefined,alternates);
  await db("autosocial_slides?post_id=eq."+post.id,"DELETE");
  await db("autosocial_slides","POST",slides.map((s,i)=>({...s,post_id:post.id,slide_number:i+1})));
  return alternates.filter(a=>slides.some(s=>s.content.assetId===a.id));
}
