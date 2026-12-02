import {createPictorialArtV4} from "./art-pictorial-v4.js?v=0.8.3";
import {createVergeCache} from "./landscape-verges.js?v=0.8.3";
import {bakedLandscape} from "./landscape-baked.js?v=0.8.3";
// Independent sprites: 0 short grass, 1 tall grass, 2 flowers, 3 shoots,
// 4 dry grass, 5 leaves, 6 stones, 7 rooted grass. No gameplay objects.
export function createPictorialArtV5(map,assets,density,{cache=createVergeCache(bakedLandscape),makeCanvas=()=>document.createElement("canvas")}={}){
 const atlas=assets.variant("lopes-verges",density);
 const base=createPictorialArtV4(map,assets,density,{makeCanvas,prepareMasks:cache.get,paintVerges(ctx,masks,chunk,tile){
  if(!atlas)return;
  // The sprites stay inside their owner tile, so independent chunk surfaces never clip a tuft.
  for(const d of masks.verges??[]){
   const size=d.size*tile,tx=Math.floor(d.x)*tile,ty=Math.floor(d.y)*tile;
   const x=Math.max(tx,Math.min(tx+tile-size,d.x*tile-size*.5));
   const y=Math.max(ty,Math.min(ty+tile-size,d.y*tile-size*.72));
   ctx.drawImage(atlas,(d.id%4)*density,Math.floor(d.id/4)*density,density,density,x,y,size,size);
  }
 }});
 return Object.freeze({...base,maskStats:cache.stats});
}
