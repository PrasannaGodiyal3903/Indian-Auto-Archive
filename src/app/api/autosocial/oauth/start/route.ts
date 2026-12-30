import { admin, rate } from "@/lib/autosocial/auth";
import { redirectUri } from "@/lib/autosocial/instagram";
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
export async function GET() {
  if(!await admin()) return new Response("Unauthorized",{status:401});
  if(!await rate("oauth",10)) return new Response("Rate limited",{status:429});
  if(!process.env.META_APP_ID || !process.env.META_APP_SECRET || !process.env.AUTOSOCIAL_TOKEN_KEY)
    return new Response("Configure Meta application and token encryption first",{status:503});
  const state=randomBytes(32).toString("hex");
  const url=new URL("https://www.instagram.com/oauth/authorize");
  url.search=new URLSearchParams({client_id:process.env.META_APP_ID,redirect_uri:redirectUri(),response_type:"code",
    scope:"instagram_business_basic,instagram_business_content_publish",state,enable_fb_login:"0"}).toString();
  const r=NextResponse.redirect(url);
  r.cookies.set("autosocial_oauth_state",state,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/api/autosocial/oauth",maxAge:600});
  return r;
}
