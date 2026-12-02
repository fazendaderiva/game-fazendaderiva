import {binaryLandscape} from "./landscape-binary-index.js?v=0.8.3";
import {maskSignature,prepareVerge,expandVerge} from "./landscape-verges.js?v=0.8.3";
import {MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
export const BINARY_BYTES=456300, G_SCHEMA=1;
export async function loadBinaryLandscape(fetcher=fetch){
 const r=await fetcher(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url));
 if(!r.ok)throw Error("Máscaras binárias indisponíveis");
 const data=new Uint8Array(await r.arrayBuffer());if(data.length!==BINARY_BYTES)throw Error("Tamanho de máscara inválido");return data;
}
// One terrain lookup per coordinate, shared by signature, details and fallback.
export function memoTerrain(terrain,chunk){
 const p=3,w=chunk.w+2*p,h=chunk.h+2*p,x0=chunk.x-p,y0=chunk.y-p,grid=new Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)grid[y*w+x]=terrain(x+x0,y+y0);
 return (x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=x0&&y>=y0&&x<x0+w&&y<y0+h?grid[(y-y0)*w+x-x0]:terrain(x,y);
}
// Threshold the grass silhouette, leaving only a narrow antialiased material edge.
// Keep the relative path/yard weights and the signed shade channel.
export function sharpenVerge(raw){
 const result=raw.slice();
 for(let i=0;i<raw.length;i+=3){
  const p=raw[i+1]/255,y=raw[i]/255*(1-p),g=Math.max(0,1-p-y);
  const t=Math.max(0,Math.min(1,(g-.46)/.08)),grass=t*t*(3-2*t),rest=1-grass;
  const path=rest*p/Math.max(.000001,p+y);
  result[i]=Math.round(255*Math.max(0,Math.min(1,(rest-path)/Math.max(.000001,1-path))));
  result[i+1]=Math.round(255*path);
 }
 return result;
}
export function binaryRecord(bytes,chunk,signature,index=binaryLandscape){
 const r=index[chunk.x+","+chunk.y],n=(chunk.w*MATERIAL_SAMPLES+2)*(chunk.h*MATERIAL_SAMPLES+2)*3;
 if(!bytes||!r||r.signature!==signature||r.length!==n||!Number.isInteger(r.offset)||r.offset<0||r.offset+n>bytes.length)return null;
 return bytes.subarray(r.offset,r.offset+n);
}
export function createBinaryVergeCache(bytes,{limit=12,now=()=>performance.now(),index=binaryLandscape}={}){
 if(!Number.isInteger(limit)||limit<1)throw RangeError("Limite inválido");
 const cache=new Map();let hits=0,baked=0,computed=0,prepareMs=0,expandMs=0;
 function get(terrain,chunk,store,entry){
  const t=now(),memo=memoTerrain(terrain,chunk),signature=maskSignature(memo,chunk,store,entry),key=chunk.x+","+chunk.y+":"+signature;
  if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);hits++;prepareMs+=now()-t;return v;}
  let raw=binaryRecord(bytes,chunk,signature,index);
  if(raw)baked++;else{raw=prepareVerge(memo,chunk,store,entry);computed++;}
  const mid=now(),v=expandVerge(sharpenVerge(raw),memo,chunk,entry);
  // Make existing edge vegetation readable at gameplay scale; no new collision.
  v.verges=v.verges.map(d=>({...d,size:[0,1,3,4,7].includes(d.id)?Math.min(.72,d.size*1.55):d.size}));
  // Coverage must use the live terrain rather than a stale memo when called.
  const covers=v.covers;v.covers=(x,y)=>covers(x,y);
  prepareMs+=mid-t;expandMs+=now()-mid;cache.set(key,v);if(cache.size>limit)cache.delete(cache.keys().next().value);return v;
 }
 return {get,clear(){cache.clear();},stats(){return {size:cache.size,limit,hits,baked,computed,prepareMs,expandMs,bytes:[...cache.values()].reduce((n,v)=>n+v.yard.byteLength+v.path.byteLength+v.shade.byteLength,0)};}};
}
