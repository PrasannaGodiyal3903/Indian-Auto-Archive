"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, RefreshCw, Search } from "lucide-react";
import { EDITIONS, studioLibrary } from "@/lib/studio-editions";
import { dimensions, websiteUrl, type Direction, type Edition, type EditorialImage, type EditorialSlide, type OutputSize } from "@/lib/studio-editorial";
import { saveBlob, zipFiles } from "@/lib/studio-render";
import "./premium-studio.css";

type Preview={url:string;blob:Blob;warnings:string[]};
type Result={url:string;title?:string;description?:string;status:string};
type SourceRead=Result & {paragraphs?:string[]};
type Research={edition?:Edition;results:Result[];mode:string;checked:string;error?:string};
const cache=new Map<string,Preview>();
const layouts:EditorialSlide["layout"][]=["cover","design","cabin","power","price","features","verdict","closing"];
async function render(slide:EditorialSlide,edition:Edition,index:number,website:string):Promise<Preview> {
  const body={slide,direction:edition.direction,size:edition.size,index,total:edition.slides.length,website};
  const key=JSON.stringify(body),found=cache.get(key);if(found)return found;
  const res=await fetch("/api/studio/render",{method:"POST",headers:{"Content-Type":"application/json"},body:key});
  if(!res.ok)throw new Error("Render failed. Check the image and website URL.");
  const blob=await res.blob(), warnings=JSON.parse(decodeURIComponent(res.headers.get("X-Studio-Warnings")||"%5B%5D")) as string[];
  const result={blob,url:URL.createObjectURL(blob),warnings};
  if(cache.size>=80) {const first=cache.keys().next().value;if(first){const old=cache.get(first);if(old)URL.revokeObjectURL(old.url);cache.delete(first);}}
  cache.set(key,result);return result;
}
export function PremiumStudio() {
  const [edition,setEdition]=useState<Edition>(()=>structuredClone(EDITIONS[0]));
  const [selected,setSelected]=useState(0);
  const [website,setWebsite]=useState(websiteUrl);
  const [previews,setPreviews]=useState<(Preview|undefined)[]>([]);
  const [reviewed,setReviewed]=useState<number[]>([]);
  const [researchReviewed,setResearchReviewed]=useState(false);
  const [topic,setTopic]=useState("Honda City vs Volkswagen Virtus");
  const [research,setResearch]=useState<Research>();
  const [sourceRead,setSourceRead]=useState<SourceRead>();
  const [searching,setSearching]=useState(false);
  const [rendering,setRendering]=useState(true);
  const [message,setMessage]=useState("");
  const [uploads,setUploads]=useState<EditorialImage[]>([]);
  const [factsText,setFactsText]=useState("");
  const [sourceUrl,setSourceUrl]=useState("");
  const [uploadCredit,setUploadCredit]=useState("");
  const [customPhotos,setCustomPhotos]=useState<string[]>([]);
  const [customName,setCustomName]=useState("");
  const [exporting,setExporting]=useState(false);
  const slide=edition.slides[selected] ?? edition.slides[0];
  const library=useMemo(()=>[...studioLibrary,...uploads],[uploads]);
  useEffect(()=>{if(!websiteUrl)setWebsite(window.location.origin);},[]);
  useEffect(()=>{
    if(!/^https?:\/\//i.test(website)){setPreviews([]);setRendering(false);return;}
    let active=true;setRendering(true);
    const timer=setTimeout(async()=>{
      try {
        const output:(Preview|undefined)[]=Array(edition.slides.length);
        for(let i=0;i<edition.slides.length;i+=2) {
          const batch=await Promise.all(edition.slides.slice(i,i+2).map((s,j)=>render(s,edition,i+j,website)));
          if(!active)return;
          batch.forEach((p,j)=>output[i+j]=p);
          setPreviews([...output]);
        }
        if(active){setRendering(false);setMessage("");}
      } catch(e) {if(active){setRendering(false);setMessage(e instanceof Error?e.message:"Rendering failed.");}}
    },450);
    return ()=>{active=false;clearTimeout(timer);};
  },[edition.slides,edition.direction,edition.size,website]);
  function load(e:Edition) {
    setEdition(structuredClone(e));setSelected(0);setReviewed([]);setResearchReviewed(false);setPreviews([]);setMessage("Edition loaded for review.");
  }
  function change(patch:Partial<Edition>) {
    setEdition(old=>({...old,...patch}));setReviewed([]);
  }
  function editSlide(patch:Partial<EditorialSlide>) {
    setEdition(old=>({...old,slides:old.slides.map((s,i)=>i===selected?{...s,...patch}:s)}));
    setReviewed(old=>old.filter(i=>i!==selected));setResearchReviewed(false);
  }
  async function search() {
    setSearching(true);setResearch(undefined);setSourceRead(undefined);setMessage("");
    try {
      const r=await fetch("/api/studio/research",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic})});
      if(!r.ok)throw new Error("Research request failed");
      setResearch(await r.json() as Research);
    } catch {setMessage("Online research could not be reached. Try again.");}
    finally{setSearching(false);}
  }
  async function readSource(url:string) {
    setMessage("Reading source…");setSourceRead(undefined);
    try {
      const r=await fetch("/api/studio/research",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sourceUrl:url})});
      if(!r.ok)throw new Error("Source unavailable");
      setSourceRead(await r.json() as SourceRead);setMessage("");
    } catch {setMessage("Source could not be read. Open the original link to review it.");}
  }
  function upload(file:File|undefined) {
    if(!file)return;
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>6*1024*1024||!uploadCredit.trim()) {
      setMessage("Enter the photographer/source credit, then choose a JPEG, PNG or WebP under 6 MB.");return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      const img:EditorialImage={url:"upload-"+Date.now(),source:uploadCredit,credit:uploadCredit,media:"Editor supplied",label:file.name.slice(0,90),data:String(reader.result)};
      setUploads(old=>[...old,img]);setMessage("Image added for this session.");
    };
    reader.readAsDataURL(file);
  }
  function regenerate() {
    if(slide.layout==="closing"){setMessage("The closing composition is fixed. Edit its copy or image.");return;}
    const current=slide.images[0], prefix=current?.label.split(" · ")[0];
    const alternatives=library.filter(i=>i.label.startsWith(prefix||"__none")&&!slide.images.some(s=>s.url===i.url));
    if(alternatives.length)editSlide({images:[alternatives[0],...slide.images.slice(1)]});
    else {
      const next=layouts.filter(l=>l!=="closing"&&l!==slide.layout);
      editSlide({layout:next[0]});
    }
    setMessage("Slide recomposed. Inspect the new preview.");
  }
  function createCustom() {
    const facts=factsText.split("\n").map(s=>s.trim()).filter(Boolean).slice(0,6);
    let valid=false;try{valid=new URL(sourceUrl).protocol==="https:";}catch{}
    const photos=customPhotos.map(id=>library.find(i=>i.url===id)).filter((i):i is EditorialImage=>!!i);
    if(!customName.trim()||facts.length<3||!valid||photos.length<3){setMessage("Add a title, at least three reviewed facts, a source URL and three matching images.");return;}
    const date=new Date().toISOString().slice(0,10);
    const slides:EditorialSlide[]=[
      {layout:"cover",title:customName,copy:"An Indian Auto Archive editorial study.",images:[photos[0]],sourceIds:["custom"],factIds:[]},
      ...facts.map((f,i)=>({layout:(["design","cabin","features","design","cabin","features"] as const)[i],title:"Editorial detail "+(i+1),copy:f,images:[photos[(i+1)%photos.length]],sourceIds:["custom"],factIds:["fact-"+i]})),
      {layout:"closing",title:"Want to know more about these cars?",copy:"Explore detailed vehicle specifications, variants, prices, colours, comparisons, photographs and the latest automotive updates.",images:[photos[0]],sourceIds:[],factIds:[]}
    ];
    load({id:"custom-"+Date.now(),topic:customName,format:"Carousel",vehicleIds:[],checked:date,
      sources:[{id:"custom",title:"Editor reviewed source",publisher:"Editor supplied",url:sourceUrl,checked:date,kind:"Editorial"}],
      facts:facts.map((text,i)=>({id:"fact-"+i,text,sources:["custom"],checked:date})),slides,
      caption:customName,hashtags:["IndianAutoArchive"],direction:edition.direction,size:edition.size,reviewed:false});
  }
  const ready=!rendering && previews.length===edition.slides.length && previews.every(p=>p && !p.warnings.length);
  async function exportSlides(all:boolean) {
    if(!ready || !researchReviewed || (all?reviewed.length!==edition.slides.length:!reviewed.includes(selected)))return;
    setExporting(true);
    try {
      if(!all)saveBlob(previews[selected]!.blob,edition.id+"-"+(selected+1)+".png");
      else {
        const files=previews.map((p,i)=>({name:String(i+1).padStart(2,"0")+".png",blob:p!.blob}));
        files.push({name:"research-and-caption.json",blob:new Blob([JSON.stringify({...edition,website},null,2)],{type:"application/json"})});
        files.push({name:"caption.txt",blob:new Blob([edition.caption+"\n\n"+edition.hashtags.map(t=>"#"+t.replace(/^#/,"")).join(" ")+"\n\n"+edition.sources.map(s=>s.url+" · checked "+s.checked).join("\n")],{type:"text/plain"})});
        saveBlob(await zipFiles(files),edition.id+".zip");
      }
      setMessage("Export prepared.");
    } finally{setExporting(false);}
  }
  const selectPhoto=(idx:number,url:string)=>{
    const img=library.find(i=>i.url===url);
    const images=[...slide.images];if(img)images[idx]=img;else images.splice(idx,1);
    editSlide({images});
  };
  return <main className="premium-studio">
    <header className="premium-heading"><div><p>Indian Auto Archive</p><h1>Creative Studio</h1><span>Research-led automotive editorial production</span></div><strong>{dimensions[edition.size].join(" × ")} px</strong></header>
    <section className="research-panel">
      <h2>Research desk</h2>
      <div className="research-search"><input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Vehicle or comparison topic"/><button onClick={search} disabled={searching}><Search size={16}/>{searching?"Researching…":"Research online"}</button></div>
      {research && <div className="research-results">
        <p>{research.error || "Search checked "+research.checked+". Review the sources before using their facts."}</p>
        {research.results.map(r=><div key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.title||r.url}</a> <small>{r.status}</small><p>{r.description}</p>
          <button onClick={()=>readSource(r.url)}>Read source</button></div>)}
        {sourceRead && <div><h3>{sourceRead.title||"Source review"}</h3><p>{sourceRead.status}</p>
          {sourceRead.paragraphs?.map((p,i)=><p key={i}>{p}</p>)}
          <button onClick={()=>{setSourceUrl(sourceRead.url);setMessage("Source added to the draft form. Paraphrase the facts you verify.");}}>Use this source</button>
        </div>}
        {research.edition && <button onClick={()=>load(research.edition!)}>Load researched edition</button>}
      </div>}
      <details><summary>Create an edition from reviewed research</summary>
        <p>Enter facts you have checked against the source and select three matching, licensed images.</p>
        <input placeholder="Edition title" value={customName} maxLength={80} onChange={e=>setCustomName(e.target.value)}/>
        <input placeholder="https:// source URL" value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)}/>
        <textarea placeholder="One verified fact per line" value={factsText} onChange={e=>setFactsText(e.target.value)}/>
        <div className="photo-picks">{library.map(i=><label key={i.url}><input type="checkbox" checked={customPhotos.includes(i.url)} onChange={e=>setCustomPhotos(old=>e.target.checked?[...old,i.url]:old.filter(x=>x!==i.url))}/>{i.label}</label>)}</div>
        <button onClick={createCustom}>Generate reviewed draft</button>
      </details>
      <details><summary>Upload licensed photography</summary>
        <input placeholder="Photographer / source and licence credit" value={uploadCredit} onChange={e=>setUploadCredit(e.target.value)}/>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files?.[0])}/>
      </details>
      <label>Curated edition<select value={EDITIONS.some(e=>e.id===edition.id)?edition.id:""} onChange={e=>{const item=EDITIONS.find(x=>x.id===e.target.value);if(item)load(item);}}>
        {!EDITIONS.some(e=>e.id===edition.id)&&<option value="">Custom edition</option>}{EDITIONS.map(e=><option value={e.id} key={e.id}>{e.topic}</option>)}
      </select></label>
    </section>
    <div className="premium-workspace">
      <section className="art-stage">
        <div className="stage-heading"><h2>Edition preview</h2><span>{selected+1} / {edition.slides.length}</span></div>
        {previews[selected] ? <img className="large-art" src={previews[selected]!.url} alt={"Slide "+(selected+1)+": "+slide.title}/> : <div className="art-loading">Rendering artwork…</div>}
        <div className="slide-strip">{edition.slides.map((s,i)=><button key={i} aria-pressed={i===selected} onClick={()=>setSelected(i)}>
          {previews[i]?<img src={previews[i]!.url} alt=""/>:<span className="mini-placeholder"/>}<span>{i+1} · {s.layout}{reviewed.includes(i)?" ✓":""}</span>
        </button>)}</div>
      </section>
      <section className="premium-editor">
        <h2>Art direction</h2>
        <div className="direction-grid">{(["Cinematic","Atelier","Technical"] as Direction[]).map(d=><button key={d} aria-pressed={edition.direction===d} onClick={()=>change({direction:d})}>
          <span className={"direction-swatch "+d.toLowerCase()}/>{d}</button>)}</div>
        <label>Output format<select value={edition.size} onChange={e=>change({size:e.target.value as OutputSize})}>
          {Object.keys(dimensions).map(s=><option key={s}>{s}</option>)}
        </select></label>
        <label>Website URL<input value={website} onChange={e=>{setWebsite(e.target.value);setReviewed([]);}}/></label>
        <hr/>
        <h2>Slide {selected+1} · {slide.layout}</h2>
        <label>Headline<input value={slide.title} maxLength={85} onChange={e=>editSlide({title:e.target.value})}/></label>
        <label>Editorial copy<textarea value={slide.copy} maxLength={280} rows={4} onChange={e=>editSlide({copy:e.target.value})}/></label>
        <label>Composition<select value={slide.layout} disabled={selected===edition.slides.length-1} onChange={e=>editSlide({layout:e.target.value as EditorialSlide["layout"]})}>
          {layouts.map(l=><option key={l}>{l}</option>)}
        </select></label>
        {(slide.layout==="power"||slide.layout==="price") && <details><summary>Chart data</summary>
          {(slide.metrics||[]).map((metric,i)=><div key={i}>
            <label>Series name<input value={metric.name} maxLength={35} onChange={e=>editSlide({metrics:slide.metrics!.map((m,j)=>j===i?{...m,name:e.target.value}:m)})}/></label>
            <label>Value<input type="number" min="0" max="1000000" step="any" value={metric.value} onChange={e=>editSlide({metrics:slide.metrics!.map((m,j)=>j===i?{...m,value:Math.max(0,Math.min(1000000,Number(e.target.value))),display:undefined}:m)})}/></label>
            <label>Unit<input value={metric.unit} maxLength={20} onChange={e=>editSlide({metrics:slide.metrics!.map((m,j)=>j===i?{...m,unit:e.target.value,display:undefined}:m)})}/></label>
            <button onClick={()=>editSlide({metrics:slide.metrics!.filter((_,j)=>j!==i)})}>Remove series</button>
          </div>)}
          <button disabled={(slide.metrics?.length||0)>=4} onClick={()=>editSlide({metrics:[...(slide.metrics||[]),{name:"Series",value:1,unit:"PS"}]})}>Add series</button>
        </details>}
        {[0,1].map(i=><label key={i}>{i?"Detail / second image":"Primary image"}<select value={slide.images[i]?.url||""} onChange={e=>selectPhoto(i,e.target.value)}>
          <option value="">None</option>{library.map(img=><option key={img.url} value={img.url}>{img.label}</option>)}
        </select></label>)}
        {slide.images.map(i=><p className="credit" key={i.url}>Image credit · {i.credit||i.label} · {i.media||"Manufacturer promotional imagery; may include CGI"} · {i.source.startsWith("http")?<a href={i.source} target="_blank" rel="noreferrer">Source</a>:i.source}</p>)}
        <button onClick={regenerate}><RefreshCw size={15}/> Recompose this slide</button>
        {previews[selected]?.warnings.map(w=><p className="warning" key={w}>{w}</p>)}
        <label className="review-check"><input type="checkbox" disabled={rendering||!previews[selected]||!!previews[selected]?.warnings.length} checked={reviewed.includes(selected)}
          onChange={e=>setReviewed(old=>e.target.checked?[...old,selected]:old.filter(i=>i!==selected))}/> I inspected this slide’s crop, text and identity.</label>
        <hr/><h2>Research record</h2><p>Checked {edition.checked} · {edition.vehicleIds.join(", ")||"Custom edition"}</p>
        <details><summary>Verified facts ({edition.facts.length})</summary>{edition.facts.map(f=><p key={f.id}>{f.text}</p>)}</details>
        <details><summary>Sources and attribution</summary>{edition.sources.map(s=><p key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.publisher} · {s.title}</a> · {s.checked}</p>)}</details>
        <label className="review-check"><input type="checkbox" checked={researchReviewed} onChange={e=>setResearchReviewed(e.target.checked)}/> I checked the facts, dates and image rights.</label>
        <label>Caption<textarea rows={4} value={edition.caption} onChange={e=>change({caption:e.target.value})}/></label>
        <label>Hashtags<input value={edition.hashtags.join(" ")} onChange={e=>change({hashtags:e.target.value.split(/\s+/).filter(Boolean)})}/></label>
        <div className="export-actions">
          <button disabled={!ready||!researchReviewed||!reviewed.includes(selected)||exporting} onClick={()=>exportSlides(false)}><Download size={16}/> Slide PNG</button>
          <button disabled={!ready||!researchReviewed||reviewed.length!==edition.slides.length||exporting} onClick={()=>exportSlides(true)}>Edition ZIP</button>
        </div>
        <p>{reviewed.length} of {edition.slides.length} slides reviewed. Manufacturer imagery may include CGI. Confirm publishing rights.</p>
      </section>
    </div>
    <p role="status" className="studio-message">{message}</p>
  </main>;
}
