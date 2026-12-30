import { admin } from "@/lib/autosocial/auth";
import { db, storage, type Asset } from "@/lib/autosocial/db";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
  if(!await admin()) return new Response("Unauthorized",{status:401});
  const {id}=await params;
  if(!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Invalid ID",{status:400});
  const a=(await db<Asset[]>("autosocial_image_assets?id=eq."+id))[0];
  if(!a) return new Response("Not found",{status:404});
  const bytes=await storage(a.storage_path,undefined,"autosocial-research") as Buffer;
  return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/jpeg","Cache-Control":"private, no-store"}});
}
