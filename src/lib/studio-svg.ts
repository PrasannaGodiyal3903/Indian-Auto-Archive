import { dimensions, type Direction, type EditorialSlide, type OutputSize } from "./studio-editorial";
import { readFileSync } from "fs";
import path from "path";
import { parse, type Font } from "opentype.js";

export type EmbeddedImage={data:string;width:number;height:number};
const dark="#171b1b", cream="#f4f0e7", red="#bd382b", silver="#bfc3bc";
const esc=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fonts=new Map<number,Font>();
function face(weight:number) {
  const w=weight>=775?800:weight>=600?700:500;
  let font=fonts.get(w);
  if(!font) {
    const bytes=readFileSync(path.join(process.cwd(),"src","assets","fonts","Manrope-"+w+".ttf"));
    font=parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer);
    fonts.set(w,font);
  }
  return font;
}
function measure(s:string,size:number,weight:number) {
  return face(weight).getAdvanceWidth(s,size,{kerning:true});
}
function split(s:string,width:number,size:number,weight:number) {
  const lines:string[]=[];let line="";
  for(const word of s.split(/\s+/)) {
    const next=line?line+" "+word:word;
    if(line && measure(next,size,weight)>width){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);return lines;
}
export function composeEditorial(s:EditorialSlide,direction:Direction,size:OutputSize,images:EmbeddedImage[],index:number,total:number,url:string) {
  const [W,H]=dimensions[size], a:string[]=[], warnings:string[]=[];let clip=0;
  const r=(x:number,y:number,w:number,h:number,c:string)=>a.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  const path=(d:string,c:string)=>a.push(`<path d="${d}" fill="${c}"/>`);
  const txt=(v:string,x:number,y:number,sz:number,c:string,weight=600,anchor="start")=>{
    const font=face(weight), advance=font.getAdvanceWidth(v,sz,{kerning:true});
    const xx=anchor==="end"?x-advance:anchor==="middle"?x-advance/2:x;
    const d=font.getPath(v,xx,y,sz,{kerning:true}).toPathData(2);
    a.push(`<path d="${d}" fill="${c}"/>`);
  };
  const block=(v:string,x:number,y:number,w:number,h:number,sz:number,c:string,weight=600)=>{
    const lines=split(v,w,sz,weight), leading=sz*1.16;
    if(lines.length*leading>h || lines.some(l=>measure(l,sz,weight)>w))warnings.push("Text exceeds its allotted area");
    lines.forEach((l,i)=>txt(l,x,y+sz+i*leading,sz,c,weight));
    return lines.length*leading;
  };
  const photo=(i:number,x:number,y:number,w:number,h:number,shape?:string)=>{
    const img=images[i];
    if(!img){warnings.push("Missing image for "+s.layout);return;}
    const id="clip"+clip++;
    a.push(`<defs><clipPath id="${id}">${shape?`<path d="${shape}"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`}</clipPath></defs><g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${img.width} ${img.height}" preserveAspectRatio="xMidYMid slice"><image width="${img.width}" height="${img.height}" href="${img.data}"/></svg></g>`);
  };
  const mark=(x:number,y:number,c:string)=>{
    a.push(`<g transform="translate(${x} ${y}) skewX(-13)"><rect x="0" y="4" width="8" height="28" fill="${red}"/><rect x="12" width="8" height="36" fill="${c}"/><rect x="24" y="8" width="8" height="21" fill="${c}"/></g>`);
    txt("Indian Auto Archive",x+53,y+28,25,c,700);
  };
  const tag=(label:string,x:number,y:number)=>{
    const name=label.split(" · ")[0], width=Math.min(430,measure(name,25,700)+32);
    r(x,y,width,46,dark);txt(name,x+15,y+32,25,cream,700);
  };
  const footer=(c:string)=>{txt(String(index+1).padStart(2,"0")+" / "+String(total).padStart(2,"0"),1016,H-32,24,c,600,"end");};
  const light=direction==="Technical" || (direction==="Atelier" && s.layout!=="cover" && s.layout!=="closing") ||
    (direction==="Cinematic" && ["design","price","features","verdict"].includes(s.layout));
  const bg=light?cream:dark, fg=light?dark:cream, muted=light?"#52564e":silver;
  r(0,0,W,H,bg);
  if(s.layout==="closing") {
    const ph=Math.round(H*.48);photo(0,0,0,W,ph);
    r(0,ph,1080,H-ph,dark);r(64,ph+48,68,5,red);mark(64,ph+75,cream);
    const used=block(s.title,60,ph+133,940,H*.19,size==="Square"?55:76,cream,800);
    block(s.copy,64,ph+145+used,925,H*.17,size==="Square"?26:32,silver,500);
    txt("MORE TO EXPLORE AT INDIAN AUTO ARCHIVE",64,H-82,23,cream,700);
    txt(url?url.replace(/^https?:\/\//,"").replace(/\/$/,""):"Website URL to be configured",64,H-40,25,silver);
  } else if(s.layout==="cover" && images.length===1 && direction==="Cinematic") {
    photo(0,0,0,W,H);
    a.push(`<rect x="0" y="${H*.73}" width="1080" height="${H*.27}" fill="${dark}" fill-opacity=".88"/>`);
    r(0,0,355,76,dark);mark(30,19,cream);
    r(64,H*.73+26,60,5,red);
    const used=block(s.title,60,H*.73+38,960,H*.14,size==="Square"?61:82,cream,800);
    block(s.copy,64,H*.73+43+used,920,H*.10,30,cream,500);footer(silver);
  } else if(s.layout==="cover" && images.length>1 && direction==="Cinematic") {
    const split=Math.round(H*.39), base=Math.round(H*.75);
    photo(0,0,0,W,split+65,`M0 0H1080V${split-55}L0 ${split+65}Z`);
    photo(1,0,split-55,W,base-split+120,`M0 ${split+65}L1080 ${split-55}V${base}H0Z`);
    tag(s.images[0].label,64,split-70);tag(s.images[1].label,64,base-55);
    r(0,base,W,H-base,dark);r(64,base+26,62,5,red);
    block(s.title,60,base+39,960,H*.14,size==="Square"?60:84,cream,800);
    block(s.copy,64,base+H*.15,910,H*.09,30,silver,500);
    r(0,0,355,76,dark);mark(30,19,cream);footer(silver);
  } else if(s.layout==="verdict" && s.recommendations?.length) {
    const ph=Math.round(H*(size==="Square"?.38:.45)), insetH=Math.round(H*(size==="Square"?.17:.22));
    photo(0,0,0,W,ph);photo(1,575,ph-38,505,insetH);
    r(0,0,355,76,dark);mark(30,19,cream);
    r(60,ph+27,64,5,red);
    const y=ph+insetH+5, used=block(s.title,60,y,960,120,68,fg,800);
    s.recommendations.forEach((v,i)=>{
      const yy=y+used+25+i*120;
      r(64,yy,5,90,i? "#879187":red);
      txt(v.label,88,yy+29,31,fg,800);
      block(v.copy,88,yy+38,900,65,29,muted,500);
    });
    block(s.copy,64,H-105,900,65,25,muted,500);footer(muted);
  } else if(s.matrix?.rows.length) {
    const ph=Math.round(H*.33);
    photo(0,0,0,700,ph);photo(1,705,0,375,ph);
    r(0,0,355,76,dark);mark(30,19,cream);
    const y=ph+32, used=block(s.title,60,y,960,105,65,fg,800);
    const top=y+used+35, rowH=Math.min(130,(H-top-180)/(s.matrix.rows.length+1));
    txt(s.matrix.columns[0],465,top+30,29,fg,800);txt(s.matrix.columns[1],760,top+30,29,fg,800);
    s.matrix.rows.forEach((row,i)=>{
      const yy=top+(i+1)*rowH;
      r(64,yy-12,952,2,light?"#bcbcb0":"#49514a");
      txt(row.label,64,yy+30,28,muted,700);
      block(row.values[0],465,yy+2,280,rowH-12,26,fg,700);
      block(row.values[1],760,yy+2,255,rowH-12,26,fg,700);
    });
    block(s.copy,64,H-120,900,85,26,muted,500);footer(muted);
  } else if(s.layout==="price" && s.metrics?.length) {
    const ph=Math.round(H*.31);photo(0,0,0,W,ph);
    r(0,0,355,76,dark);mark(30,19,cream);
    const y=ph+30, used=block(s.title,60,y,960,110,size==="Square"?55:68,fg,800);
    const top=y+used+58, bottom=H-185, height=bottom-top;
    const max=Math.max(1,...s.metrics.map(m=>m.value)), cell=952/s.metrics.length;
    for(let j=0;j<=4;j++)r(64,top+j*height/4,952,2,light?"#c9c8bd":"#4b524a");
    s.metrics.forEach((m,i)=>{
      const center=64+cell*(i+.5), bw=Math.min(230,cell*.64), bh=height*m.value/max;
      r(center-bw/2,bottom-bh,bw,bh,i===0?red:"#879187");
      txt(m.display||m.value+" "+m.unit,center,bottom-bh-12,34,fg,800,"middle");
      txt(m.name,center,bottom+39,29,fg,700,"middle");
    });
    block(s.copy,64,H-105,900,70,26,muted,500);footer(muted);
  } else if(s.layout==="power" && s.metrics?.length) {
    const ph=Math.round(H*.27);photo(0,0,0,W,ph);
    r(0,0,355,76,dark);mark(30,19,cream);
    const y=ph+35, used=block(s.title,60,y,960,110,size==="Square"?55:68,fg,800);
    const start=y+used+30, available=H-start-170, step=Math.min(290,available/s.metrics.length);
    const max=Math.max(1,...s.metrics.map(m=>m.value));
    s.metrics.forEach((m,i)=>{
      const yy=start+i*step;
      txt(m.name,64,yy+37,32,fg,700);txt(m.display || m.value+" "+m.unit,1016,yy+40,42,fg,800,"end");
      const barH=Math.min(42,step*.28);
      r(64,yy+57,952,barH,light?"#d5d2c7":"#414740");
      r(64,yy+57,952*m.value/max,barH,i===0?red:"#929b90");
    });
    const axis=start+s.metrics.length*step-25;
    txt("0",64,axis,23,muted,600);
    txt(max+" "+s.metrics[0].unit,1016,axis,23,muted,600,"end");
    block(s.copy,64,H-130,900,96,27,muted,500);footer(muted);
  } else if((s.layout==="design" || s.layout==="cabin" || s.layout==="features" || s.layout==="verdict") && images.length>1) {
    if(direction==="Technical") {
      const ph=Math.round(H*.42);photo(0,0,0,650,ph);photo(1,660,0,420,ph);
      mark(30,19,cream);r(0,ph,W,6,red);
      const used=block(s.title,60,ph+34,960,130,68,fg,800);
      block(s.copy,64,ph+52+used,925,H-ph-used-125,36,muted,500);
    } else {
      const ph=Math.round(H*.49), detail=Math.round(H*.25), dx=390;
      photo(0,0,0,W,ph);
      photo(1,dx,ph-26,W-dx,detail);
      if(s.images.length>1 && s.images[0].label.split(" · ")[0]!==s.images[1].label.split(" · ")[0]) {
        tag(s.images[0].label,64,ph-63);tag(s.images[1].label,dx+18,ph+detail-81);
      }
      r(0,ph,dx-12,detail-26,bg);
      r(60,ph+27,45,5,red);
      txt(s.layout==="cabin"?"Cabin study":s.layout==="verdict"?"The verdict":"Design notes",60,ph+75,28,fg,700);
      r(0,0,355,76,dark);mark(30,19,cream);
      const y=ph+detail+14;
      const used=block(s.title,60,y,960,H*.105,size==="Square"?55:65,fg,800);
      block(s.copy,64,y+used+10,925,H-y-used-48,31,muted,500);
      footer(muted);
    }
  } else if(s.layout==="cover" && direction==="Atelier") {
    const ph=Math.round(H*.66);
    photo(0,160,70,920,ph);
    mark(60,22,fg);r(60,ph+93,65,5,red);
    const used=block(s.title,60,ph+115,960,H*.16,size==="Square"?58:79,fg,800);
    block(s.copy,64,ph+125+used,900,H-ph-used-185,30,muted,500);footer(muted);
  } else if(s.layout==="cover" && direction==="Technical") {
    const ph=Math.round(H*.48);
    photo(0,0,0,W,ph);r(0,0,355,76,dark);mark(30,19,cream);
    r(64,ph+40,58,5,red);
    const used=block(s.title,60,ph+70,960,H*.19,size==="Square"?58:82,fg,800);
    block(s.copy,64,ph+85+used,880,H*.20,34,muted,500);
    txt("Vehicle study",64,H-35,25,muted,700);footer(muted);
  } else {
    const ph=Math.round(H*(direction==="Cinematic"?.67:direction==="Atelier"?.56:.48));
    photo(0,0,0,W,ph);
    r(0,0,355,76,dark);mark(30,19,cream);
    r(0,ph,W,5,red);
    const used=block(s.title,60,ph+25,960,H*.17,size==="Square"?62:82,fg,800);
    block(s.copy,64,ph+36+used,920,H-ph-used-78,32,muted,500);footer(muted);
  }
  if(images.some(i=>i.width<850 || i.height<450))warnings.push("A selected image is below 850 × 450");
  return {svg:`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">${a.join("")}</svg>`.replace(/ href="data:/g,' xlink:href="data:'),warnings:[...new Set(warnings)]};
}
