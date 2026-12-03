import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {RURAL_ASSETS,RURAL_FAMILIES,ruralAsset,ruralFamily,canPlaceRural,createRuralPainter} from "../js/rural-art-library.js";
import {createRuralArt,ruralPlacements} from "../js/art-pictorial-rural.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {calibrationOptions} from "../js/art-contract.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url)));
function ctx(log=[]){return new Proxy({drawImage(...a){log.push(a);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("54 IDs estáveis, cinco famílias e regiões válidas em atlas",()=>{
 assert.equal(RURAL_ASSETS.length,54);assert.equal(new Set(RURAL_ASSETS.map(a=>a.id)).size,54);
 assert.deepEqual(Object.keys(RURAL_FAMILIES).map(f=>ruralFamily(f).length),[16,8,12,10,8]);
 for(const a of RURAL_ASSETS){
  assert.equal(ruralAsset(a.id),a);assert.ok(Object.isFrozen(a));const meta=graphicAssets[a.atlas],[x,y,w,h]=a.region;
  assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=meta.tilesWide&&y+h<=meta.tilesHigh);
  assert.ok(a.anchor.every(n=>n>=0&&n<=1));assert.ok(a.size.every(n=>n>0&&n<=128));if(a.family==="vegetation")assert.ok(a.size[1]<=45);
 }
 assert.equal(ruralAsset("invalid"),null);assert.equal(RURAL_ASSETS.filter(a=>a.collision).length,18);
});
test("43 novos desenhos SVG com células isoladas e dimensões declaradas",()=>{
 for(const [id,count,cell] of [["lopes-rural-ground",25,64],["lopes-rural-objects",18,128]]){
  const meta=graphicAssets[id],source=readFileSync(new URL(meta.url),"utf8");
  assert.ok(source.includes('width="'+meta.width+'" height="'+meta.height+'"'));
  const matches=[...source.matchAll(/<svg id="([^"]+)" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" viewBox="[^"]+" overflow="hidden">/g)];
  assert.equal(matches.length,count);for(const m of matches){const a=ruralAsset(m[1]);assert.equal(a.atlas,id);assert.equal(+m[2],a.region[0]*64);assert.equal(+m[3],a.region[1]*64);assert.equal(+m[4],cell);assert.equal(+m[5],cell);}
  assert.ok(!/<script|<image|<foreignObject/i.test(source));
 }
});
test("objetos sólidos exigem vínculo validado e footprint; detalhes não criam bloqueios",()=>{
 const fence=ruralAsset("cerca-horizontal"),p={x:2.5,y:3.5},grass=()=> "grass";
 assert.equal(canPlaceRural(fence,p,{terrain:grass}),false);
 assert.equal(canPlaceRural(fence,{...p,domainId:"fence-1",footprint:[{x:2,y:3},{x:3,y:3}]},{terrain:grass,solidAt:(id,x)=>id==="fence-1"&&x===2}),false);
 assert.equal(canPlaceRural(fence,{...p,domainId:"fence-1",footprint:[{x:2,y:3}]},{terrain:grass,solidAt:(id,x,y)=>id==="fence-1"&&x===2&&y===3}),true);
 assert.equal(canPlaceRural(ruralAsset("grama-baixa"),p,{terrain:()=> "path"}),false);
 assert.equal(canPlaceRural(ruralAsset("petalas-rosa"),p,{terrain:()=> "water"}),false);
 assert.equal(canPlaceRural(ruralAsset("petalas-rosa"),p,{terrain:()=> "plaza"}),true);
});
test("composição do entorno determinística e sem alteração territorial",()=>{
 const before=JSON.stringify(map),items=ruralPlacements(map,terrain);
 assert.ok(items.length>20);assert.deepEqual(items,ruralPlacements(map,terrain));assert.equal(new Set(items.map(a=>a.id)).size,items.length);
 for(const p of items){const a=ruralAsset(p.assetId);assert.equal(a.collision,null);assert.ok(canPlaceRural(a,p,{terrain}));assert.ok(Math.abs(Math.floor(p.x)-entry.x)+Math.abs(Math.floor(p.y)-entry.y)>=2);}
 assert.ok(items.some(p=>ruralAsset(p.assetId).family==="vegetation"));assert.ok(items.some(p=>ruralAsset(p.assetId).family==="mark"));assert.equal(JSON.stringify(map),before);
});
test("pintor usa a escala nativa e âncoras nas três densidades, com fallback",()=>{
 const image={},asset=ruralAsset("capim-leque");for(const density of [24,48,64]){
  const p=createRuralPainter({variant:id=>id===asset.atlas?image:null},density),log=[];
  const b=p.bounds(asset,10,11,24);assert.ok(Math.abs(b.x+b.w*asset.anchor[0]-240)<1e-9);assert.ok(Math.abs(b.y+b.h*asset.anchor[1]-264)<1e-9);
  assert.ok(p.draw(ctx(log),asset,10,11,24));assert.deepEqual(log[0],[image,0,0,density,density,b.x,b.y,b.w,b.h]);assert.equal(p.draw(ctx(),ruralAsset("cerca-horizontal"),10,11,24),false);
 }
});
test("modo C usa solo estático e vegetação no passe de profundidade; não carrega sólidos",()=>{
 const images=new Map(Object.keys(graphicAssets).map(id=>[id,{id}])),cache=createBinaryVergeCache(bytes);
 for(const density of [24,48,64]){
  const art=createRuralArt(map,{variant:id=>images.get(id)},density,{cache,calibration:calibrationOptions(2.15,1.1),terrain,makeCanvas:()=>({getContext:()=>ctx()})}),log=[],context=ctx(log),chunk={x:32,y:32,w:16,h:16};
  assert.ok(art.drawGroundChunk(context,map,terrain,chunk,24));assert.ok(log.some(a=>a[0]===images.get("lopes-rural-ground")));
  const depth=art.depthObjects(context,map,{offsetX:-32*24,offsetY:-32*24,width:16*24,height:16*24,scale:1},24);
  const rural=depth.filter(d=>d.id.startsWith("rural:"));assert.ok(rural.length>0);rural.forEach(d=>d.draw());assert.ok(log.some(a=>a[0]===images.get("lopes-rural-ground")||a[0]===images.get("lopes-verges")));assert.ok(!log.some(a=>a[0]===images.get("lopes-rural-objects")));
 }
 assert.ok(styleAssets("pictorial-rural").includes("lopes-rural-ground"));assert.ok(!styleAssets("pictorial-rural").includes("lopes-rural-objects"));assert.ok(needsBinary("pictorial-rural"));
});
