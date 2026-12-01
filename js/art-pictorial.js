import {createGroundArt} from "./art-ground.js?v=0.8.3";
// Atlas extraído da arte gerada, recortado e tratado; dimensões em células nativas de 64.
export const pictorialRegions=Object.freeze(Object.fromEntries(Object.entries({
 store:[0,0,6,4],grass:[6,0,2,2],path:[8,0,2,2],yard:[10,0,2,2],
 pink:[0,4,3,4],yellow:[3,4,3,4],bush:[6,4,2,2],flower:[8,4,2,2],
 ze:[6,6,1,2],player:[7,6,1,2],bike:[8,6,2,2]
}).map(([id,r])=>[id,Object.freeze(r)])));
const materials=Object.freeze({grass:"grass",pasture:"grass",path:"path",plaza:"yard",building:"yard"});
const mod2=n=>((n%2)+2)%2;
const hash=(x,y)=>{let n=Math.imul(x+151,374761393)^Math.imul(y+101,668265263);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
export function pictorialCell(type,x,y){if(!Object.hasOwn(materials,type))return null;const r=pictorialRegions[materials[type]];return [r[0]+mod2(x),r[1]+mod2(y)];}
export function createPictorialArt(map,assets,density){
 const base=createGroundArt(map,assets,density),atlas=assets.variant("lopes-pictorico",density),store=map.buildings.find(b=>b.id==="store");
 const active=m=>!!atlas&&m.id===map.id;
 const inside=(x,y)=>x>=base.zone.x&&y>=base.zone.y&&x<base.zone.x+base.zone.w&&y<base.zone.y+base.zone.h;
 const sprite=(ctx,id,x,y,w,h)=>{const [a,b,c,d]=pictorialRegions[id];ctx.drawImage(atlas,a*density,b*density,c*density,d*density,x,y,w,h);};
 function texture(ctx,type,x,y,tile){const c=pictorialCell(type,x,y);if(!c)return false;ctx.drawImage(atlas,c[0]*density,c[1]*density,density,density,x*tile,y*tile,tile,tile);return true;}
 // Margens estéticas, sem modificar tipo lógico, rota ou colisor. Degraus em 8 segmentos.
 function verge(ctx,side,x,y,tile){
  const X=x*tile,Y=y*tile;
  ctx.save();ctx.beginPath();
  const point=(u,v)=>side===0?[X+u,Y+v]:side===1?[X+tile-v,Y+u]:side===2?[X+u,Y+tile-v]:[X+v,Y+u];
  ctx.moveTo(...point(0,0));ctx.lineTo(...point(tile,0));
  for(let i=8;i>=0;i--){const depth=(2+(hash(x*19+i,y*23+side)%4))*tile/24;ctx.lineTo(...point(i*tile/8,depth));if(i)ctx.lineTo(...point((i-1)*tile/8,depth));}
  ctx.closePath();ctx.clip();texture(ctx,"grass",x,y,tile);ctx.restore();
 }
 return Object.freeze({...base,
  drawGround(ctx,m,terrain,x,y,tile){
   if(!active(m)||tile!==24||!inside(x,y))return base.drawGround(ctx,m,terrain,x,y,tile);
   const type=terrain(x,y);if(!texture(ctx,type,x,y,tile))return base.drawGround(ctx,m,terrain,x,y,tile);
   if(type==="path"||type==="plaza"){
    [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],side)=>{if(["grass","pasture"].includes(terrain(x+dx,y+dy)))verge(ctx,side,x,y,tile);});
   }else if(type==="grass"||type==="pasture"){
    // Somente decoração baixa, não nova barreira; evitar portais.
    const n=hash(x,y);if(n%19===0)sprite(ctx,n%2?"bush":"flower",x*tile+2,y*tile+4,tile-4,tile-5);
   }
   return true;
  },
  drawBackdrop(ctx,m,chunk,tile){
   if(!active(m)||tile!==24)return;
   // Pés das árvores no footprint já sólido; copas decorativas atrás da fachada.
   for(const [id,x,y,w,h] of [["pink",store.x-2.2,store.y-.5,3.7,4],["yellow",store.x+4.65,store.y-.7,3.7,4.2]]){
    if(x<chunk.x+chunk.w&&x+w>chunk.x&&y<chunk.y+chunk.h&&y+h>chunk.y)sprite(ctx,id,x*tile,y*tile,w*tile,h*tile);
   }
  },
  drawBuilding(ctx,m,b,tile){
   if(!active(m)||b.id!=="store"||b.w!==6||b.h!==4||tile!==24)return base.drawBuilding(ctx,m,b,tile);
   sprite(ctx,"store",b.x*tile,b.y*tile,b.w*tile,b.h*tile);
   // Moto estacionada dentro do footprint, sem criar objeto de gameplay.
   sprite(ctx,"bike",b.x*tile,(b.y+2)*tile,1.5*tile,2*tile);
   return true;
  },
  drawActor(ctx,m,id,x,y,tile){
   if(!active(m)||tile!==24||!inside(x/tile,y/tile)||!["ze","player"].includes(id))return false;
   // Poses estáticas experimentais. A âncora do pé permanece no tile; não fingir animação.
   ctx.fillStyle="#3a40284d";ctx.fillRect(x+5,y+tile-4,14,3);
   sprite(ctx,id,x+4,y-8,16,tile+8);return true;
  },
  actorLabelOffset(m,id,x,y,tile){return active(m)&&tile===24&&inside(x/tile,y/tile)&&["ze","player"].includes(id)?8:0;}
 });
}
