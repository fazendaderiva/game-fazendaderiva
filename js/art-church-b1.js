// 02.3B.1-R3 — reconstructed pictorial sprites from master v2, 6x10 church proportion.
// All footprints are experimental lab-only; church footprint remains the production building.
import {createLandscapeArt} from "./art-pictorial-landscape.js?v=0.8.3";
import {CHURCH_REGION,CROSS_REGION,intersection} from "./pictorial-regions.js?v=0.8.3";
import {pictorialRegions} from "./art-pictorial.js?v=0.8.3";
import {communityGround} from "./lopes-content.js?v=0.8.3";
export const CHURCH_ATLAS="igreja-b1-objects";
export const CHURCH_SPRITES=Object.freeze(Object.fromEntries(Object.entries({
 church:[0,0,384,640],stairs:[0,640,384,112],cross:[384,0,128,192],pedestal:[384,192,64,64],
 wall:[384,256,128,48],side:[384,320,24,64],paving:[384,384,64,64],shrub:[448,384,64,64],palm:[512,0,128,256]
}).map(([k,v])=>[k,Object.freeze(v)])));
const rect=(x,y,w=1,h=1)=>({x,y,w,h});
const within=(p,x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h;
export function churchPaving(x,y){
 // B.1 covers the northern part of the logical plaza; the court is still B.2.
 return within(communityGround,x,y)&&y<34;
}
export function churchPlatePaving(x,y){
 return churchPaving(x,y)&&(within(CHURCH_REGION,x,y)||within(CROSS_REGION,x,y));
}
// The sports field remains logically sport; this is only its temporary grass material.
export const churchVisualTerrain=(terrain,x,y)=>terrain(x,y)==="sport"?"grass":terrain(x,y);
export function churchObjectBounds(p){
 if(p.sprite==="cross")return rect(p.x-.5,p.y+1-3.6,2,3.6);
 if(p.sprite==="palm")return rect(p.x-.5,p.y+1-4,2,4);
 // Align the horizontal caps with the centreline of the side walls.
 if(p.sprite==="wall"){
  const left=p.x===48?.36:0,right=p.x+p.w===52?.36:0;
  return rect(p.x+left,p.y+.18,p.w-left-right,.75);
 }
 // Extend only the north/south joints, not the free entrance ends.
 const top=p.y===26?.20:0,bottom=p.x===48&&p.y===28?.22:0;
 return rect(p.x+.36,p.y-top,.28,1+top+bottom);
}
export const CHURCH_ROUTE=Object.freeze([[57,32],[53,27],[53,24],[58,24],[62,24],[62,27],[62,32],[57,32]].map(([x,y])=>Object.freeze({x,y})));
export const CROSS_ENTRY=Object.freeze({x:51,y:28});
export const CROSS_VISIT=Object.freeze({x:50,y:28});
// Atomic enclosure: if any required cell is already occupied, don't build a broken wall.
export function createChurchDomain(map,terrain,blocked=()=>false){
 const cells=new Set(),objects=[];
 const permitted=p=>p.x>=0&&p.y>=0&&p.x<map.width&&p.y<map.height&&churchPaving(p.x,p.y)&&["plaza","path"].includes(terrain(p.x,p.y))&&!blocked(p.x,p.y)&&!(map.portals??[]).some(q=>q.x===p.x&&q.y===p.y);
 const walls=[
  {id:"cruz-norte-1",x:48,y:25,w:2,h:1,sprite:"wall"},{id:"cruz-norte-2",x:50,y:25,w:2,h:1,sprite:"wall"},
  {id:"cruz-sul-1",x:48,y:29,w:2,h:1,sprite:"wall"},{id:"cruz-sul-2",x:50,y:29,w:2,h:1,sprite:"wall"},
  ...[26,27,28].map(y=>({id:"cruz-oeste-"+y,x:48,y,w:1,h:1,sprite:"side"})),
  {id:"cruz-leste-26",x:51,y:26,w:1,h:1,sprite:"side"},
  {id:"cruzeiro",x:49,y:27,w:1,h:1,sprite:"cross"}
 ];
 const footprint=o=>Array.from({length:o.w*o.h},(_,i)=>({x:o.x+i%o.w,y:o.y+Math.floor(i/o.w)}));
 const add=o=>{const f=footprint(o);for(const p of f)cells.add(p.x+","+p.y);objects.push(Object.freeze({...o,footprint:Object.freeze(f.map(Object.freeze))}));};
 const enabled=map.id==="lopes"&&walls.every(o=>footprint(o).every(permitted))&&[CROSS_ENTRY,CROSS_VISIT].every(permitted);
 if(enabled)walls.forEach(add);
 if(map.id==="lopes")for(const p of [{id:"palmeira-oeste",x:52,y:26,w:1,h:1,sprite:"palm"},{id:"palmeira-leste",x:63,y:26,w:1,h:1,sprite:"palm"}])if(permitted(p))add(p);
 return Object.freeze({enabled,objects:Object.freeze(objects),blocked:(x,y)=>cells.has(x+","+y)});
}
// The foot anchor and footprint are invariant; the visual extension is 6x10 tiles centered on the 8x5 building.
export const CHURCH_VISUAL_HEIGHT=10;
export const CHURCH_VISUAL_WIDTH=6;
export function churchVisualBounds(b){return rect(b.x+(b.w-CHURCH_VISUAL_WIDTH)/2,b.y+b.h-CHURCH_VISUAL_HEIGHT,CHURCH_VISUAL_WIDTH,CHURCH_VISUAL_HEIGHT);}
export function churchSpriteSlices(b){
 const q=churchVisualBounds(b);
 return [{source:[0,0,384,640],dest:q}];
}
export function createChurchArt(map,assets,density,options){
 const atlas=assets.variant(CHURCH_ATLAS,density),actors=assets.variant("lopes-pictorico",density),church=map.buildings.find(b=>b.id==="church"),domain=options.churchDomain;
 const active=m=>m.id===map.id&&!!atlas&&!!church;
 const shade=options.shadowStrength??1.1;
 function sprite(ctx,id,x,y,w,h){const r=CHURCH_SPRITES[id],scale=density/64;ctx.drawImage(atlas,...r.map(v=>v*scale),x,y,w,h);}
 function drawChurch(ctx,b,tile){
  const scale=density/64;ctx.save();ctx.imageSmoothingEnabled=false;
  for(const {source,dest:q} of churchSpriteSlices(b))ctx.drawImage(atlas,...source.map(v=>v*scale),q.x*tile,q.y*tile,q.w*tile,q.h*tile);
  ctx.restore();
 }
 function shadow(ctx,x,y,w,h,opacity){ctx.save();ctx.fillStyle="rgba(58,45,31,"+opacity*shade+")";ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 const base=createLandscapeArt(map,assets,density,{...options,sharedGround:true,paintUnderlay(ctx,m,chunk,tile){
  if(!active(m))return;
  // Opaque texture on authored paving cells while the regional source is absent.
  for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++)if(churchPlatePaving(x,y))sprite(ctx,"paving",x*tile,y*tile,tile,tile);
 }});
 return Object.freeze({...base,
  drawGroundChunk(ctx,m,t,chunk,tile){
   if(!active(m))return base.drawGroundChunk(ctx,m,t,chunk,tile);
   const visual=(x,y)=>churchVisualTerrain(t,x,y);
   const cover=base.drawGroundChunk(ctx,m,visual,chunk,tile);
   if(!cover)return cover;
   // Six plaza cells overlap the edge of the venda plate. Paint only this
   // lab presentation layer after the plate; never edit its approved asset.
   for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++){
    if(!churchPaving(x,y))continue;
    if(!churchPlatePaving(x,y))sprite(ctx,"paving",x*tile,y*tile,tile,tile);
    // Stone curb and soft contact shadow along the outer perimeter of the plaza.
    const edge=Math.max(1,tile/24),rim=Math.max(1,tile/32);
    if(!churchPaving(x-1,y)){
     ctx.fillStyle="rgba(48,32,18,.22)";ctx.fillRect(x*tile-edge,y*tile,edge,tile);
     ctx.fillStyle="rgba(122,94,64,.42)";ctx.fillRect(x*tile,y*tile,rim,tile);
     ctx.fillStyle="rgba(255,244,220,.30)";ctx.fillRect(x*tile+rim,y*tile,rim,tile);
    }
    if(!churchPaving(x+1,y)){
     ctx.fillStyle="rgba(48,32,18,.22)";ctx.fillRect((x+1)*tile,y*tile,edge,tile);
     ctx.fillStyle="rgba(122,94,64,.42)";ctx.fillRect((x+1)*tile-rim,y*tile,rim,tile);
    }
    if(!churchPaving(x,y-1)){
     ctx.fillStyle="rgba(48,32,18,.18)";ctx.fillRect(x*tile,y*tile-edge,tile,edge);
     ctx.fillStyle="rgba(122,94,64,.38)";ctx.fillRect(x*tile,y*tile,tile,rim);
     ctx.fillStyle="rgba(255,244,220,.34)";ctx.fillRect(x*tile,y*tile+rim,tile,rim);
    }
   }
   return (x,y)=>churchPaving(x,y)||cover(x,y);
  },
  drawPortal(ctx,m,p,tile){return active(m)&&p.destination?.area==="chapel"?true:base.drawPortal(ctx,m,p,tile);},
  // Inactive festival markings are a blockout aid, not part of the daily plaza.
  hideCommunityMarker(m,label,eventActive){return active(m)&&label==="SÃO JOÃO"&&!eventActive;},
  drawBuilding(ctx,m,b,tile){if(active(m)&&b.id==="church")return true;return base.drawBuilding(ctx,m,b,tile);},
  drawBackdrop(ctx,m,chunk,tile){
   base.drawBackdrop(ctx,m,chunk,tile);if(!active(m))return;
   const b=church,qb=churchVisualBounds(b);
   if(intersection(rect(qb.x-1,b.y+b.h-1,qb.w+2,3),chunk)){
    shadow(ctx,(qb.x+qb.w*.5)*tile,(b.y+b.h+.9)*tile,qb.w*.48*tile,.32*tile,.22);
    // Walkable stairs, baked in ground pass. The building remains a separate depth item.
    sprite(ctx,"stairs",qb.x*tile,(b.y+b.h-.12)*tile,qb.w*tile,1.75*tile);
   }
   for(const p of domain.objects)if(intersection(rect(p.x-1,p.y,p.w+2,2),chunk))shadow(ctx,(p.x+p.w/2)*tile,(p.y+.88)*tile,p.w*.45*tile,.14*tile,.17);
  },
  depthObjects(ctx,m,view,tile){
   const out=base.depthObjects(ctx,m,view,tile);if(!active(m))return out;
   const visible=rect(-view.offsetX/view.scale/tile,-view.offsetY/view.scale/tile,view.width/view.scale/tile,view.height/view.scale/tile);
   const b=churchVisualBounds(church);
   if(intersection(b,visible))out.push({id:"church",y:(church.y+church.h)*tile,priority:0,draw:()=>drawChurch(ctx,b,tile)});
   for(const p of domain.objects){
    const q=churchObjectBounds(p);if(!intersection(q,visible))continue;
    out.push({id:p.id,y:(p.y+.92)*tile,priority:0,draw:()=>{
     if(p.sprite==="cross"){sprite(ctx,"pedestal",p.x*tile,(p.y+.08)*tile,tile,.92*tile);sprite(ctx,"cross",q.x*tile,q.y*tile,2*tile,3.05*tile);}
     else sprite(ctx,p.sprite,q.x*tile,q.y*tile,q.w*tile,q.h*tile);
    }});
   }return out;
  },
  drawActor(ctx,m,id,x,y,tile){
   if(base.drawActor(ctx,m,id,x,y,tile))return true;
   if(!active(m)||!actors||id!=="player")return false;
   shadow(ctx,x+tile*.5,y+tile-2,tile*.27,tile*.11,.27);
   ctx.drawImage(actors,...pictorialRegions.player.map(v=>v*density),x+5,y-6,14,tile+6);return true;
  }
 });
}
