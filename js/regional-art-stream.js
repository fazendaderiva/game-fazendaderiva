// Region source residency is separate from the final chunk cache. The manager owns decoded images.
import {intersection} from "./pictorial-regions.js?v=0.8.3";
import {cameraView} from "./camera.js?v=0.8.3";
import {visibleChunks,CHUNK_SIZE} from "./chunks.js?v=0.8.3";
import {LOGICAL_WIDTH,LOGICAL_HEIGHT} from "./raster-profile.js?v=0.8.3";
export const REGION_BUDGET=12*1024*1024;
const expand=(r,n)=>({x:r.x-n,y:r.y-n,w:r.w+2*n,h:r.h+2*n});
export function regionBytes(p,density){return p.w*p.h*4*(p.native**2+(density===p.native?0:density**2));}
export function regionWindow(map,position,frame=null){
 const tile=24,view=cameraView({worldWidth:map.width*tile,worldHeight:map.height*tile,width:LOGICAL_WIDTH,height:LOGICAL_HEIGHT,x:frame?.x??(position.x+.5)*tile,y:frame?.y??(position.y+.5)*tile,zoom:frame?.scale??1});
 return {view,rect:{x:-view.offsetX/view.scale/tile,y:-view.offsetY/view.scale/tile,w:view.width/view.scale/tile,h:view.height/view.scale/tile}};
}
export function chooseRegions(index,area,window,density,resident,{budget=REGION_BUDGET,prefetch=6,retain=10}={}){
 const visible=expand(window,1),near=expand(window,prefetch),far=expand(window,retain);
 const candidates=index.query(area,far).filter(p=>intersection(p,near)||resident.has(p.id));
 const distance=p=>Math.hypot(p.x+p.w/2-window.x-window.w/2,p.y+p.h/2-window.y-window.h/2);
 candidates.sort((a,b)=>Number(!!intersection(b,visible))-Number(!!intersection(a,visible))||Number(!!intersection(b,near))-Number(!!intersection(a,near))||distance(a)-distance(b)||a.id.localeCompare(b.id));
 const desired=[],denied=[];let bytes=0;
 for(const p of candidates){const n=regionBytes(p,density);if(bytes+n<=budget){desired.push(p);bytes+=n;}else denied.push(p.id);}
 return {desired,denied,bytes,visible:index.query(area,visible).map(p=>p.id)};
}
export function affectedChunks(p,map){
 const out=[];for(let y=Math.floor(p.y/CHUNK_SIZE);y<=Math.floor((p.y+p.h-1)/CHUNK_SIZE);y++)for(let x=Math.floor(p.x/CHUNK_SIZE);x<=Math.floor((p.x+p.w-1)/CHUNK_SIZE);x++)if(x*CHUNK_SIZE<map.width&&y*CHUNK_SIZE<map.height)out.push(x+","+y);
 return out;
}
// One in-flight source, latest window wins. Budget accounts for native + requested variant.
export function createRegionStream({index,assets,budget=REGION_BUDGET,onChange=()=>{}}){
 if(!Number.isFinite(budget)||budget<=0)throw RangeError("Orçamento regional inválido");
 let enabled=false,retainStopped=false,desired=[],visible=[],denied=[],density=64,area=null,pending=null,loads=0,evictions=0,errors=0,peak=0;
 const resident=new Map(),failed=new Set();
 function notify(p,kind){onChange(p,kind);}
 function release(p){resident.delete(p.id);if(assets.release(p.id)){evictions++;notify(p,"evicted");}}
 function bytes(){return [...resident.values()].reduce((n,p)=>n+regionBytes(p,density),0);}
 function pump(){
  if(!enabled||pending)return;
  for(const r of desired)if(!resident.has(r.id)&&assets.has(r.id)){assets.variant(r.id,density);resident.set(r.id,r);notify(r,"loaded");}
  peak=Math.max(peak,bytes());
  const next=desired.find(p=>!resident.has(p.id)&&!failed.has(p.id));if(!next)return;
  pending=next;peak=Math.max(peak,bytes()+regionBytes(next,density));
  Promise.resolve().then(()=>assets.load(next.id)).then(()=>{
   if(!enabled){if(!retainStopped)assets.release(next.id);return;}
   if(!desired.some(p=>p.id===next.id)){assets.release(next.id);return;}
   assets.variant(next.id,density);resident.set(next.id,next);loads++;peak=Math.max(peak,bytes());notify(next,"loaded");
  }).catch(()=>{errors++;failed.add(next.id);notify(next,"error");}).finally(()=>{pending=null;if(enabled){pump();notify(next,"settled");}});
 }
 function update(nextArea,window,nextDensity=64){
  enabled=true;area=nextArea;
  if(density!==nextDensity){for(const p of [...resident.values()])release(p);density=nextDensity;}
  const p=chooseRegions(index,area,window,density,new Set(resident.keys()),{budget});
  desired=p.desired;visible=p.visible;denied=p.denied;
  const ids=new Set(desired.map(r=>r.id));
  for(const id of [...failed])if(!ids.has(id))failed.delete(id);
  for(const r of [...resident.values()])if(!ids.has(r.id))release(r);
  // Adopt a source loaded in a historical style; do not double-decode.
  // Adoption is deferred to pump while a previous request is still in flight.
  // Remove historical region sources outside this window.
  for(const r of index.regions)if(!ids.has(r.id)&&assets.has(r.id)&&pending?.id!==r.id)release(r);
  peak=Math.max(peak,bytes());pump();return stats();
 }
 function stop({retain=false}={}){enabled=false;retainStopped=retain;desired=[];visible=[];denied=[];failed.clear();for(const p of [...resident.values()]){if(!retain)release(p);}resident.clear();}
 function stats(){return {active:enabled,resident:[...resident.keys()],wanted:desired.map(p=>p.id),visible:[...visible],denied:[...denied],pending:pending?.id??null,failed:[...failed],bytes:bytes(),budget,peak,loads,evictions,errors};}
 return {update,stop,stats};
}
// Choose one not-yet-cached chunk ahead on a known route, without evicting the visible set.
export function nextPrefetchChunk(map,current,future,has,max,frame=null){
 if(frame||!future)return null;
 const now=visibleChunks(map,regionWindow(map,current).view,24),keys=new Set(now.map(c=>c.key));
 if(keys.size>=max)return null;
 return visibleChunks(map,regionWindow(map,future).view,24).find(c=>!keys.has(c.key)&&!has(c.key))??null;
}
