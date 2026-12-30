import { NextResponse } from "next/server";
import { equal, rate, sameOrigin, session } from "@/lib/autosocial/auth";
export const runtime="nodejs";
export async function POST(req:Request) {
  if(!sameOrigin(req)) return Response.json({error:"Forbidden"},{status:403});
  try {
    if(!await rate("login",10)) return Response.json({error:"Try again later"},{status:429});
    const password=process.env.AUTOSOCIAL_ADMIN_PASSWORD;
    const body=await req.json();
    if(!password || password.length<12 || typeof body.password!=="string" || !equal(body.password,password))
      return Response.json({error:"Invalid credentials"},{status:401});
    const res=NextResponse.json({ok:true});
    res.cookies.set("autosocial_session",session(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:28800});
    return res;
  } catch{return Response.json({error:"Login unavailable"},{status:503});}
}
export async function DELETE(req:Request) {
  if(!sameOrigin(req)) return Response.json({error:"Forbidden"},{status:403});
  const res=NextResponse.json({ok:true});res.cookies.delete("autosocial_session");return res;
}
