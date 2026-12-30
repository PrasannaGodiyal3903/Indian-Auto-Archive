import { cronAuth } from "@/lib/autosocial/auth";
import { initialConcept, newsCheck, prepare, tick } from "@/lib/autosocial/pipeline";
export const runtime="nodejs";
export const maxDuration=300;
export async function POST(req:Request) {
  if(!cronAuth(req)) return Response.json({error:"Unauthorized"},{status:401});
  try {
    const body=await req.json();
    const result=body.action==="tick"?await tick():body.action==="prepare"?await prepare():
      body.action==="news"?await newsCheck():body.action==="initial" && Number.isInteger(body.index)?await initialConcept(body.index):null;
    if(result===null) return Response.json({error:"Invalid action"},{status:400});
    return Response.json({result});
  } catch(e){return Response.json({error:e instanceof Error?e.message:"Job failed"},{status:500});}
}
