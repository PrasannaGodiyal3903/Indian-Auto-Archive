import { admin } from "@/lib/autosocial/auth";
import { storage } from "@/lib/autosocial/db";
export async function GET(_:Request,{params}:{params:Promise<{post:string;file:string}>}) {
  if(!await admin()) return new Response("Unauthorized",{status:401});
  const {post,file}=await params;
  if(!/^[0-9a-f-]{36}$/i.test(post) || !/^[0-9a-f-]{36}-[1-8]\.jpg$/i.test(file))
    return new Response("Invalid path",{status:400});
  try {
    const bytes=await storage(post+"/"+file,undefined,"autosocial-research") as Buffer;
    return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/jpeg","Cache-Control":"private, no-store"}});
  } catch{return new Response("Not found",{status:404});}
}
