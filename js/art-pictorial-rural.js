import {createMasterArt} from "./art-pictorial-master.js?v=0.8.3";
import {ruralAsset,canPlaceRural,createRuralPainter} from "./rural-art-library.js?v=0.8.3";
import {isolatedLayout} from "./art-pictorial-v3.js?v=0.8.3";
import {edgeHash} from "./art-pictorial-v2.js?v=0.8.3";
import {MATERIAL_SAMPLES} from "./landscape-field.js?v=0.8.3";
const plants=["grama-baixa","capim-leque","capim-arqueado","capim-palha","flores-campo","touceira-flor","capim-raiz","mato-de-beira","capim-seco-miudo","flores-roxas","touceira-raiz","capim-misto","folhagem-baixa","flores-amarelas","brotos","grama-alta"];
const details=["petalas-rosa","petalas-amarelas","folhas-caidas","raiz-fina","seixos-claros","gravetos","folhas-cobre","folhas-secas-miudas","pedrinhas","solo-raizes","cascalho","seixos-escuros"];
// Author-curated, asymmetric group centres relative to the store. Offsets are game coordinates,
// not real property coordinates. No fences/solid props before domain approval.
const groups=[[-2.8,1.5,1.0,5],[-2.4,4.0,1.1,5],[7.5,1.0,.8,4],[7.4,3.6,.9,4],[-2.9,8.5,1.4,6],[2.0,8.8,1.1,5],[7.7,8.3,1.25,5],[.3,-2.3,1.0,4],[5.1,-2.6,1.25,4]];
export function ruralPlacements(map,terrain){
 const store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),result=[];
 function add(id,x,y,key){
  const asset=ruralAsset(id),p={id:key,assetId:id,x,y};
  if(Math.abs(Math.floor(x)-entry.x)+Math.abs(Math.floor(y)-entry.y)<2||!canPlaceRural(asset,p,{terrain}))return;
  result.push(Object.freeze(p));
 }
 for(let k=0;k<groups.length;k++){const [dx,dy,r,count]=groups[k];for(let j=0;j<count;j++){
  const n=edgeHash(k,j,615),angle=(n%360)*Math.PI/180,rad=r*(.2+((n>>>9)%69)/100);
  add(plants[(k*3+j*5)%plants.length],store.x+dx+Math.cos(angle)*rad,store.y+dy+Math.sin(angle)*rad,"plant:"+k+":"+j);
 }}
 for(const t of isolatedLayout(store))for(let i=0;i<9;i++){
  const n=edgeHash(i,t.id==="pink"?1:2,616),a=(n%360)*Math.PI/180,r=.35+((n>>>12)%100)/100;
  add(i%4===0?"raiz-fina":t.id==="pink"?"petalas-rosa":"petalas-amarelas",t.footX+Math.cos(a)*r,t.footY+Math.sin(a)*r,"tree:"+t.id+":"+i);
 }
 // A few irregular surface marks near the threshold and road; avoid repeating every tile.
 for(let i=0;i<12;i++){
  const n=edgeHash(i,4,617),x=store.x-2+i*.9,y=entry.y+1.5+((n%91)/100);
  add(i%3===0?"trilha-pedestre":i%3===1?"desgaste-claro":"desgaste-escuro",x,y,"wear:"+i);
  if(i%2===0)add(details[(n>>>10)%details.length],x+.24,y+.35,"detail:"+i);
 }
 for(let i=0;i<6;i++){const y=store.y+5.0+i*.6;add("rodado-suave",store.x+9.5,y,"rut:"+i);}
 return Object.freeze(result);
}
function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
export function createRuralArt(map,assets,density,{cache,calibration,terrain,makeCanvas=()=>document.createElement("canvas")}={}){
 const painter=createRuralPainter(assets,density,{atlasIds:["lopes-verges","lopes-verges-h","lopes-rural-ground"]}),placements=ruralPlacements(map,terrain);
 const items=placements.map(p=>({...p,asset:ruralAsset(p.assetId)})),ground=items.filter(p=>p.asset.layer==="ground"),depth=items.filter(p=>p.asset.layer==="depth");
 // Index once by chunk-independent bounds; only a small curated scene is iterated per frame.
 const base=createMasterArt(map,assets,density,{cache,calibration,makeCanvas,decorateGround(ctx,masks,chunk,tile){
  const box={x:chunk.x*tile,y:chunk.y*tile,w:chunk.w*tile,h:chunk.h*tile};
  for(const p of ground){
   if(!intersects(painter.bounds(p.asset,p.x,p.y,tile),box))continue;
   // Ground sprite is clipped naturally by the chunk's Canvas; same world position on both sides.
   const x=Math.floor(p.x),y=Math.floor(p.y);if(!masks.covers(x,y))continue;
   painter.draw(ctx,p.asset,p.x,p.y,tile);
  }
 }});
 return Object.freeze({...base,ruralPlacements:placements,depthObjects(ctx,m,view,tile){
  const entries=base.depthObjects(ctx,m,view,tile);if(m.id!==map.id)return entries;
  const visible={x:-view.offsetX/view.scale,y:-view.offsetY/view.scale,w:view.width/view.scale,h:view.height/view.scale};
  for(const p of depth)if(intersects(painter.bounds(p.asset,p.x,p.y,tile),visible))entries.push({id:"rural:"+p.id,y:p.y*tile,priority:0,draw:()=>painter.draw(ctx,p.asset,p.x,p.y,tile,{shadow:true})});
  return entries;
 }});
}
