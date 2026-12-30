import { cookies } from "next/headers";
import { equal } from "@/lib/autosocial/auth";
import { exchange, redirectUri } from "@/lib/autosocial/instagram";
import { event } from "@/lib/autosocial/db";
import { NextResponse } from "next/server";
export async function GET(req:Request) {
  const u=new URL(req.url), state=u.searchParams.get("state"), code=u.searchParams.get("code");
  const jar=await cookies(), expected=jar.get("autosocial_oauth_state")?.value;
  if(!state || !expected || !equal(state,expected) || !code) return new Response("Invalid authorization response",{status:400});
  try {
    await exchange(code);await event("Instagram connected");
    const r=NextResponse.redirect(new URL("/admin/autosocial",redirectUri()));r.cookies.delete("autosocial_oauth_state");return r;
  } catch{return new Response("Instagram connection failed. Check Meta application settings.",{status:502});}
}
