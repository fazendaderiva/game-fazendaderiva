// Lab 02.2A: playable interpretation of the approved master composition.
// The full reference image is never consumed by the renderer.
import {createPictorialArtV4} from "./art-pictorial-v4.js?v=0.8.3";
import {MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
import {edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {ART_SCALE} from "./art-contract.js?v=0.8.3";
import {calibrateMasks} from "./art-calibration.js?v=0.8.3";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const grass=t=>t==="grass"||t==="pasture";
export const MASTER_SCALE=ART_SCALE;
// A local art-only clearing. Coordinates relative to the actual shop footprint;
// it does not define new walkable tiles, portals or obstacles.
export function masterClearing(x,y,store,entry,p,yard){
 const cx=store.x+store.w*.5,cy=store.y+2.65;
 const dx=x-cx,dy=y-cy,dist=Math.hypot(dx/4.7,dy/3.55);
 const fade=1-smooth((dist-1.03)/.28);
 const rim=dist+.045*Math.sin(x*5.1+y*1.7)+.035*Math.sin(y*8.3-x*2.2);
 const target=1-smooth((rim-.89)/.15);
 // Main road is preserved, except the existing short entrance trail is compacted visually.
 const access=(1-smooth(Math.abs(x-entry.x-.5)/1.12))*smooth((y-(entry.y-.85))/.65)*(1-smooth((y-entry.y-.20)/.85));
 const street=p*(1-.68*access);
 const rest=1-street;
 let nextYard=yard+(rest*target-yard)*fade;
 if(x>=store.x&&x<store.x+store.w&&y>=store.y&&y<store.y+store.h)nextYard=rest;
 nextYard=clamp(nextYard,0,rest);
 return {path:street,yard:nextYard};
}
export function masterMasks(source,chunk,store,entry,skipSample=null){
 // Share untouched arrays away from the scene. Do not mutate the G mask cache.
 if(chunk.x>store.x+store.w+5||chunk.x+chunk.w<store.x-5||chunk.y>store.y+store.h+5||chunk.y+chunk.h<store.y-5)return source;
 const path=source.path.slice(),yard=source.yard.slice(),s=MATERIAL_SAMPLES;
 for(let j=0;j<source.h;j++)for(let i=0;i<source.w;i++){
  const x=chunk.x+(i-.5)/s,y=chunk.y+(j-.5)/s,k=(j*source.w+i)*4+3;
  if(skipSample?.(chunk,x,y))continue;
  const p=source.path[k]/255,a=source.yard[k]/255*(1-p),m=masterClearing(x,y,store,entry,p,a);
  path[k]=Math.round(m.path*255);yard[k]=Math.round(clamp(m.yard/Math.max(.000001,1-m.path))*255);
 }
 return {...source,path,yard};
}
// Curated groups are deliberately asymmetrical and subordinate to the shop.
// Each tuple = relative anchor, spread, number of low and medium plant sprites.
export const MASTER_BEDS=Object.freeze([
 [-1.7,1.25,.85,3],[-1.55,4.05,.9,3],[7.0,1.35,.65,3],[7.0,4.0,.75,2],
 [1.1,-1.65,1.1,3],[4.9,-1.25,.7,2],[-1.9,8.3,1.2,4],[5.5,8.5,1.05,4]
].map(Object.freeze));
export function masterDetails(masks,terrain,chunk,store,entry){
 const result=[],s=MATERIAL_SAMPLES;
 const g=(x,y)=>{const i=clamp(Math.round((x-chunk.x)*s+.5),0,masks.w-1),j=clamp(Math.round((y-chunk.y)*s+.5),0,masks.h-1),k=(j*masks.w+i)*4+3;return (1-masks.yard[k]/255)*(1-masks.path[k]/255);};
 const owns=(x,y)=>x>=chunk.x&&y>=chunk.y&&x<chunk.x+chunk.w&&y<chunk.y+chunk.h;
 const away=(x,y)=>Math.abs(Math.floor(x)-entry.x)+Math.abs(Math.floor(y)-entry.y)>=2;
 for(let b=0;b<MASTER_BEDS.length;b++){
  const [dx,dy,r,count]=MASTER_BEDS[b];
  for(let i=0;i<count;i++){
   const n=edgeHash(b,i,222),angle=(n%360)*Math.PI/180,rr=r*(.32+((n>>>9)%56)/100);
   const x=store.x+dx+Math.cos(angle)*rr,y=store.y+dy+Math.sin(angle)*rr;
   if(!owns(x,y)||!away(x,y)||!grass(terrain(Math.floor(x),Math.floor(y)))||g(x,y)<.7)continue;
   result.push({id:"bed:"+b+":"+i,x,y,atlas:i===0?"large":"small",region:i===0?1:i%2?2:0,size:i===0?.72:.34+(n%13)/100});
  }
 }
 // Small edge clusters, not a row of large, identical sprites.
 for(const d of masks.verges??[]){
  if(!away(d.x,d.y)||!owns(d.x,d.y))continue;
  const n=edgeHash(Math.floor(d.x*4),Math.floor(d.y*4),224),t=terrain(Math.floor(d.x),Math.floor(d.y)),weight=g(d.x,d.y);
  if(grass(t)&&weight>.42&&weight<.98&&n%4===0)result.push({id:"edge:"+d.x+":"+d.y,x:d.x,y:d.y,atlas:"small",region:n%2?0:7,size:.25+(n%15)/100});
  else if((t==="path"||t==="plaza")&&weight<.1&&d.id===5&&n%3===0)result.push({id:"leaf:"+d.x+":"+d.y,x:d.x,y:d.y,atlas:"small",region:5,size:.16});
 }
 return result;
}
export function createMasterArt(map,assets,density,{cache,calibration=null,decorateGround=null,skipMaskSample=null,actorShadow=1,makeCanvas=()=>document.createElement("canvas")}={}){
 const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store");
 const small=assets.variant("lopes-verges",density),large=assets.variant("lopes-verges-h",density);
 const material=assets.variant("lopes-materials-master",density);
 const base=createPictorialArtV4(map,assets,density,{
  makeCanvas,actorShadow,shadowStrength:calibration?.shadowStrength??1,materialId:material?"lopes-materials-master":"lopes-materials-v2",paintDetails:!small,
  prepareMasks(terrain,chunk,b,e){const masks=masterMasks(cache.get(terrain,chunk,b,e),chunk,b,e,skipMaskSample);return calibration?calibrateMasks(masks,chunk,b,e,calibration,skipMaskSample):masks;},
  paintVerges(ctx,masks,chunk,tile,terrain){
   if(decorateGround){decorateGround(ctx,masks,chunk,tile,terrain);return;}
   for(const d of masterDetails(masks,terrain,chunk,store,entry)){
    const img=d.atlas==="large"?large:small;if(!img)continue;
    const z=d.size*tile,tx=Math.floor(d.x)*tile,ty=Math.floor(d.y)*tile;
    const x=clamp(d.x*tile-z*.5,tx,tx+tile-z),y=clamp(d.y*tile-z*.85,ty,ty+tile-z);
    const step=d.atlas==="large"?2:1,sx=d.atlas==="large"?d.region*2:d.region%4,sy=d.atlas==="large"?0:Math.floor(d.region/4);
    ctx.drawImage(img,sx*density,sy*density,step*density,step*density,x,y,z,z);
   }
  }
 });
 return Object.freeze({...base,retainStaticOnStateCopy:true});
}
