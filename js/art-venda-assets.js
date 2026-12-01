import {createVendaArt} from "./art-venda.js?v=0.8.3";
// O sprite é substituição visual local; a arte 01 serve de fallback.
export function createAssetVendaArt(map,assets,density){
 const base=createVendaArt(map),image=assets.variant("venda-lab",density);
 return Object.freeze({...base,drawBuilding(ctx,m,b,tile){
  if(!image||m.id!==map.id||b.id!=="store"||b.w!==6||b.h!==4||tile!==24)return base.drawBuilding(ctx,m,b,tile);
  ctx.drawImage(image,b.x*tile,b.y*tile,b.w*tile,b.h*tile);return true;
 }});
}
