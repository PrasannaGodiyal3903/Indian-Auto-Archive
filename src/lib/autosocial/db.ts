import "server-only";
export type Post = {
  id:string; topic:string; topic_key:string; category:string; status:string; confidence:string;
  caption:string; hashtags:string[]; research:{claims?:Claim[]; vehicles?:string[]; conflict?:boolean};
  quality:{passed?:boolean; issues?:string[]}; scheduled_at:string|null; published_at:string|null;
  media_id:string|null; container_id:string|null; auto_eligible:boolean; initial_batch:boolean; created_at:string;
};
export type Claim = {text:string; sourceUrl:string; quote:string; corroborationUrl:string; corroborationQuote:string};
export type Slide = {id:string; post_id:string; slide_number:number; storage_path:string; public_url:string; alt_text:string; validation:{passed:boolean}; content:{title:string; copy:string; assetId?:string}};
export type Asset = {id:string; original_url:string; storage_path:string; photographer:string; license:string; copyright:string; width:number; height:number; vehicle:string; generation:string; image_type:string; rights_evidence:string; rights_status:string; verified_at:string|null};
function config() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url || !key || !/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(url)) throw new Error("Supabase service configuration is missing");
  return {url,key};
}
export async function db<T>(path:string, method="GET", body?:unknown):Promise<T> {
  const {url,key}=config();
  const r=await fetch(url+"/rest/v1/"+path,{method,cache:"no-store",signal:AbortSignal.timeout(20000),
    headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:"return=representation,resolution=merge-duplicates"},
    body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok) throw new Error("Database request failed ("+r.status+"): "+(await r.text()).slice(0,350));
  const s=await r.text(); return (s?JSON.parse(s):null) as T;
}
export async function storage(path:string, bytes?:Buffer, bucket="autosocial"):Promise<string|Buffer> {
  const {url,key}=config();
  const encoded=path.split("/").map(encodeURIComponent).join("/");
  const r=await fetch(url+"/storage/v1/object/"+bucket+"/"+encoded,{method:bytes?"POST":"GET",
    headers:{apikey:key,Authorization:"Bearer "+key,...(bytes?{"Content-Type":"image/jpeg","x-upsert":"false"}:{})},
    body:bytes?new Uint8Array(bytes):undefined,signal:AbortSignal.timeout(30000),cache:"no-store"});
  if(!r.ok) throw new Error("Storage request failed ("+r.status+")");
  return bytes?url+"/storage/v1/object/public/"+bucket+"/"+encoded:Buffer.from(await r.arrayBuffer());
}
export const event = (name:string, details:unknown={},postId?:string) =>
  db("autosocial_events","POST",{event:name,details,post_id:postId??null});
export const getPost = async(id:string) => (await db<Post[]>("autosocial_posts?id=eq."+encodeURIComponent(id)))[0];
export const slidesFor = (id:string) => db<Slide[]>("autosocial_slides?post_id=eq."+encodeURIComponent(id)+"&order=slide_number.asc");
