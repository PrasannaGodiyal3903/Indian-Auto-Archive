import { z } from "zod";
import { admin, rate, sameOrigin } from "@/lib/autosocial/auth";
import { db, event, getPost, type Asset } from "@/lib/autosocial/db";
import { complete, generate, locked, publishPost, validate, retryJob, initialConcept } from "@/lib/autosocial/pipeline";
import { checkConnection, reconcile } from "@/lib/autosocial/instagram";
import { replaceSlide } from "@/lib/autosocial/render";
import { slidesFor } from "@/lib/autosocial/db";
import { geminiJson, obj, bool } from "@/lib/autosocial/gemini";
export const runtime="nodejs";
export const maxDuration=300;
const schema=z.object({action:z.enum(["pause","approve","reject","draft","edit","editSlide","reschedule","publish","generate","regenerate","slide","assetApprove","assetRevoke","complete","retry","connection","reconcile","initial"]),
  id:z.string().uuid().optional(),jobId:z.string().uuid().optional(),value:z.string().max(2200).optional(),hashtags:z.array(z.string().regex(/^#[\p{L}\p{N}_]+$/u)).max(8).optional(),
  category:z.enum(["news","spotlight","comparison","engineering","manufacturer","history","ev"]).optional(),slide:z.number().int().min(1).max(10).optional(),
  assetId:z.string().uuid().optional(),generation:z.string().min(2).max(100).optional(),confirmed:z.boolean().optional(),index:z.number().int().min(0).max(13).optional()});
export async function POST(req:Request) {
  if(!sameOrigin(req) || !await admin()) return Response.json({error:"Unauthorized"},{status:401});
  try {
    if(!await rate("admin",60)) return Response.json({error:"Rate limited"},{status:429});
    const parsed=schema.safeParse(await req.json());
    if(!parsed.success) return Response.json({error:"Invalid action parameters",fields:parsed.error.issues.map(i=>i.path.join("."))},{status:422});
    const b=parsed.data, id=b.id;
    if(b.action==="initial" && b.index===undefined)
      return Response.json({error:"Initial concept index is required"},{status:422});
    if(b.action==="initial" && b.index!==undefined) {
      await initialConcept(b.index);
    } else if(b.action==="retry" && b.jobId) {
      await retryJob(b.jobId);
    } else if(b.action==="pause") {
      await db("autosocial_settings?id=eq.true","PATCH",{enabled:b.confirmed===true});
      await event(b.confirmed?"Automatic publishing enabled":"Automatic publishing paused");
    } else if(b.action==="connection") {
      await checkConnection();
    } else if(b.action==="generate") {
      if(!b.category) throw new Error("Category required");
      await locked("manual:"+crypto.randomUUID(),"generate",()=>generate(b.category!,new Date().toISOString().slice(0,10),true));
    } else if(b.action==="assetApprove" || b.action==="assetRevoke") {
      if(!b.assetId) throw new Error("Asset required");
      if(b.action==="assetApprove" && (!b.confirmed || !b.value || b.value.length<12 || !b.generation))
        throw new Error("Confirm identity, generation, photo quality and rights with evidence");
      await db("autosocial_image_assets?id=eq."+b.assetId,"PATCH",b.action==="assetApprove"?
        {rights_status:"approved",verified_by:"administrator",verified_at:new Date().toISOString(),rights_evidence:b.value,generation:b.generation}:
        {rights_status:"revoked"});
      await event("Image rights reviewed",{assetId:b.assetId,decision:b.action});
    } else if(b.action==="reconcile") {
      if(!id || (b.value && !/^\d+$/.test(b.value))) throw new Error("Valid post and media ID required");
      const post=await getPost(id);if(!post) throw new Error("Post not found");
      await reconcile(post,b.value||undefined);
    } else {
      if(!id) throw new Error("Post required");
      const post=await getPost(id);
      if(!post || post.status==="published" || post.status==="publishing") throw new Error("Post unavailable for editing");
      if(b.action==="approve") {
        await validate(post);
        if(post.status==="rejected") throw new Error("Rejected posts must be returned to draft first");
        await db("autosocial_posts?id=eq."+id,"PATCH",{status:"approved",auto_eligible:false});
        await db("autosocial_approvals","POST",{post_id:id,decision:"approved",reviewer:"administrator"});
      } else if(b.action==="reject" || b.action==="draft") {
        const status=b.action==="reject"?"rejected":"draft";
        await db("autosocial_posts?id=eq."+id,"PATCH",{status,auto_eligible:false});
        await db("autosocial_approvals","POST",{post_id:id,decision:status,reviewer:"administrator"});
      } else if(b.action==="edit") {
        if(!b.value || b.value.length+(b.hashtags??[]).join(" ").length>2200) throw new Error("Invalid caption");
        await db("autosocial_posts?id=eq."+id,"PATCH",{caption:b.value,hashtags:b.hashtags??post.hashtags,status:"pending",auto_eligible:false});
      } else if(b.action==="reschedule") {
        if(!b.value || isNaN(Date.parse(b.value)) || Date.parse(b.value)<Date.now()) throw new Error("Future date required");
        await db("autosocial_posts?id=eq."+id,"PATCH",{scheduled_at:new Date(b.value).toISOString()});
      } else if(b.action==="publish") {
        await publishPost(id,true);
      } else if(b.action==="editSlide") {
        const n=b.slide, claims=post.research.claims;
        if(!n || n<2 || n>7 || !b.value || b.value.length>160 || !claims?.[n-2])
          throw new Error("Select a factual slide and enter a short supported title");
        const claim=claims[n-2];
        const verdict=await geminiJson<{supported:boolean}>(JSON.stringify({
          instruction:"Check whether the proposed text is directly supported by the supplied source excerpt. Return supported false for added or conflicting facts.",
          proposed:b.value,source:claim.quote,corroboration:claim.corroborationQuote
        }),obj({supported:bool}));
        if(verdict.supported!==true) throw new Error("Edited claim is not supported by the source");
        const slide=(await slidesFor(id)).find(s=>s.slide_number===n);
        const a=slide?.content.assetId?(await db<Asset[]>("autosocial_image_assets?id=eq."+slide.content.assetId))[0]:undefined;
        if(!a) throw new Error("Approved photography is required before editing");
        claims[n-2]={...claim,text:b.value};
        post.research.claims=claims;
        await replaceSlide(post,a,n);
        await db("autosocial_posts?id=eq."+id,"PATCH",{research:post.research,status:"pending",auto_eligible:false});
      } else if(b.action==="complete" || b.action==="regenerate" || b.action==="slide") {
        const a=(await db<Asset[]>("autosocial_image_assets?id=eq."+b.assetId))[0];
        if(!a) throw new Error("Approved image required");
        if(b.action==="slide") {
          const slides=await slidesFor(id);
          if(!b.slide || !slides.some(s=>s.slide_number===b.slide) || !post.research.vehicles?.includes(a.vehicle) || !a.generation)
            throw new Error("Invalid slide or vehicle");
          await locked("render:"+id+":"+crypto.randomUUID(),"render",()=>replaceSlide(post,a,b.slide!));
          await db("autosocial_posts?id=eq."+id,"PATCH",{status:"pending"});
        } else await locked("render:"+id+":"+crypto.randomUUID(),"render",()=>complete(post,a));
        await db("autosocial_posts?id=eq."+id,"PATCH",{auto_eligible:false});
      } else if(b.action==="retry") {
        if(post.status==="rejected") throw new Error("Rejected post");
        await validate(post);
      }
      await db("autosocial_posts?id=eq."+id,"PATCH",{updated_at:new Date().toISOString()});
      await event("Admin action",{action:b.action},id);
    }
    return Response.json({ok:true});
  } catch(e) {
    const message=e instanceof Error?e.message:"Action failed";
    const upstream=/Gemini|Brave|Database request failed|Storage request failed|Commons|network|render|browser/i.test(message);
    return Response.json({error:message},{status:upstream?503:422});
  }
}
