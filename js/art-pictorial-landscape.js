// Lab 02.2D: authored ground plate in world coordinates, with independent entities.
import {createMasterArt} from "./art-pictorial-master.js?v=0.8.3";
import {calibrationOptions} from "./art-contract.js?v=0.8.3";
import {supportsLandscape} from "./landscape-field.js?v=0.8.3";
import {ruralAsset,canPlaceRural,createRuralPainter} from "./rural-art-library.js?v=0.8.3";
export const LANDSCAPE_PLATE=Object.freeze({id:"venda-ground-d",area:"lopes",x:32,y:31,w:18,h:16,feather:1.5,native:64,crossX:46.5,crossY:40.5});
export const FENCE_MODULE=Object.freeze({assetId:"cerca-horizontal",atlas:"venda-fence-d",w:2,h:1,anchorY:.9375});
const FENCE_SITES=Object.freeze([{id:"venda-d-west-1",x:33,y:36},{id:"venda-d-west-2",x:35,y:36},{id:"venda-d-east-1",x:43,y:36}].map(Object.freeze));
const rect=(x,y,w,h)=>({x,y,w,h});
export function intersection(a,b){
 const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),r=Math.min(a.x+a.w,b.x+b.w),bottom=Math.min(a.y+a.h,b.y+b.h);
 return r>x&&bottom>y?rect(x,y,r-x,bottom-y):null;
}
export function plateSlice(chunk,density,tile,plate=LANDSCAPE_PLATE){
 const r=intersection(chunk,plate);if(!r)return null;
 return [(r.x-plate.x)*density,(r.y-plate.y)*density,r.w*density,r.h*density,r.x*tile,r.y*tile,r.w*tile,r.h*tile];
}
export function plateOpaque(chunk,plate=LANDSCAPE_PLATE){
 const f=plate.feather;
 return chunk.x>=plate.x+f&&chunk.y>=plate.y+f&&chunk.x+chunk.w<=plate.x+plate.w-f&&chunk.y+chunk.h<=plate.y+plate.h-f;
}
// Explicit lab-domain registry. No writes to the production map or save.
// The same immutable footprints are consumed by movement, A*, overlay and rendering.
export function createLandscapeFenceDomain(map,terrain,existingBlocked=()=>false){
 const cells=new Map(),placements=[];
 if(map.id!==LANDSCAPE_PLATE.area)return {placements:Object.freeze([]),blocked:()=>false,solidAt:()=>false};
 for(const site of FENCE_SITES){
  const footprint=[{x:site.x,y:site.y},{x:site.x+1,y:site.y}].map(Object.freeze);
  if(!footprint.every(p=>["grass","pasture","plaza"].includes(terrain(p.x,p.y))&&!existingBlocked(p.x,p.y)&&!map.portals.some(q=>q.x===p.x&&q.y===p.y)&&!cells.has(p.x+","+p.y)))continue;
  const entry=Object.freeze({...site,assetId:FENCE_MODULE.assetId,domainId:site.id,footprint:Object.freeze(footprint)});
  for(const p of footprint)cells.set(p.x+","+p.y,site.id);
  placements.push(entry);
 }
 return Object.freeze({placements:Object.freeze(placements),blocked:(x,y)=>cells.has(x+","+y),solidAt:(id,x,y)=>cells.get(x+","+y)===id});
}
const PLANTS=Object.freeze([
 ["touceira-raiz",33.45,37.75],["capim-palha",34.1,38.1],["grama-baixa",33.85,38.4],
 ["touceira-flor",44.8,38.1],["capim-raiz",44.45,37.8],["grama-baixa",44.4,38.5],
 ["grama-alta",34.7,42.8],["capim-palha",35.1,43.2],["flores-campo",35.35,43.05],
 ["touceira-raiz",44.85,42.7],["capim-raiz",44.4,43.05],["brotos",43.95,43.25],
 ["touceira-flor",39.5,45.25],["grama-baixa",39.1,45.6],["capim-palha",39.8,45.7],
 ["grama-alta",48.75,43.2],["capim-raiz",49.0,43.55],
 ["folhas-caidas",37.0,37.0],["solo-raizes",37.15,36.95],["folhas-caidas",42.95,36.95]
].map(Object.freeze));
export function landscapePlants(terrain,fences){
 return PLANTS.flatMap(([assetId,x,y],i)=>{
  const asset=ruralAsset(assetId),p={id:"landscape-plant-"+i,assetId,x,y};
  return !fences.blocked(Math.floor(x),Math.floor(y))&&canPlaceRural(asset,p,{terrain})?[Object.freeze(p)]:[];
 });
}
export function createLandscapeArt(map,assets,density,{cache,terrain,fences,shadowStrength=1.10,makeCanvas=()=>document.createElement("canvas")}={}){
 const plate=assets.variant(LANDSCAPE_PLATE.id,density),fence=assets.variant(FENCE_MODULE.atlas,density);
 const painter=createRuralPainter(assets,density,{atlasIds:["lopes-verges","lopes-verges-h"]});
 const plants=landscapePlants(terrain,fences).map(p=>({...p,asset:ruralAsset(p.assetId)})),ground=plants.filter(p=>p.asset.layer==="ground"),depth=plants.filter(p=>p.asset.layer==="depth");
 const base=createMasterArt(map,assets,density,{cache,makeCanvas,calibration:calibrationOptions(2.15,shadowStrength,true),decorateGround(){}});
 const validated=fences.placements.filter(p=>canPlaceRural(ruralAsset(p.assetId),{...p,x:p.x+.5,y:p.y+.5},{terrain,solidAt:fences.solidAt}));
 function shadow(ctx,x,y,w,h,a){ctx.save();ctx.fillStyle="rgba(49,40,24,"+a+")";ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 return Object.freeze({...base,landscapePlate:LANDSCAPE_PLATE,fencePlacements:validated,
  drawGroundChunk(ctx,m,t,chunk,tile){
   const slice=m.id===LANDSCAPE_PLATE.area&&tile===24&&plate?plateSlice(chunk,density,tile):null;
   // Opaque interiors may bypass the old composition; feathered edges use it as fallback.
   const cover=slice&&plateOpaque(chunk)?(x,y)=>supportsLandscape(t(x,y)):base.drawGroundChunk(ctx,m,t,chunk,tile);
   if(!slice||!cover)return cover;
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(plate,...slice);ctx.restore();
   const box=rect(chunk.x*tile,chunk.y*tile,chunk.w*tile,chunk.h*tile);
   for(const p of ground)if(intersection(painter.bounds(p.asset,p.x,p.y,tile),box)&&cover(Math.floor(p.x),Math.floor(p.y)))painter.draw(ctx,p.asset,p.x,p.y,tile);
   return cover;
  },
  drawBackdrop(ctx,m,chunk,tile){
   base.drawBackdrop?.(ctx,m,chunk,tile);if(m.id!==LANDSCAPE_PLATE.area||!fence)return;
   for(const p of validated)if(intersection(rect(p.x,p.y,2,2),chunk))shadow(ctx,(p.x+1)*tile,(p.y+.87)*tile,.92*tile,.13*tile,.22*shadowStrength);
  },
  depthObjects(ctx,m,view,tile){
   const out=base.depthObjects(ctx,m,view,tile);if(m.id!==LANDSCAPE_PLATE.area)return out;
   const visible=rect(-view.offsetX/view.scale,-view.offsetY/view.scale,view.width/view.scale,view.height/view.scale);
   for(const p of depth)if(intersection(painter.bounds(p.asset,p.x,p.y,tile),visible))out.push({id:p.id,y:p.y*tile,priority:0,draw:()=>painter.draw(ctx,p.asset,p.x,p.y,tile,{shadow:true})});
   if(fence)for(const p of validated){const y=(p.y+.8)*tile,b=rect(p.x*tile,y-FENCE_MODULE.anchorY*tile,2*tile,tile);if(intersection(b,visible))out.push({id:p.id,y,priority:0,draw:()=>ctx.drawImage(fence,0,0,2*density,density,b.x,b.y,b.w,b.h)});}
   return out;
  }
 });
}
