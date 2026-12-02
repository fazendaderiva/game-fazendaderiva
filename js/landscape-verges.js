import {createLandscapeField, supportsLandscape, MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
import {edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {lopesRoads} from "./lopes-content.js?v=0.8.3";
export const VERGE_SCHEMA=1, MASK_CACHE_LIMIT=12;
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const grassType=t=>t==="grass"||t==="pasture";
const roadTypes=new Set(["path","plaza","building"]);
const noise=(x,y,k)=>(edgeHash(x,y,k)&65535)/65535;
export function vergeWeights(p,x,y){
 // Irregular, narrow material boundary; no broad crossfade.
 const jitter=(noise(Math.floor(x*12),Math.floor(y*12),81)-.5)*.13;
 const grass=smooth((p.grass+jitter-.40)/.20);
 const road=1-grass,ratio=p.path/Math.max(.000001,p.path+p.yard);
 const path=road*smooth((ratio-.24)/.52);
 return {grass,path,yard:road-path,shade:p.shade};
}
export function maskSignature(terrain,chunk,store,entry){
 let h=2166136261;const add=s=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);};
 add(JSON.stringify([VERGE_SCHEMA,chunk.x,chunk.y,chunk.w,chunk.h,store.x,store.y,store.w,store.h,entry.x,entry.y,lopesRoads]));
 for(let y=chunk.y-3;y<chunk.y+chunk.h+3;y++)for(let x=chunk.x-3;x<chunk.x+chunk.w+3;x++)add(String(terrain(x,y))+";");
 return (h>>>0).toString(16).padStart(8,"0");
}
// Three bytes per sample, signed shade stored as 128+/-127. No Canvas in preparation.
export function prepareVerge(terrain,chunk,store,entry){
 const field=createLandscapeField(terrain,chunk,store,entry),s=MATERIAL_SAMPLES,w=chunk.w*s+2,h=chunk.h*s+2,raw=new Uint8Array(w*h*3);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=chunk.x+(i-.5)/s,y=chunk.y+(j-.5)/s,p=vergeWeights(field.sample(x,y),x,y),k=(j*w+i)*3;
  raw[k]=Math.round(255*clamp(p.yard/Math.max(.00001,1-p.path)));
  raw[k+1]=Math.round(255*p.path);raw[k+2]=Math.round(128+127*p.shade);
 }
 return raw;
}
// PackBits-like runs of equal bytes, or literals. Deterministic, no dependencies.
export function packBytes(raw){
 const out=[];let i=0;
 while(i<raw.length){
  let run=1;while(run<128&&i+run<raw.length&&raw[i+run]===raw[i])run++;
  if(run>=3){out.push(127+run,raw[i]);i+=run;continue;}
  const start=i;i+=run;
  while(i<raw.length&&i-start<128){let n=1;while(n<3&&i+n<raw.length&&raw[i+n]===raw[i])n++;if(n>=3)break;if(i-start+n>128)break;i+=n;}
  out.push(i-start-1);for(let j=start;j<i;j++)out.push(raw[j]);
 }return Uint8Array.from(out);
}
export function unpackBytes(packed,length){
 const out=new Uint8Array(length);let i=0,j=0;
 while(i<packed.length){const tag=packed[i++],n=tag<128?tag+1:tag-127;
  if(j+n>length||i+(tag<128?n:1)>packed.length)throw Error("Máscara territorial inválida");
  if(tag<128){out.set(packed.subarray(i,i+n),j);i+=n;}else out.fill(packed[i++],j,j+n);
  j+=n;
 }if(j!==length)throw Error("Máscara territorial incompleta");return out;
}
const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
export function encode64(bytes){let out="";for(let i=0;i<bytes.length;i+=3){const v=(bytes[i]<<16)|((bytes[i+1]??0)<<8)|(bytes[i+2]??0);out+=chars[(v>>>18)&63]+chars[(v>>>12)&63]+(i+1<bytes.length?chars[(v>>>6)&63]:"=")+(i+2<bytes.length?chars[v&63]:"=");}return out;}
function decode64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
export function bakeVergeRecord(terrain,chunk,store,entry){
 return {signature:maskSignature(terrain,chunk,store,entry),data:encode64(packBytes(prepareVerge(terrain,chunk,store,entry)))};
}
export function vergeDetails(raw,terrain,chunk,entry){
 const s=MATERIAL_SAMPLES,w=chunk.w*s+2,result=[];
 // Stable global half-tile lattice, selected only near an actual grass/soil boundary.
 for(let gy=chunk.y*2;gy<(chunk.y+chunk.h)*2;gy++)for(let gx=chunk.x*2;gx<(chunk.x+chunk.w)*2;gx++){
  const n=edgeHash(gx,gy,93),x=(gx+.18+(n%57)/100)/2,y=(gy+.18+((n>>>8)%57)/100)/2;
  const tx=Math.floor(x),ty=Math.floor(y),t=terrain(tx,ty);
  if(!supportsLandscape(t)||t==="building"||Math.abs(tx-entry.x)+Math.abs(ty-entry.y)<2)continue;
  const ix=Math.round((x-chunk.x)*s+.5),iy=Math.round((y-chunk.y)*s+.5),k=(iy*w+ix)*3;
  const g=(1-raw[k]/255)*(1-raw[k+1]/255);
  const near=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>grassType(t)?roadTypes.has(terrain(tx+dx,ty+dy)):grassType(terrain(tx+dx,ty+dy)));
  if(near&&g>.06&&g<.96&&n%3!==0){
   const id=[0,1,3,4,7][(n>>>16)%5],size=.26+((n>>>20)%18)/100;
   result.push({id,x,y,size});
  }else if(roadTypes.has(t)&&g<.12&&n%43===0){result.push({id:n%2?5:6,x,y,size:.18+((n>>>12)%12)/100});}
  else if(grassType(t)&&g>.95&&n%61===0){result.push({id:n%2?2:4,x,y,size:.28+((n>>>12)%18)/100});}
 }return result;
}
export function expandVerge(raw,terrain,chunk,entry,detailRaw=raw){
 const w=chunk.w*MATERIAL_SAMPLES+2,h=chunk.h*MATERIAL_SAMPLES+2;
 if(raw.length!==w*h*3)throw Error("Dimensão de máscara inválida");
 const yard=new Uint8ClampedArray(w*h*4),path=new Uint8ClampedArray(w*h*4),shade=new Uint8ClampedArray(w*h*4);
 for(let i=0,j=0;i<raw.length;i+=3,j+=4){yard[j+3]=raw[i];path[j+3]=raw[i+1];const q=raw[i+2]-128;
  shade[j]=q<0?47:230;shade[j+1]=q<0?52:204;shade[j+2]=q<0?27:135;shade[j+3]=Math.round(Math.abs(q)*255/127);
 }
 return {w,h,yard,path,shade,covers:(x,y)=>supportsLandscape(terrain(x,y)),verges:vergeDetails(detailRaw,terrain,chunk,entry)};
}
export function createVergeCache(records,{limit=MASK_CACHE_LIMIT,now=()=>performance.now()}={}){
 if(!Number.isInteger(limit)||limit<1)throw RangeError("Limite inválido");
 const cache=new Map();let hits=0,baked=0,computed=0,prepareMs=0,expandMs=0;
 function get(terrain,chunk,store,entry){
  const signature=maskSignature(terrain,chunk,store,entry),key=chunk.x+","+chunk.y+":"+signature;
  if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);hits++;return v;}
  const t=now(),record=records[chunk.x+","+chunk.y],length=(chunk.w*MATERIAL_SAMPLES+2)*(chunk.h*MATERIAL_SAMPLES+2)*3;
  let raw;
  if(record?.signature===signature){try{raw=unpackBytes(decode64(record.data),length);baked++;}catch{/* fallback on bad data */}}
  if(!raw){raw=prepareVerge(terrain,chunk,store,entry);computed++;}
  const middle=now(),expanded=expandVerge(raw,terrain,chunk,entry);prepareMs+=middle-t;expandMs+=now()-middle;
  cache.set(key,expanded);if(cache.size>limit)cache.delete(cache.keys().next().value);return expanded;
 }
 return {get,clear(){cache.clear();},stats(){return {size:cache.size,limit,hits,baked,computed,prepareMs,expandMs,bytes:[...cache.values()].reduce((n,v)=>n+v.yard.byteLength+v.path.byteLength+v.shade.byteLength,0)};}};
}
