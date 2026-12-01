import {createAssetVendaArt} from "./art-venda-assets.js?v=0.8.3";
// Atlas 8 × 3: gramado, pastagem, terreiro; oito variações por família.
// Não inferir terreno de pixels: o tipo é sempre o descritor do domínio.
const rows=Object.freeze({grass:0,pasture:1,plaza:2,building:2});
export function groundCell(type,x,y){
 if(!Object.hasOwn(rows,type))return null;
 let n=Math.imul(x+151,374761393)^Math.imul(y+101,668265263);n=Math.imul(n^(n>>>13),1274126177);
 return {col:(n^(n>>>16))&7,row:rows[type]};
}
export function createGroundArt(map,assets,density){
 const base=createAssetVendaArt(map,assets,density),atlas=assets.variant("lopes-solo",density);
 const z=base.zone,contains=(x,y)=>x>=z.x&&y>=z.y&&x<z.x+z.w&&y<z.y+z.h;
 return Object.freeze({...base,drawGround(ctx,m,terrain,x,y,tile){
  if(atlas&&m.id===map.id&&tile===24&&contains(x,y)){
   const c=groundCell(terrain(x,y),x,y);
   if(c){ctx.drawImage(atlas,c.col*density,c.row*density,density,density,x*tile,y*tile,tile,tile);return true;}
  }
  return base.drawGround(ctx,m,terrain,x,y,tile);
 }});
}
