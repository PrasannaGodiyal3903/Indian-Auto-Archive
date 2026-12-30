import "server-only";
import { db, event, getPost, slidesFor, type Post, type Asset } from "./db";
import { research, discoverPhoto, categoryForDay, categories, verifySources } from "./research";
import { installSlides, installTextPreview } from "./render";
import { publish, refresh } from "./instagram";
import { localDay, scheduled, canPublish } from "./policy";
import { plans } from "./sources";
import { licenseUrl } from "./photos";

function creditFor(a:Asset) {
  return "Photo: "+a.photographer+" · "+a.license+" · "+a.original_url+(licenseUrl(a.license)?" · "+licenseUrl(a.license):"");
}

export async function locked<T>(key:string,type:string,fn:()=>Promise<T>) {
  const owner=crypto.randomUUID();
  if(!await db<boolean>("rpc/autosocial_claim","POST",{k:key,typ:type,worker:owner,seconds:1800})) return {skipped:true};
  try {
    const result=await fn();
    await db("autosocial_jobs?job_key=eq."+encodeURIComponent(key)+"&owner=eq."+owner,"PATCH",{status:"completed",finished_at:new Date().toISOString(),error_details:null});
    return result;
  } catch(e) {
    const message=e instanceof Error?e.message.slice(0,350):"Job failed";
    await db("autosocial_jobs?job_key=eq."+encodeURIComponent(key)+"&owner=eq."+owner,"PATCH",{status:"failed",finished_at:new Date().toISOString(),error_details:message});
    await event("Job failed",{key,message});throw new Error(message);
  }
}
export async function generate(category:string,day:string,initial=false,index?:number) {
  if(index!==undefined) {
    const plan=plans[index];
    if(!plan) throw new Error("Invalid initial concept");
    const prior=await db<Post[]>("autosocial_posts?topic=eq."+encodeURIComponent(plan.topic));
    if(prior[0]) {
      if(prior[0].quality.passed && (await slidesFor(prior[0].id)).length===8) return prior[0].id;
      if(index===2 && prior[0].initial_batch && ["draft","pending"].includes(prior[0].status) &&
        prior[0].research.vehicles?.some(v=>/sporte(q)?/i.test(v))) {
        const old=prior[0], revised=await research(category,index);
        if(revised.vehicles[0]?.toLowerCase()!=="mahindra be 6" ||
          /sporte(q)?/i.test(JSON.stringify([revised.claims,revised.caption])))
          throw new Error("Base-model evidence could not be verified");
        await event("Initial draft revised for base-model photography",{previousResearch:old.research,previousCaption:old.caption},old.id);
        for(const doc of revised.docs.filter(d=>revised.claims.some(c=>c.sourceUrl===d.url || c.corroborationUrl===d.url)))
          await db("autosocial_sources","POST",{post_id:old.id,url:doc.url,title:doc.title,
            published_at:doc.published&&!isNaN(Date.parse(doc.published))?doc.published:null,retrieved_at:doc.retrieved,
            claims:revised.claims.filter(c=>c.sourceUrl===doc.url || c.corroborationUrl===doc.url)});
        const updated=(await db<Post[]>("autosocial_posts?id=eq."+old.id,"PATCH",{status:"draft",
          caption:revised.caption+"\n\nVisit Indian Auto Archive.",hashtags:revised.hashtags.map(h=>h.startsWith("#")?h:"#"+h),
          research:{claims:revised.claims,vehicles:revised.vehicles,conflict:false},confidence:revised.confidence,
          quality:{passed:false,issues:["Awaiting base-model photography"]}}))[0];
        return resumeDraft(updated);
      }
      return resumeDraft(prior[0]);
    }
  }
  const data=await research(category,index);
  const key=data.topic.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  if(!key) throw new Error("Invalid topic");
  const existing=await db<Post[]>("autosocial_posts?topic_key=eq."+encodeURIComponent(key));
  if(existing.length) throw new Error("Duplicate topic");
  if(category!=="news" && !initial) {
    const since=new Date(Date.now()-14*86400000).toISOString();
    const recent=await db<Post[]>("autosocial_posts?created_at=gte."+encodeURIComponent(since)+"&status=neq.rejected");
    if(data.vehicles.some(v=>recent.some(p=>p.research.vehicles?.some(x=>x.toLowerCase()===v.toLowerCase()))))
      throw new Error("Vehicle covered in the last 14 days");
  }
  const claims=data.claims;
  const caption=data.caption+"\n\nVisit Indian Auto Archive.";
  const rows=await db<Post[]>("autosocial_posts","POST",{topic:data.topic,topic_key:key,category,status:"draft",confidence:data.confidence,
    caption,hashtags:data.hashtags.map(h=>h.startsWith("#")?h:"#"+h),research:{claims,vehicles:data.vehicles,conflict:data.conflict},
    scheduled_at:scheduled(day),initial_batch:initial,auto_eligible:!initial && category==="news" && data.confidence==="high"});
  const post=rows[0];
  for(const doc of data.docs.filter(d=>claims.some(c=>c.sourceUrl===d.url || c.corroborationUrl===d.url))) {
    await db("autosocial_sources","POST",{post_id:post.id,url:doc.url,title:doc.title,published_at:doc.published && !isNaN(Date.parse(doc.published))?doc.published:null,
      retrieved_at:doc.retrieved,claims:claims.filter(c=>c.sourceUrl===doc.url || c.corroborationUrl===doc.url)});
  }
  await event("Facts verified",{confidence:data.confidence},post.id);
  if(data.confidence==="low") {await db("autosocial_posts?id=eq."+post.id,"PATCH",{status:"rejected"});throw new Error("Conflicting research");}
  return resumeDraft(post);
}
async function resumeDraft(post:Post) {
  if(post.status==="rejected" || post.research.conflict) throw new Error("Existing concept has conflicting research");
  const vehicle=post.research.vehicles?.[0];
  if(!vehicle) throw new Error("No verified vehicle identity for the carousel");
  const assets=await db<Asset[]>("autosocial_image_assets?rights_status=eq.approved&vehicle=eq."+encodeURIComponent(vehicle));
  if(assets[0]) await complete(post,assets[0]);
  else {
    let found:Asset|null=null;
    try {found=await discoverPhoto(vehicle,"");}
    catch(e) {await event("Photo discovery failed",{reason:e instanceof Error?e.message:"Unknown"},post.id);}
    if(found?.rights_status==="approved") {await complete(post,found);return post.id;}
    await installTextPreview(post);
    await db("autosocial_posts?id=eq."+post.id,"PATCH",{status:"pending",quality:{passed:false,issues:["Licensed vehicle photography required"]}});
    await event("Private preview rendered; photography required",{assetId:found?.id},post.id);
    throw new Error(found?"Licensed photo requires identity and rights review in the dashboard.":
      "No suitable licensed photo found. Upload verified photography for "+vehicle+".");
  }
  return post.id;
}
export async function complete(post:Post,asset:Asset) {
  if(!post.research.vehicles?.includes(asset.vehicle) || !asset.generation) throw new Error("Image identity does not match researched vehicle");
  const used=await installSlides(post,asset);
  let caption=post.caption;
  for(const a of [asset,...used]) {
    const credit=creditFor(a);
    if(!caption.includes(credit)) caption+="\n\n"+credit;
  }
  if(!caption.includes("Photos cropped and overlaid.")) caption+="\n\nPhotos cropped and overlaid.";
  if(caption.length+post.hashtags.join(" ").length>2200) throw new Error("Caption exceeds Instagram limit");
  await db("autosocial_posts?id=eq."+post.id,"PATCH",{caption,status:"pending",quality:{passed:true,issues:[]},updated_at:new Date().toISOString()});
  await event("Slides rendered and quality checks passed",{assetId:asset.id},post.id);
  await event("Approval requested",{},post.id);
}
export async function validate(post:Post) {
  if(post.confidence==="low" || post.research.conflict || !post.quality.passed || !post.research.claims?.length)
    throw new Error("Content quality or evidence failed");
  const slides=await slidesFor(post.id);
  if(slides.length!==8 || slides.some(s=>!s.validation.passed)) throw new Error("Slide validation failed");
  for(const id of new Set(slides.map(s=>s.content.assetId))) {
    if(!id) throw new Error("Missing image credit");
    const a=(await db<Asset[]>("autosocial_image_assets?id=eq."+encodeURIComponent(id)))[0];
    if(!a || a.rights_status!=="approved" || !a.verified_at) throw new Error("Image rights revoked");
    if(!post.caption.includes(creditFor(a)))
      throw new Error("Required photo attribution is missing");
  }
  if(post.caption.length+post.hashtags.join(" ").length+2>2200) throw new Error("Caption exceeds Instagram limit");
  return slides;
}
export async function publishPost(id:string,manual=false) {
  return locked("publish:"+id,"publish",async()=>{
    const origin=process.env.NEXT_PUBLIC_ARCHIVE_URL;
    if(!origin || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(origin) ||
      /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(new URL(origin).hostname))
      throw new Error("Publishing requires the public HTTPS archive origin");
    const post=await getPost(id);
    if(!post || post.media_id || post.status==="published" || post.status==="rejected" || post.status==="publishing") throw new Error("Post cannot be published");
    const settings=(await db<{enabled:boolean}[]>("autosocial_settings?id=eq.true"))[0];
    if(!manual && !settings?.enabled) throw new Error("Automatic publishing paused");
    const approved=post.status==="approved" || post.status==="scheduled";
    const auto=post.status==="pending" && post.category==="news" && post.confidence==="high" && post.auto_eligible && !post.initial_batch;
    if(!canPublish(post)) throw new Error("Approval required");
    const slides=await validate(post);
    await verifySources(post.research.claims??[],auto && !approved);
    await db("autosocial_posts?id=eq."+id,"PATCH",{status:"publishing"});
    await event("Publishing started",{},id);
    try {await publish(post,slides);} catch(e) {
      // Never automatically repeat an ambiguous publish. A saved container may already be live.
      await event("Publishing failed; reconcile before retry",{message:e instanceof Error?e.message:"Unknown"},id);
      await db("autosocial_publications","POST",{post_id:id,status:"needs_reconciliation",response:{}});
      throw e;
    }
  });
}
export async function tick() {
  const day=localDay();
  return locked("tick:"+day+":"+Math.floor(Date.now()/900000),"tick",async()=>{
    await refresh();
    const failed=await db<{job_key:string;retry_count:number;finished_at:string}[]>(
      "autosocial_jobs?status=eq.failed&job_type=in.(prepare,news)&order=finished_at.desc&limit=10");
    for(const job of failed) {
      if(job.retry_count>=4 || !job.finished_at || Date.now()-Date.parse(job.finished_at)<60000*2**job.retry_count) continue;
      const target=job.job_key.split(":")[1];
      if(!/^\d{4}-\d{2}-\d{2}$/.test(target) || target<day) continue;
      try {
        await locked(job.job_key,job.job_key.startsWith("prepare:")?"prepare":"news",()=>
          generate(job.job_key.startsWith("prepare:")?categoryForDay(new Date(target+"T12:00:00+05:30")):"news",target));
      } catch {}
    }
    const settings=(await db<{enabled:boolean}[]>("autosocial_settings?id=eq.true"))[0];
    if(!settings?.enabled) return {paused:true};
    const drafts=await db<Post[]>("autosocial_posts?status=eq.draft&confidence=neq.low&order=created_at.desc&limit=20");
    for(const draft of drafts) {
      const vehicle=draft.research.vehicles?.[0];if(!vehicle) continue;
      const assets=await db<Asset[]>("autosocial_image_assets?rights_status=eq.approved&vehicle=eq."+encodeURIComponent(vehicle));
      if(assets[0]) {
        try {await complete(draft,assets[0]);} catch(e) {await event("Rendering failed",{message:e instanceof Error?e.message:"Unknown"},draft.id);}
      }
    }
    const now=new Date().toISOString();
    // One publication per local day, including recovery after a missed 09:00 run.
    if(now<scheduled(day)) return {waiting:true};
    const sent=await db<Post[]>("autosocial_posts?status=eq.published&published_at=gte."+encodeURIComponent(scheduled(day).replace("09:00","09:00")));
    const start=new Date(day+"T00:00:00+05:30").toISOString();
    const today=await db<Post[]>("autosocial_posts?status=in.(published,publishing)&updated_at=gte."+encodeURIComponent(start));
    if(today.length || sent.length) return {already:true};
    const queue=await db<Post[]>("autosocial_posts?scheduled_at=lte."+encodeURIComponent(now)+"&status=in.(approved,scheduled,pending)&order=scheduled_at.asc&limit=50");
    const next=queue.find(p=>p.status==="approved" || p.status==="scheduled" || (p.auto_eligible && p.category==="news" && p.confidence==="high" && !p.initial_batch));
    if(next) return publishPost(next.id);
    await event("Publishing skipped",{reason:"No eligible post"});
    return {skipped:true};
  });
}
export async function prepare() {
  const tomorrow=localDay(new Date(Date.now()+86400000));
  return locked("prepare:"+tomorrow,"prepare",()=>generate(categoryForDay(new Date(Date.now()+86400000)),tomorrow));
}
export async function newsCheck() {
  const day=localDay();
  return locked("news:"+day,"news",()=>generate("news",day));
}
export async function initialConcept(index:number) {
  if(index<0 || index>=14) throw new Error("Invalid initial index");
  const prior=(await db<{status:string}[]>("autosocial_jobs?job_key=eq.initial:"+index))[0];
  const post=(await db<Post[]>("autosocial_posts?topic=eq."+encodeURIComponent(plans[index].topic)))[0];
  if(prior?.status==="completed" && post && (!post.quality.passed || (await slidesFor(post.id)).length!==8))
    await db("autosocial_jobs?job_key=eq.initial:"+index,"PATCH",{status:"failed",error_details:"Carousel incomplete"});
  return locked("initial:"+index,"initial",()=>generate(plans[index].category,localDay(),true,index));
}
export async function retryJob(id:string) {
  const job=(await db<{job_key:string;status:string}[]>("autosocial_jobs?id=eq."+id))[0];
  if(!job || job.status!=="failed") throw new Error("Failed job required");
  const [type,target]=job.job_key.split(":");
  if((type==="prepare" || type==="news") && /^\d{4}-\d{2}-\d{2}$/.test(target))
    return locked(job.job_key,type,()=>generate(type==="prepare"?categoryForDay(new Date(target+"T12:00:00+05:30")):"news",target));
  if(type==="initial" && /^\d+$/.test(target)) return initialConcept(Number(target));
  if(type==="tick") return tick();
  throw new Error("This job requires manual review before retry");
}
