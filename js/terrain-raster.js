import {cameraView} from "./camera.js?v=0.8.3";
import {visibleChunks} from "./chunks.js?v=0.8.3";
import {maskSignature} from "./landscape-verges.js?v=0.8.3";
import {supportsLandscape} from "./landscape-field.js?v=0.8.3";
import {memoTerrain,G_SCHEMA} from "./landscape-binary.js?v=0.8.3";
export const RASTER_BUDGET=24*1024*1024;
export function routeChunks(map,positions,tile=24){
 const result=new Map();
 for(const p of positions){const view=cameraView({worldWidth:map.width*tile,worldHeight:map.height*tile,width:384,height:264,x:(p.x+.5)*tile,y:(p.y+.5)*tile});
  for(const c of visibleChunks(map,view,tile))result.set(c.x+","+c.y,c);
 }return [...result.values()];
}
export function terrainRasterKey(terrain,chunk,store,entry,density){
 return G_SCHEMA+":"+density+":"+maskSignature(memoTerrain(terrain,chunk),chunk,store,entry);
}
export function createTerrainRasterStore({budget=RASTER_BUDGET,makeCanvas=()=>document.createElement("canvas"),now=()=>performance.now()}={}){
 const records=new Map();let bytes=0,hits=0,misses=0,preparedMs=0;
 function clear(){records.clear();bytes=0;}
 function add(chunk,key,image,source){
  if(image.width<=0||image.height<=0)return false;
  const size=image.width*image.height*4,id=chunk.x+","+chunk.y,old=records.get(id);
  if(size>budget)return false;if(old){bytes-=old.bytes;records.delete(id);}
  while(bytes+size>budget&&records.size){const first=records.keys().next().value;bytes-=records.get(first).bytes;records.delete(first);}
  records.set(id,{key,image,source,bytes:size});bytes+=size;return true;
 }
 function prepare(art,map,terrain,chunk,density){
  const t=now(),c=makeCanvas();c.width=chunk.w*density;c.height=chunk.h*density;
  const ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.scale(density/24,density/24);ctx.translate(-chunk.x*24,-chunk.y*24);
  if(!art.drawGroundChunk(ctx,map,terrain,chunk,24))return false;
  const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store");
  const ok=add(chunk,terrainRasterKey(terrain,chunk,store,entry,density),c,"sessão");preparedMs+=now()-t;return ok;
 }
 function lookup(terrain,chunk,store,entry,density){
  const id=chunk.x+","+chunk.y,r=records.get(id);
  if(!r||r.key!==terrainRasterKey(terrain,chunk,store,entry,density)){misses++;return null;}
  records.delete(id);records.set(id,r);hits++;return r;
 }
 return {clear,add,prepare,lookup,stats(){return {size:records.size,bytes,budget,hits,misses,preparedMs,offline:[...records.values()].filter(r=>r.source==="offline").length};}};
}
export function createRasterArt(base,map,density,rasters){
 const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store");
 return Object.freeze({...base,drawGroundChunk(ctx,m,terrain,chunk,tile){
  if(m.id!==map.id||tile!==24)return base.drawGroundChunk(ctx,m,terrain,chunk,tile);
  const r=rasters.lookup(terrain,chunk,store,entry,density);
  if(!r)return base.drawGroundChunk(ctx,m,terrain,chunk,tile);
  ctx.drawImage(r.image,chunk.x*tile,chunk.y*tile,chunk.w*tile,chunk.h*tile);
  return (x,y)=>supportsLandscape(terrain(x,y));
 }});
}
// Optional externally baked WebP files. Manifest is checked against map, density and dimensions.
export async function loadOfflineRaster(manifest,rasters,map,terrain,chunk,density,{makeImage=()=>new Image()}={}){
 const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),key=terrainRasterKey(terrain,chunk,store,entry,density),r=manifest?.[chunk.x+","+chunk.y];
 if(!r||r.key!==key||r.file!==chunk.x+"-"+chunk.y+"-"+density+".webp")return false;
 try{
  const img=makeImage();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=new URL("../assets/terrain/baked/"+r.file,import.meta.url).href;});
  if(img.naturalWidth!==chunk.w*density||img.naturalHeight!==chunk.h*density)return false;
  return rasters.add(chunk,key,img,"offline");
 }catch{return false;}
}
