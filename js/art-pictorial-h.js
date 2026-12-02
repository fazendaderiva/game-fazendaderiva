import {createPictorialArtV4} from "./art-pictorial-v4.js?v=0.8.3";
import {edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
const grass=t=>t==="grass"||t==="pasture",soil=t=>t==="path"||t==="plaza";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function hDetails(masks,terrain,chunk,entry){
 const list=[],s=MATERIAL_SAMPLES,w=masks.w;
 function g(x,y){
  const i=clamp(Math.round((x-chunk.x)*s+.5),0,w-1),j=clamp(Math.round((y-chunk.y)*s+.5),0,masks.h-1),k=(j*w+i)*4+3;
  return (1-masks.yard[k]/255)*(1-masks.path[k]/255);
 }
 for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++){
  const t=terrain(x,y);if((!grass(t)&&!soil(t))||Math.abs(x-entry.x)+Math.abs(y-entry.y)<2)continue;
  const n=edgeHash(x,y,112),u=.30+(n%41)/100,v=.34+((n>>>8)%36)/100;
  const px=x+u,py=y+v,weight=g(px,py);
  const near=[[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>grass(t)?soil(terrain(x+dx,y+dy)):grass(terrain(x+dx,y+dy)));
  if(near){
   let best=null,dist=Infinity;
   for(let j=1;j<=7;j++)for(let i=1;i<=7;i++){
    const X=x+i/8,Y=y+j/8,G=g(X,Y);
    if(G<.55||G>.97)continue;
    const d=(X-px)**2+(Y-py)**2;if(d<dist){dist=d;best={x:X,y:Y};}
   }
   if(best&&n%5!==0){list.push({id:0,...best,size:.66+(n%24)/100});continue;}
  }
  if(grass(t)&&weight>.92&&n%13===0)list.push({id:1,x:px,y:py,size:.64+(n%22)/100});
  else if(soil(t)&&weight<.08&&n%41===0)list.push({id:2,x:px,y:py,size:.36+(n%17)/100});
 }
 return list;
}
export function createPictorialArtH(map,assets,density,{cache,makeCanvas=()=>document.createElement("canvas")}={}){
 const materials=assets.variant("lopes-materials-h",density),atlas=assets.variant("lopes-verges-h",density),entry=map.portals.find(p=>p.destination.area==="store");
 const base=createPictorialArtV4(map,assets,density,{makeCanvas,prepareMasks:cache.get,materialId:materials?"lopes-materials-h":"lopes-materials-v2",paintDetails:!atlas,paintVerges(ctx,masks,chunk,tile,terrain){
  if(!atlas)return;
  for(const d of hDetails(masks,terrain,chunk,entry)){
   const size=d.size*tile,tx=Math.floor(d.x)*tile,ty=Math.floor(d.y)*tile;
   const x=clamp(d.x*tile-size/2,tx,tx+tile-size),y=clamp(d.y*tile-size*.78,ty,ty+tile-size);
   ctx.save();ctx.fillStyle="rgba(45,40,24,.13)";ctx.beginPath();ctx.ellipse(x+size*.5,y+size*.82,size*.32,size*.09,0,0,Math.PI*2);ctx.fill();ctx.restore();
   ctx.drawImage(atlas,d.id*2*density,0,2*density,2*density,x,y,size,size);
  }
 }});
 return Object.freeze({...base,retainStaticOnStateCopy:true});
}
