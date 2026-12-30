import { admin } from "@/lib/autosocial/auth";
import { db, type Post, type Slide, type Asset } from "@/lib/autosocial/db";
import { connection, checkConnection } from "@/lib/autosocial/instagram";
import { AutoSocialConsole } from "./console";
export const dynamic="force-dynamic";
export const metadata={title:"AutoSocial"};
export default async function Page() {
  if(!await admin()) return <AutoSocialConsole authenticated={false}/>;
  try {
    const [posts,slides,assets,settings,events,jobs,conn,sources]=await Promise.all([
      db<Post[]>("autosocial_posts?order=created_at.desc&limit=100"),
      db<Slide[]>("autosocial_slides?order=slide_number.asc"),
      db<Asset[]>("autosocial_image_assets?order=verified_at.desc.nullslast&limit=200"),
      db<{enabled:boolean}[]>("autosocial_settings?id=eq.true"),
      db<{id:number;event:string;created_at:string;details:unknown}[]>("autosocial_events?order=created_at.desc&limit=50"),
      db<{id:string;job_key:string;status:string;error_details:string|null}[]>("autosocial_jobs?order=started_at.desc&limit=30"),
      connection(),
      db<{post_id:string;url:string;published_at:string|null;retrieved_at:string}[]>("autosocial_sources?order=retrieved_at.desc")
    ]);
    let connected=false;
    if(conn) try {connected=await checkConnection();} catch {}
    return <AutoSocialConsole authenticated data={{posts,slides,assets,enabled:settings[0]?.enabled??false,events,jobs,
      connected,expires:conn?.expires_at??null,sources}}/>;
  } catch {return <AutoSocialConsole authenticated error="Database unavailable. Check Supabase configuration and apply migration 002."/>;}
}
