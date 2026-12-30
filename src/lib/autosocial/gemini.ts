import "server-only";
import { GoogleGenAI, Type, type Schema, type Part } from "@google/genai";

export const textModel=()=>process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
export const visionModel=()=>process.env.GEMINI_VISION_MODEL || textModel();
export const str:Schema={type:Type.STRING};
export const bool:Schema={type:Type.BOOLEAN};
export const obj=(properties:Record<string,Schema>):Schema=>({type:Type.OBJECT,properties,required:Object.keys(properties)});
export const arr=(items:Schema):Schema=>({type:Type.ARRAY,items});
export function providerError(error:unknown) {
  const e=error as {status?:number;message?:string};
  const status=Number(e.status);
  const message=String(e.message??"");
  if(status===401 || status===403 || /API_KEY_INVALID|API key not valid|UNAUTHENTICATED|PERMISSION_DENIED/i.test(message))
    return new Error("Gemini authentication failed. Check GEMINI_API_KEY and project permissions.");
  if(status===429 || /RESOURCE_EXHAUSTED|quota|rate.limit/i.test(message))
    return new Error(/quota|daily|per.day|billing/i.test(message)?
      "Gemini quota exhausted. Check project quota and billing before retrying.":
      "Gemini rate limited the request. Retry after the rate window.");
  if(status===404) return new Error("Gemini model unavailable. Check GEMINI_MODEL or GEMINI_VISION_MODEL.");
  return new Error("Gemini request failed"+(status?" ("+status+")":"")+".");
}
export async function geminiJson<T>(contents:string|{role:string;parts:Part[]}[],schema:Schema,model=textModel()):Promise<T> {
  const key=process.env.GEMINI_API_KEY;
  if(!key) throw new Error("GEMINI_API_KEY is missing.");
  const ai=new GoogleGenAI({apiKey:key,httpOptions:{timeout:90000}});
  for(let attempt=0;attempt<3;attempt++) {
    try {
      const response=await ai.models.generateContent({model,contents,
        config:{responseMimeType:"application/json",responseSchema:schema}});
      if(!response.text) throw new Error("Empty Gemini response");
      try {return JSON.parse(response.text) as T;} catch {throw new Error("Gemini returned invalid JSON. Retry the research job.");}
    } catch(e) {
      if(e instanceof Error && e.message.startsWith("Gemini returned")) throw e;
      const status=Number((e as {status?:number}).status);
      const msg=String((e as {message?:string}).message??"");
      const quota=/daily|per.day|billing|quota.*exceed/i.test(msg);
      if(attempt<2 && !quota && [429,500,502,503,504].includes(status)) {
        await new Promise(r=>setTimeout(r,1000*2**attempt+Math.floor(Math.random()*250)));continue;
      }
      throw providerError(e);
    }
  }
  throw new Error("Gemini retry limit reached.");
}
