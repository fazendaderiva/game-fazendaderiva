import {createPictorialArtV3,isolatedLayout,isolatedRegions,treeAnchors} from "./art-pictorial-v3.js?v=0.8.3";
import {landscapeMasks,textureBlocks,landscapeDetails,MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
const T=24;
function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function createPictorialArtV4(map,assets,density,{makeCanvas=()=>document.createElement("canvas"),prepareMasks=landscapeMasks,paintVerges=null,materialId="lopes-materials-v2",paintDetails=true,shadowStrength=1,actorShadow=1}={}){
 const base=createPictorialArtV3(map,assets,density,{actorShadow}),materials=assets.variant(materialId,density),objects=assets.variant("lopes-objects-v2",density),atlas=assets.variant("lopes-isolated-v3",density);
 const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),trees=isolatedLayout(store);
 const active=(m,tile)=>m.id===map.id&&tile===T;
 let layer=null,mask=null,detailList=null;const shadows=new Map();
 function surface(current,w,h){const c=current??makeCanvas();if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;return c;}
 function blocks(ctx,chunk,material,scale,ox,oy){
  for(const [sx,sy,sw,sh,x,y,w,h] of textureBlocks(chunk,material,density))ctx.drawImage(materials,sx,sy,sw,sh,ox+x*scale,oy+y*scale,w*scale,h*scale);
 }
 function putMask(data,w,h){
  mask=surface(mask,w,h);const c=mask.getContext("2d"),im=c.createImageData(w,h);im.data.set(data);c.putImageData(im,0,0);return mask;
 }
 function maskedMaterial(ctx,chunk,masks,key,material,tile){
  const w=chunk.w*density,h=chunk.h*density;
  layer=surface(layer,w,h);const c=layer.getContext("2d");c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.globalAlpha=1;c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
  blocks(c,chunk,material,density,0,0);
  c.globalCompositeOperation="destination-in";c.imageSmoothingEnabled=true;
  const halo=density/MATERIAL_SAMPLES;c.drawImage(putMask(masks[key],masks.w,masks.h),-halo,-halo,w+2*halo,h+2*halo);
  c.globalCompositeOperation="source-over";ctx.drawImage(layer,chunk.x*tile,chunk.y*tile,chunk.w*tile,chunk.h*tile);
 }
 function contact(ctx,x,y,rx,ry,a=.25){
  ctx.save();for(const [k,o] of [[1,.25],[.72,.4],[.42,.65]]){ctx.fillStyle="rgba(49,43,30,"+(a*o)+")";ctx.beginPath();ctx.ellipse(x,y,rx*k,ry*k,0,0,Math.PI*2);ctx.fill();}ctx.restore();
 }
 function treeShadow(id){
  if(shadows.has(id))return shadows.get(id);
  const [x,y,w,h]=isolatedRegions[id],c=surface(null,w*density,h*density),g=c.getContext("2d");
  g.fillStyle="#403b25";g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="destination-in";g.drawImage(atlas,x*density,y*density,c.width,c.height,0,0,c.width,c.height);g.globalCompositeOperation="source-over";shadows.set(id,c);return c;
 }
 return Object.freeze({...base,
  drawGroundChunk(ctx,m,terrain,chunk,tile){
   if(!active(m,tile)||!materials)return null;
   const masks=prepareMasks(terrain,chunk,store,entry);
   blocks(ctx,chunk,0,tile,chunk.x*tile,chunk.y*tile);
   maskedMaterial(ctx,chunk,masks,"yard",2,tile);maskedMaterial(ctx,chunk,masks,"path",1,tile);
   const halo=tile/MATERIAL_SAMPLES;
   ctx.save();ctx.beginPath();ctx.rect(chunk.x*tile,chunk.y*tile,chunk.w*tile,chunk.h*tile);ctx.clip();ctx.imageSmoothingEnabled=true;
   ctx.drawImage(putMask(masks.shade,masks.w,masks.h),chunk.x*tile-halo,chunk.y*tile-halo,chunk.w*tile+2*halo,chunk.h*tile+2*halo);ctx.restore();
   if(paintDetails&&objects&&!detailList)detailList=landscapeDetails(terrain,store,entry);
   if(paintDetails&&objects)for(const d of detailList)if(intersects({x:d.x-.15,y:d.y-.15,w:d.size+.3,h:d.size+.3},chunk)){
    const [a,b,c,e]=d.region,x=d.x*tile,y=d.y*tile,size=d.size*tile;
    contact(ctx,x+size*.5,y+size*.83,size*.33,size*.13,.19);
    ctx.drawImage(objects,a*density,b*density,c*density,e*density,x,y,size,size);
   }
   paintVerges?.(ctx,masks,chunk,tile,terrain);
   return masks.covers;
  },
  drawBackdrop(ctx,m,chunk,tile){
   if(!active(m,tile)||!atlas){base.drawBackdrop?.(ctx,m,chunk,tile);return;}
   for(const t of trees)if(intersects({x:t.footX-2,y:t.footY-1,w:6,h:4},chunk)){
    const [ax,ay]=treeAnchors[t.id];ctx.save();ctx.globalAlpha=.18*shadowStrength;ctx.translate(t.footX*tile,t.footY*tile);ctx.transform(.83,0,-.61,-.31,0,0);ctx.drawImage(treeShadow(t.id),-ax*t.w*tile,-ay*t.h*tile,t.w*tile,t.h*tile);ctx.restore();
    contact(ctx,t.footX*tile,t.footY*tile,.34*tile,.15*tile,.38*shadowStrength);
   }
   if(intersects({x:store.x-1,y:store.y+1,w:store.w+3,h:4},chunk)){
    ctx.save();ctx.fillStyle="rgba(53,41,28,"+(.13*shadowStrength)+")";ctx.beginPath();ctx.moveTo((store.x+.15)*tile,(store.y+store.h-.26)*tile);ctx.lineTo((store.x+store.w-.15)*tile,(store.y+store.h-.26)*tile);ctx.lineTo((store.x+store.w+.61)*tile,(store.y+store.h+.35)*tile);ctx.lineTo((store.x+.91)*tile,(store.y+store.h+.35)*tile);ctx.closePath();ctx.fill();ctx.restore();
    contact(ctx,(store.x+store.w*.5)*tile,(store.y+store.h-.1)*tile,store.w*.49*tile,.19*tile,.36*shadowStrength);
   }
  }
 });
}
