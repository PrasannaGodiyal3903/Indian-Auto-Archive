"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Post, Slide, Asset } from "@/lib/autosocial/db";
type Data={posts:Post[];slides:Slide[];assets:Asset[];enabled:boolean;connected:boolean;expires:string|null;
  sources:{post_id:string;url:string;published_at:string|null;retrieved_at:string}[];
  events:{id:number;event:string;created_at:string;details:unknown}[];jobs:{id:string;job_key:string;status:string;error_details:string|null}[]};
const categories=["news","spotlight","comparison","engineering","manufacturer","history","ev"];
const button="rounded-md border border-[#c7c3b9] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#ece9e0] disabled:opacity-50";
const field="rounded-md border border-[#c7c3b9] bg-white px-3 py-2 text-sm";
const panel="rounded-xl border border-[#d8d4ca] bg-[#fffdf7] p-5";
const date=(s:string|null)=>s?new Date(s).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}):"—";
export function AutoSocialConsole({authenticated,data,error}:{authenticated:boolean;data?:Data;error?:string}) {
  const router=useRouter();
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[password,setPassword]=useState("");
  const [selected,setSelected]=useState(""),[index,setIndex]=useState(0),[zoom,setZoom]=useState(false);
  const [caption,setCaption]=useState(""),[tags,setTags]=useState(""),[when,setWhen]=useState("");
  const [category,setCategory]=useState("news");
  const [reviews,setReviews]=useState<Record<string,{rights:string;generation:string;confirmed:boolean}>>({});
  const review=(id:string)=>reviews[id]??{rights:"",generation:"",confirmed:false};
  const updateReview=(id:string,patch:Partial<ReturnType<typeof review>>)=>
    setReviews(previous=>({...previous,[id]:{...(previous[id]??{rights:"",generation:"",confirmed:false}),...patch}}));
  const [mediaId,setMediaId]=useState("");
  const [slideEdit,setSlideEdit]=useState<string|null>(null);
  async function request(path:string,body:unknown) {
    setBusy(true);setMessage("");
    try {
      const r=await fetch("/api/autosocial/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const j=await r.json();if(!r.ok) throw new Error(j.error??"Request failed");
      setMessage("Saved");router.refresh();return true;
    } catch(e){setMessage(e instanceof Error?e.message:"Request failed");return false;} finally{setBusy(false);}
  }
  async function initialBatch() {
    setBusy(true);
    let failures=0;
    for(let i=0;i<14;i++) {
      setMessage("Preparing initial concept "+(i+1)+" of 14");
      try {
        const r=await fetch("/api/autosocial/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"initial",index:i})});
        if(!r.ok) failures++;
      } catch {failures++;}
    }
    setMessage(failures?"Batch finished with "+failures+" failed jobs. Review activity.":"Initial research batch finished. Review drafts and photo rights.");
    setBusy(false);router.refresh();
  }
  const action=(action:string,extra:Record<string,unknown>={})=>request("action",{action,...extra});
  if(!authenticated) return <main className="mx-auto max-w-md p-8"><section className={panel}>
    <h1 className="text-3xl font-bold">AutoSocial</h1><p className="my-3">Administrator sign in</p>
    <form onSubmit={e=>{e.preventDefault();void request("login",{password});}} className="grid gap-3">
      <input className={field} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/>
      <button className={button} disabled={busy}>Sign in</button></form><p role="status">{message}</p>
  </section></main>;
  const post=data?.posts.find(p=>p.id===selected);
  const slides=data?.slides.filter(s=>s.post_id===selected)??[];
  const current=slides[index];
  const assetId=current?.content.assetId;
  const assets=data?.assets??[];
  const matching=assets.find(a=>a.rights_status==="approved" && post?.research.vehicles?.includes(a.vehicle));
  const choose=(p:Post)=>{setSelected(p.id);setIndex(0);setSlideEdit(null);setCaption(p.caption);setTags(p.hashtags.join(" "));setWhen("");};
  const editable=post && !["published","publishing"].includes(post.status);
  return <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-8 md:px-8">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="font-semibold text-[#b73529]">Indian Auto Archive</p><h1 className="text-4xl font-bold tracking-tight">AutoSocial</h1>
        <p className="text-sm text-[#56584e]">Editorial operations · Daily at 09:00 IST · Hybrid publishing</p></div>
      <button className={button} onClick={()=>{void fetch("/api/autosocial/login",{method:"DELETE"}).then(()=>router.refresh());}}>Sign out</button>
    </header>
    {message && <p role="status" className="rounded bg-[#ece9e0] p-3">{message}</p>}
    {error && <p role="alert">{error}</p>}
    {data && <>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Pending approvals",data.posts.filter(p=>p.status==="pending").length],
          ["Published",data.posts.filter(p=>p.status==="published").length],
          ["Failed / uncertain",data.posts.filter(p=>["failed","publishing"].includes(p.status)).length],
          ["Next scheduled",date(data.posts.filter(p=>["approved","scheduled","pending"].includes(p.status)&&p.scheduled_at).map(p=>p.scheduled_at!).sort()[0]??null)]
        ].map(([label,value])=><div className={panel} key={label}><p className="text-sm text-[#56584e]">{label}</p><p className="mt-1 text-xl font-bold">{value}</p></div>)}
      </section>
      <section className={panel}>
        <div className="flex flex-wrap items-center gap-3">
          <strong>Automatic publishing {data.enabled?"enabled":"paused"}</strong>
          <button disabled={busy} className={button} onClick={()=>void action("pause",{confirmed:!data.enabled})}>{data.enabled?"Pause":"Enable"}</button>
          <span>Instagram {data.connected?"connected":"disconnected"} {data.expires&&"· Expires "+date(data.expires)}</span>
          <a className={button} href="/api/autosocial/oauth/start">Connect Instagram</a>
          <button className={button} disabled={busy} onClick={()=>void action("connection")}>Test connection</button>
        </div>
      </section>
      <section className={panel}>
        <h2 className="mb-3 text-xl font-bold">Content queue</h2>
        <div className="mb-4 flex flex-wrap gap-2"><select className={field} value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
          <button disabled={busy} className={button} onClick={()=>void action("generate",{category})}>Research new draft</button>
          <button disabled={busy} className={button} onClick={()=>void initialBatch()}>Generate initial 14 concepts</button></div>
        <div className="grid gap-5 lg:grid-cols-[minmax(240px,1fr)_2fr]">
          <div className="max-h-[650px] space-y-2 overflow-auto">
            {data.posts.length===0&&<p>No posts yet.</p>}
            {data.posts.map(p=><button key={p.id} onClick={()=>choose(p)} className={"block w-full rounded-lg border p-3 text-left "+(p.id===selected?"border-[#b73529]":"border-[#d8d4ca]")}>
              <strong>{p.topic}</strong><p className="text-xs">{p.category} · {p.status} · {p.confidence} · {date(p.scheduled_at)}</p></button>)}
          </div>
          {post?<div className="space-y-4">
            <h3 className="text-2xl font-bold">{post.topic}</h3>
            <p>{post.status} · {post.confidence} confidence · {post.quality.passed?"Quality passed":"Quality pending"}</p>
            {current&&<><button onClick={()=>setZoom(!zoom)} className="block w-full"><img src={current.public_url} alt={current.alt_text} className={"mx-auto rounded-lg object-contain "+(zoom?"w-full":"max-h-[480px]")}/></button>
              <div className="flex items-center justify-center gap-3">
                <button className={button} disabled={index===0} onClick={()=>{setIndex(index-1);setSlideEdit(null);}}>Previous</button>
                <span>{index+1} / {slides.length}</span><button className={button} disabled={index>=slides.length-1} onClick={()=>{setIndex(index+1);setSlideEdit(null);}}>Next</button>
                <button disabled={busy||!editable} className={button} onClick={()=>void action("slide",{id:post.id,slide:index+1,assetId})}>Regenerate slide</button>
              </div><p className="text-xs">Slide quality {current.validation.passed?"passed":"failed"}</p></>}
            {current && index>=1 && index<=6 && assetId && editable && <div className="space-y-2">
              {slideEdit===null?<button className={button} onClick={()=>setSlideEdit(current.content.title)}>Edit slide claim</button>:
                <><textarea className={field+" w-full"} maxLength={160} value={slideEdit} onChange={e=>setSlideEdit(e.target.value)}/>
                <button className={button} disabled={busy} onClick={()=>void action("editSlide",{id:post.id,slide:index+1,value:slideEdit}).then(ok=>{if(ok)setSlideEdit(null);})}>Verify and save</button>
                <button className={button} onClick={()=>setSlideEdit(null)}>Cancel</button></>}
            </div>}
            <label className="block text-sm font-semibold">Caption<textarea className={field+" mt-1 block w-full"} rows={7} value={caption} onChange={e=>setCaption(e.target.value)}/></label>
            <label className="block text-sm font-semibold">Hashtags<input className={field+" mt-1 block w-full"} value={tags} onChange={e=>setTags(e.target.value)}/></label>
            <div className="flex flex-wrap gap-2">
              {["approve","reject","draft","publish"].map(a=><button key={a} className={button} disabled={busy||!editable} onClick={()=>void action(a,{id:post.id})}>{a==="publish"?"Publish now":a}</button>)}
              <button className={button} disabled={busy||!editable} onClick={()=>void action("edit",{id:post.id,value:caption,hashtags:tags.split(/\s+/).filter(Boolean)})}>Save caption</button>
              <button className={button} disabled={busy||!editable||!assetId} onClick={()=>void action("regenerate",{id:post.id,assetId})}>Regenerate post artwork</button>
              {!post.quality.passed&&<button className={button} disabled={busy||!editable||!matching} onClick={()=>void action("complete",{id:post.id,assetId:matching?.id})}>Render with approved photo</button>}
            </div>
            {post.status==="publishing"&&<div className="space-y-2">
              <p>Publication needs reconciliation. Enter the confirmed Instagram media ID, or leave blank to check for an expired container.</p>
              <input className={field} value={mediaId} onChange={e=>setMediaId(e.target.value)} placeholder="Instagram media ID"/>
              <button className={button} disabled={busy} onClick={()=>void action("reconcile",{id:post.id,value:mediaId})}>Reconcile</button>
            </div>}
            <div className="flex flex-wrap gap-2"><input type="datetime-local" className={field} value={when} onChange={e=>setWhen(e.target.value)}/>
              <button className={button} disabled={busy||!editable||!when} onClick={()=>void action("reschedule",{id:post.id,value:new Date(when).toISOString()})}>Reschedule</button></div>
            <h4 className="font-bold">Evidence</h4>
            {post.research.claims?.map((c,i)=><div key={i} className="border-l-2 border-[#b73529] pl-3 text-sm">
              <p>{c.text}</p><a className="underline" href={c.sourceUrl} target="_blank" rel="noreferrer">Source</a>{" "}
              {c.corroborationUrl&&<a className="underline" href={c.corroborationUrl} target="_blank" rel="noreferrer">Corroboration</a>}
              <p className="text-[#56584e]">“{c.quote}” · Retrieved {date(data.sources.find(s=>s.post_id===post.id&&s.url===c.sourceUrl)?.retrieved_at??null)}
                {" · Published "+date(data.sources.find(s=>s.post_id===post.id&&s.url===c.sourceUrl)?.published_at??null)}</p></div>)}
            {assets.filter(a=>slides.some(s=>s.content.assetId===a.id)).map(a=><p className="text-sm" key={a.id}>Photo {a.photographer} · {a.license} · <a className="underline" href={a.original_url}>Original</a> · Verified {date(a.verified_at)}</p>)}
          </div>:<p>Select a post to review its carousel and evidence.</p>}
        </div>
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">Photography rights review</h2>
        <p className="mb-4 text-sm">Confirm the actual vehicle and generation, sharpness, absence of watermarks, and permission for Instagram redistribution.</p>
        <details className="mb-4">
          <summary className="cursor-pointer font-semibold">Upload licensed photography</summary>
          <form className="mt-3 grid gap-2 md:grid-cols-2" onSubmit={async e=>{
            e.preventDefault();const form=e.currentTarget, body=new FormData(form);setBusy(true);
            try {
              const r=await fetch("/api/autosocial/upload",{method:"POST",body});
              const j=await r.json();if(!r.ok) throw new Error(j.error??"Upload failed");
              form.reset();setMessage("Licensed photo saved");router.refresh();
            } catch(err){setMessage(err instanceof Error?err.message:"Upload failed");} finally{setBusy(false);}
          }}>
            <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required className={field}/>
            {[
              ["vehicle","Exact researched vehicle name"],["generation","Generation / model year"],["photographer","Photographer or copyright holder"],
              ["license","License name"],["original","Original HTTPS source URL"],["rights","Redistribution permission evidence"]
            ].map(([name,placeholder])=><input key={name} name={name} placeholder={placeholder} required className={field}/>)}
            <label><input name="confirmed" value="true" type="checkbox" required/> I verified rights, identity, generation and image quality.</label>
            <button disabled={busy} className={button}>Save licensed photo</button>
          </form>
        </details>
        <div className="grid gap-4 md:grid-cols-2">
          {assets.filter(a=>a.rights_status==="pending").map(a=><div key={a.id} className="space-y-2 rounded border p-3">
            <img src={"/api/autosocial/asset/"+a.id} alt={a.vehicle} className="h-48 w-full object-contain"/>
            <p>{a.vehicle} · {a.generation} · {a.width} × {a.height}</p><p>{a.photographer} · {a.license}</p>
            <a href={a.original_url} target="_blank" rel="noreferrer" className="underline">Original photo</a>
            <label className="block text-sm">Rights evidence and generation verification<input className={field+" block w-full"} value={review(a.id).rights} onChange={e=>updateReview(a.id,{rights:e.target.value})}/></label>
            <label className="block text-sm">Confirmed generation / model year<input className={field+" block w-full"} value={review(a.id).generation} onChange={e=>updateReview(a.id,{generation:e.target.value})}/></label>
            <label className="block text-sm"><input type="checkbox" checked={review(a.id).confirmed} onChange={e=>updateReview(a.id,{confirmed:e.target.checked})}/> I verified this photo</label>
            <button className={button} disabled={busy||!review(a.id).confirmed||review(a.id).rights.length<12||review(a.id).generation.length<2}
              onClick={()=>void action("assetApprove",{assetId:a.id,value:review(a.id).rights,confirmed:review(a.id).confirmed,generation:review(a.id).generation})
                .then(ok=>{if(ok) updateReview(a.id,{confirmed:false,rights:"",generation:""});})}>Approve photo</button>
          </div>)}
        </div>
        {!assets.some(a=>a.rights_status==="pending")&&<p>No photos awaiting review.</p>}
        {assets.filter(a=>a.rights_status==="approved").map(a=><div key={a.id} className="mt-2 flex gap-2 text-sm"><span>{a.vehicle} · {a.license}</span><button className={button} disabled={busy} onClick={()=>void action("assetRevoke",{assetId:a.id})}>Revoke rights</button></div>)}
      </section>
      <section className={panel}><h2 className="text-xl font-bold">Activity</h2>
        {data.events.map(e=><div className="border-b py-2 text-sm" key={e.id}>{date(e.created_at)} · {e.event} <span className="text-[#56584e]">{JSON.stringify(e.details)}</span></div>)}
        <h3 className="mt-5 font-bold">Jobs</h3>{data.jobs.map(j=><div key={j.id} className="text-sm">{j.job_key} · {j.status} {j.error_details}
          {j.status==="failed"&&<button className={button} disabled={busy} onClick={()=>void action("retry",{jobId:j.id})}>Retry</button>}</div>)}
      </section>
    </>}
  </main>;
}
