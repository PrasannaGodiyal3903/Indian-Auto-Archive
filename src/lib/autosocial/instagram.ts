import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { db, event, type Post, type Slide } from "./db";

function key() {
  const raw=Buffer.from(process.env.AUTOSOCIAL_TOKEN_KEY??"","base64");
  if(raw.length!==32) throw new Error("Configure a base64 32-byte token encryption key");
  return raw;
}
function encrypt(token:string) {
  const iv=randomBytes(12), c=createCipheriv("aes-256-gcm",key(),iv);
  const data=Buffer.concat([c.update(token,"utf8"),c.final()]);
  return Buffer.concat([iv,c.getAuthTag(),data]).toString("base64");
}
function decrypt(value:string) {
  const b=Buffer.from(value,"base64"), c=createDecipheriv("aes-256-gcm",key(),b.subarray(0,12));
  c.setAuthTag(b.subarray(12,28));return Buffer.concat([c.update(b.subarray(28)),c.final()]).toString("utf8");
}
type Connection={encrypted_token:string;user_id:string;expires_at:string};
export async function connection() {
  return (await db<Connection[]>("autosocial_connections?id=eq.true"))[0];
}
async function jsonFetch(url:string,init?:RequestInit):Promise<Record<string,unknown>> {
  const safeRead=(!init?.method || init.method==="GET") && !url.includes("/access_token");
  for(let attempt=0;attempt<4;attempt++) {
    let r:Response;
    try {r=await fetch(url,{...init,signal:AbortSignal.timeout(25000),cache:"no-store"});}
    catch {
      if(!safeRead || attempt===3) throw new Error("Meta API connection failed");
      await new Promise(resolve=>setTimeout(resolve,500*2**attempt));continue;
    }
    if(safeRead && (r.status===429 || r.status>=500) && attempt<3) {
      await new Promise(resolve=>setTimeout(resolve,500*2**attempt));continue;
    }
    const data=await r.json() as Record<string,unknown>;
    // Meta errors can contain request details. Keep tokens and raw responses out of logs.
    if(!r.ok || data.error) throw new Error("Meta API error "+r.status);
    return data;
  }
  throw new Error("Meta API request failed");
}
export const redirectUri=()=> (process.env.NEXT_PUBLIC_ARCHIVE_URL??"").replace(/\/$/,"")+"/api/autosocial/oauth/callback";
export async function exchange(code:string) {
  const form=new URLSearchParams({client_id:process.env.META_APP_ID??"",client_secret:process.env.META_APP_SECRET??"",
    grant_type:"authorization_code",redirect_uri:redirectUri(),code});
  const short=await jsonFetch("https://api.instagram.com/oauth/access_token",{method:"POST",body:form});
  const q=new URLSearchParams({grant_type:"ig_exchange_token",client_secret:process.env.META_APP_SECRET??"",access_token:String(short.access_token)});
  const long=await jsonFetch("https://graph.instagram.com/access_token?"+q);
  if(!long.access_token || !long.expires_in || !short.user_id) throw new Error("Incomplete token response");
  await db("autosocial_connections?on_conflict=id","POST",{id:true,encrypted_token:encrypt(String(long.access_token)),
    user_id:String(short.user_id),expires_at:new Date(Date.now()+Number(long.expires_in)*1000).toISOString()});
}
export async function refresh() {
  const c=await connection();if(!c) return;
  if(Date.parse(c.expires_at)-Date.now()>10*86400000) return;
  const q=new URLSearchParams({grant_type:"ig_refresh_token",access_token:decrypt(c.encrypted_token)});
  const data=await jsonFetch("https://graph.instagram.com/refresh_access_token?"+q);
  if(!data.access_token || !data.expires_in) throw new Error("Incomplete refresh response");
  await db("autosocial_connections?id=eq.true","PATCH",{encrypted_token:encrypt(String(data.access_token)),
    expires_at:new Date(Date.now()+Number(data.expires_in)*1000).toISOString(),refreshed_at:new Date().toISOString()});
}
async function context() {
  const c=await connection(), version=process.env.META_GRAPH_VERSION;
  if(!c || Date.parse(c.expires_at)<=Date.now() || !version || !/^v\d+\.\d+$/.test(version))
    throw new Error("Instagram connection or supported Graph API version missing");
  const base="https://graph.instagram.com/"+version+"/", token=decrypt(c.encrypted_token);
  const call=async(path:string,params:Record<string,string>={},method="GET")=>{
    const q=new URLSearchParams(params);
    return jsonFetch(base+path+(method==="GET"?"?"+q:""),{method,
      headers:{Authorization:"Bearer "+token},...(method==="POST"?{body:q}:{})});
  };
  return {id:c.user_id,call};
}
export async function checkConnection() {
  const {id,call}=await context(); await call(id,{fields:"id,username"});return true;
}
export async function reconcile(post:Post,mediaId?:string) {
  if(post.status!=="publishing") throw new Error("Only uncertain publications can be reconciled");
  const {id,call}=await context();
  if(mediaId) {
    const list=await call(id+"/media",{fields:"id,caption,permalink",limit:"100"});
    const media=(list.data as {id:string;caption?:string;permalink?:string}[]|undefined)?.find(m=>m.id===mediaId);
    const expected=[post.caption,post.hashtags.join(" ")].filter(Boolean).join("\n\n");
    if(!media || media.caption!==expected) throw new Error("Media does not match this account and caption");
    await db("autosocial_publications","POST",{post_id:post.id,media_id:media.id,published_url:media.permalink??null,
      published_at:new Date().toISOString(),status:"published",response:{id:media.id,reconciled:true}});
    await db("autosocial_posts?id=eq."+post.id,"PATCH",{status:"published",media_id:media.id,published_at:new Date().toISOString()});
  } else {
    if(post.container_id) {
      const status=await call(post.container_id,{fields:"status_code"});
      if(!["ERROR","EXPIRED"].includes(String(status.status_code))) throw new Error("Container may still be live; provide the published media ID");
    }
    await db("autosocial_posts?id=eq."+post.id,"PATCH",{status:"pending",container_id:null,auto_eligible:false});
  }
  await event("Publication reconciled",{mediaId:mediaId??null},post.id);
}
export async function publish(post:Post,slides:Slide[]) {
  const {id,call}=await context();
  const ready=async(container:string)=>{
    for(let i=0;i<12;i++) {
      const status=await call(container,{fields:"status_code"});
      if(status.status_code==="FINISHED") return;
      if(status.status_code==="ERROR" || status.status_code==="EXPIRED") throw new Error("Media container failed");
      if(status.status_code==="PUBLISHED") throw new Error("Container already published; reconcile manually");
      await new Promise(r=>setTimeout(r,5000));
    }
    throw new Error("Container processing timed out");
  };
  const limits=await call(id+"/content_publishing_limit",{fields:"config,quota_usage"});
  const row=(limits.data as {quota_usage:number;config:{quota_total:number}}[]|undefined)?.[0];
  if(!row || row.quota_usage>=row.config.quota_total) throw new Error("Instagram publishing limit reached or unavailable");
  if(!slides.length || slides.length>10 || slides.some(s=>!s.public_url.startsWith("https://") || !s.validation.passed))
    throw new Error("Invalid media assets");
  const caption=[post.caption,post.hashtags.join(" ")].filter(Boolean).join("\n\n");
  let container=post.container_id;
  if(!container) {
    if(slides.length===1) {
      const c=await call(id+"/media",{image_url:slides[0].public_url,caption},"POST"); container=String(c.id??"");
    } else {
      const children:string[]=[];
      for(const s of slides) {
        const c=await call(id+"/media",{image_url:s.public_url,is_carousel_item:"true"},"POST");
        if(!c.id) throw new Error("Missing child container ID");
        await ready(String(c.id));children.push(String(c.id));
      }
      const c=await call(id+"/media",{media_type:"CAROUSEL",children:children.join(","),caption},"POST");container=String(c.id??"");
    }
    if(!container) throw new Error("Missing media container ID");
    await db("autosocial_posts?id=eq."+post.id,"PATCH",{container_id:container});
  }
  await ready(container);
  // Persist the publishing state before this call. An ambiguous network failure requires reconciliation.
  const result=await call(id+"/media_publish",{creation_id:container},"POST");
  if(!result.id) throw new Error("Publication response missing media ID; reconcile manually");
  const mediaId=String(result.id);
  const confirmed=await call(mediaId,{fields:"id,permalink"});
  if(String(confirmed.id)!==mediaId) throw new Error("Publication verification failed; reconcile manually");
  await db("autosocial_publications","POST",{post_id:post.id,media_id:mediaId,published_url:confirmed.permalink??null,
    published_at:new Date().toISOString(),status:"published",response:{id:mediaId}});
  await db("autosocial_posts?id=eq."+post.id,"PATCH",{status:"published",media_id:mediaId,published_at:new Date().toISOString()});
  await event("Instagram publication successful",{mediaId},post.id);
}
