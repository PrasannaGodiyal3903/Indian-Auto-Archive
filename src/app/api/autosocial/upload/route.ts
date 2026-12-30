import sharp from "sharp";
import { admin, rate, sameOrigin } from "@/lib/autosocial/auth";
import { db, event, storage } from "@/lib/autosocial/db";
export const runtime="nodejs";
export async function POST(req:Request) {
  if(!sameOrigin(req) || !await admin()) return Response.json({error:"Unauthorized"},{status:401});
  try {
    if(!await rate("upload",15)) return Response.json({error:"Rate limited"},{status:429});
    if(Number(req.headers.get("content-length")??0)>16000000) throw new Error("File too large");
    const form=await req.formData(), file=form.get("file");
    const field=(name:string,max=300)=>{
      const s=String(form.get(name)??"").trim();
      if(s.length<2 || s.length>max) throw new Error("Invalid "+name);
      return s;
    };
    const vehicle=field("vehicle",80), generation=field("generation",100), photographer=field("photographer");
    const license=field("license"), rights=field("rights",500), original=new URL(field("original",1000));
    if(original.protocol!=="https:" || original.username || original.password || form.get("confirmed")!=="true")
      throw new Error("Confirm the photo identity, quality and redistribution rights");
    if(!(file instanceof File) || file.size>15000000 || !["image/jpeg","image/png","image/webp"].includes(file.type))
      throw new Error("Invalid image file");
    const bytes=Buffer.from(await file.arrayBuffer());
    const image=sharp(bytes,{limitInputPixels:50000000,failOn:"error"}).rotate();
    const meta=await image.metadata();
    if(!meta.width || !meta.height || meta.width<1920 || meta.height<1080) throw new Error("Minimum size is 1920 × 1080");
    const jpeg=await image.jpeg({quality:92}).toBuffer();
    if(jpeg.length>15000000) throw new Error("Encoded image too large");
    const path="research/"+crypto.randomUUID()+".jpg";
    await storage(path,jpeg,"autosocial-research");
    await db("autosocial_image_assets","POST",{original_url:original.toString(),storage_path:path,photographer,license,
      copyright:photographer,width:meta.width,height:meta.height,vehicle,generation,image_type:"editorial",
      rights_evidence:rights,rights_status:"approved",verified_by:"administrator",verified_at:new Date().toISOString()});
    await event("Licensed photo uploaded",{vehicle,license});
    return Response.json({ok:true});
  } catch(e){return Response.json({error:e instanceof Error?e.message:"Upload failed"},{status:400});}
}
