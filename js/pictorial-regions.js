// Pictorial region descriptors use fictional world coordinates, never screen coordinates.
import {CHUNK_SIZE} from "./chunks.js?v=0.8.3";
export const VENDA_REGION=Object.freeze({id:"venda-ground-d",area:"lopes",x:32,y:31,w:18,h:16,feather:1.5,native:64,crossX:46.5,crossY:40.5});
export const PICTORIAL_REGIONS=Object.freeze([VENDA_REGION]);
// Concrete plates intentionally contain transparent pixels outside the plaza.
export const CHURCH_REGION=Object.freeze({id:"igreja-ground-b1",area:"lopes",x:50,y:23,w:14,h:11,feather:0,native:64,opaque:false});
export const CROSS_REGION=Object.freeze({id:"cruzeiro-ground-b1",area:"lopes",x:44,y:23,w:6,h:8,feather:0,native:64,opaque:false});
export const B1_REGIONS=Object.freeze([...PICTORIAL_REGIONS,CHURCH_REGION,CROSS_REGION]);
export function intersection(a,b){
 const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),r=Math.min(a.x+a.w,b.x+b.w),bottom=Math.min(a.y+a.h,b.y+b.h);
 return r>x&&bottom>y?{x,y,w:r-x,h:bottom-y}:null;
}
export function plateSlice(chunk,density,tile,plate=VENDA_REGION){
 const r=intersection(chunk,plate);if(!r)return null;
 return [(r.x-plate.x)*density,(r.y-plate.y)*density,r.w*density,r.h*density,r.x*tile,r.y*tile,r.w*tile,r.h*tile];
}
export function plateOpaque(chunk,plate=VENDA_REGION){
 const f=plate.feather;
 return plate.opaque!==false&&chunk.x>=plate.x+f&&chunk.y>=plate.y+f&&chunk.x+chunk.w<=plate.x+plate.w-f&&chunk.y+chunk.h<=plate.y+plate.h-f;
}
export function createPictorialRegionIndex(regions=PICTORIAL_REGIONS,{chunkSize=CHUNK_SIZE}={}){
 if(!Number.isInteger(chunkSize)||chunkSize<1)throw Error("Chunk inválido");
 const ids=new Set(),cells=new Map(),list=[];
 for(const raw of regions){
  const p=Object.freeze({...raw});
  if(typeof p.id!=="string"||!p.id||ids.has(p.id)||typeof p.area!=="string"||!p.area||![p.x,p.y,p.w,p.h].every(Number.isInteger)||p.x<0||p.y<0||p.w<=0||p.h<=0||!Number.isFinite(p.feather)||p.feather<0||p.feather*2>=Math.min(p.w,p.h)||p.native!==64)throw Error("Região pictórica inválida: "+p.id);
  if(list.some(q=>q.area===p.area&&intersection(p,q)))throw Error("Regiões pictóricas sobrepostas: "+p.id);
  ids.add(p.id);list.push(p);
  for(let y=Math.floor(p.y/chunkSize);y<=Math.floor((p.y+p.h-1)/chunkSize);y++)for(let x=Math.floor(p.x/chunkSize);x<=Math.floor((p.x+p.w-1)/chunkSize);x++){
   const key=p.area+":"+x+","+y;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);
  }
 }
 function query(area,chunk){
  const found=new Set();
  for(let y=Math.floor(chunk.y/chunkSize);y<=Math.ceil((chunk.y+chunk.h)/chunkSize)-1;y++)for(let x=Math.floor(chunk.x/chunkSize);x<=Math.ceil((chunk.x+chunk.w)/chunkSize)-1;x++)
   for(const p of cells.get(area+":"+x+","+y)??[])if(intersection(p,chunk))found.add(p);
  return [...found];
 }
 return Object.freeze({query,regions:Object.freeze(list)});
}
// Mask samples within opaque artwork are invisible, except near the feather.
// Leave a conservative half-tile guard around the fully opaque interior.
export function hiddenMaskSample(regions,x,y){
 return regions.some(p=>{const f=p.feather+.5;return p.opaque!==false&&x>=p.x+f&&y>=p.y+f&&x<=p.x+p.w-f&&y<=p.y+p.h-f;});
}
export function createRegionPainter(index,assets,density,{live=false}={}){
 const images=live?null:new Map(index.regions.map(p=>[p.id,assets.variant(p.id,density)]));
 const image=id=>live?assets.variant(id,density):images.get(id);
 function active(area,chunk){return index.query(area,chunk).filter(p=>image(p.id));}
 return Object.freeze({active,draw(ctx,chunk,tile,plates){for(const p of plates){const slice=plateSlice(chunk,density,tile,p);const img=image(p.id);if(slice&&img)ctx.drawImage(img,...slice);}}});
}
