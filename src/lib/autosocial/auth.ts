import "server-only";
import { createHmac, timingSafeEqual, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "./db";
export function equal(a:string,b:string) {
  const x=Buffer.from(a), y=Buffer.from(b);return x.length===y.length && timingSafeEqual(x,y);
}
function sign(value:string) {
  const key=process.env.AUTOSOCIAL_SESSION_SECRET;
  if(!key || key.length<32) throw new Error("Session secret must be at least 32 characters");
  return createHmac("sha256",key).update(value).digest("hex");
}
export function session() {
  const value=String(Date.now()+8*3600000)+"."+randomBytes(16).toString("hex");
  return value+"."+sign(value);
}
export async function admin() {
  const token=(await cookies()).get("autosocial_session")?.value;
  if(!token) return false;
  try {
    const [expiry,nonce,signature]=token.split(".");
    return Number(expiry)>Date.now() && equal(signature??"",sign(expiry+"."+nonce));
  } catch{return false;}
}
export function sameOrigin(req:Request) {
  const base=process.env.NEXT_PUBLIC_ARCHIVE_URL;
  try {return !!base && new URL(req.headers.get("origin")??"").origin===new URL(base).origin;} catch{return false;}
}
export async function rate(key:string,max=30) {
  return db<boolean>("rpc/autosocial_rate","POST",{k:key,max_hits:max});
}
export function cronAuth(req:Request) {
  const secret=process.env.AUTOSOCIAL_CRON_SECRET;
  return !!secret && secret.length>=32 && equal(req.headers.get("authorization")??"","Bearer "+secret);
}
