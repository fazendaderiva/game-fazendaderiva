import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {LANDSCAPE_PLATE,plateSlice,plateOpaque,createLandscapeFenceDomain,landscapePlants,createLandscapeArt} from "../js/art-pictorial-landscape.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {createVendaArt} from "../js/art-venda.js";
import {findPath} from "../js/navigation.js";
import {planBenchmarkRoute} from "../js/lab-benchmark-route.js";
import {ruralAsset,canPlaceRural} from "../js/rural-art-library.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),entry=map.portals.find(p=>p.destination.area==="store"),state=farm.fresh();
Object.assign(state,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});
const terrain=(x,y)=>farm.world.terrain(map.id,x,y),fences=createLandscapeFenceDomain(map,terrain,(x,y)=>farm.blocked(state,x,y));
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url)));
function ctx(log=[]){return new Proxy({drawImage(...a){log.push(a);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("pintura e cerca têm hashes estáveis e escala registrada; não são a cena-mestra completa",()=>{
 for(const [id,sha,w,h] of [["venda-ground-d","080bb968cb998807638c4d25e8d541e9bd07fdfb86bd79a7dda915ffb1ecd6c6",1152,1024],["venda-fence-d","e37164bfa5121df18ff9380efbc85e0f63031fa1c0d8d6368c4cc884993f3571",128,64]]){
  const m=graphicAssets[id],b=readFileSync(new URL(m.url));
  assert.equal(createHash("sha256").update(b).digest("hex"),sha);assert.equal(b.toString("ascii",8,12),"WEBP");
  assert.equal(m.width,w);assert.equal(m.height,h);assert.equal(m.tilesWide*64,w);assert.equal(m.tilesHigh*64,h);
 }
 assert.equal(LANDSCAPE_PLATE.crossX,46.5);assert.equal(LANDSCAPE_PLATE.crossY,40.5);
 assert.ok(styleAssets("pictorial-landscape").includes("venda-ground-d"));assert.ok(styleAssets("pictorial-landscape").includes("venda-fence-d"));assert.ok(!styleAssets("pictorial-landscape").includes("lopes-rural-ground"));assert.ok(!styleAssets("pictorial-landscape").includes("lopes-rural-objects"));assert.ok(needsBinary("pictorial-landscape"));
});
test("recortes da mesma pintura são contínuos nas três densidades e não repetem a imagem",()=>{
 for(const d of [24,48,64]){
  const a=plateSlice({x:32,y:32,w:16,h:16},d,24),b=plateSlice({x:48,y:32,w:16,h:16},d,24),top=plateSlice({x:32,y:16,w:16,h:16},d,24);
  assert.equal(a[0]+a[2],b[0]);assert.equal(a[4]+a[6],b[4]);assert.equal(top[1]+top[3],a[1]);assert.equal(top[5]+top[7],a[5]);
  assert.equal(b[2],2*d);assert.equal(plateSlice({x:0,y:0,w:16,h:16},d,24),null);
 }
 assert.equal(plateOpaque({x:34,y:33,w:12,h:12}),true);assert.equal(plateOpaque({x:32,y:32,w:16,h:16}),false);
});
test("cercas D têm footprints reais no domínio isolado, sem alterar mapa ou obstruir portais",()=>{
 const before=JSON.stringify(map),save=JSON.stringify(state);
 assert.ok(fences.placements.length>0);
 for(const p of fences.placements){
  assert.equal(p.footprint.length,2);assert.ok(canPlaceRural(ruralAsset(p.assetId),{...p,x:p.x+.5,y:p.y+.5},{terrain,solidAt:fences.solidAt}));
  for(const q of p.footprint){assert.ok(fences.blocked(q.x,q.y));assert.ok(!farm.blocked(state,q.x,q.y));assert.ok(!map.portals.some(r=>r.x===q.x&&r.y===q.y));}
 }
 assert.equal(fences.blocked(entry.x,entry.y),false);
 assert.equal(createLandscapeFenceDomain(map,()=> "path").placements.length,0);
 assert.equal(createLandscapeFenceDomain(map,terrain,()=>true).placements.length,0);
 assert.equal(JSON.stringify(map),before);assert.equal(JSON.stringify(state),save);
});
test("A* e percurso de benchmark evitam os bloqueios experimentais",()=>{
 const blocked=(x,y)=>farm.blocked(state,x,y)||fences.blocked(x,y)||map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y);
 const zone=createVendaArt(map).zone,walk=planBenchmarkRoute(state,zone,blocked,findPath);
 assert.ok(walk.length>0);assert.ok(walk.every(p=>!blocked(p.x,p.y)));
 for(const p of fences.placements){const q=p.footprint[0];assert.ok(!findPath(state,(x,y)=>x===q.x&&y===q.y,blocked,zone.w*zone.h)?.length);}
});
test("vegetação D usa apenas atlas pictóricos anteriores, sem sobrepor cercas",()=>{
 const a=landscapePlants(terrain,fences);assert.ok(a.length>0);assert.deepEqual(a,landscapePlants(terrain,fences));
 for(const p of a){assert.ok(["lopes-verges","lopes-verges-h"].includes(ruralAsset(p.assetId).atlas));assert.ok(!fences.blocked(Math.floor(p.x),Math.floor(p.y)));}
});
test("renderer D recorta a pintura, mantém profundidade independente e fallback exterior",()=>{
 const images=new Map(Object.keys(graphicAssets).map(id=>[id,{id}])),cache=createBinaryVergeCache(bytes);
 for(const density of [24,48,64]){
  const art=createLandscapeArt(map,{variant:id=>images.get(id)},density,{cache,terrain,fences,makeCanvas:()=>({getContext:()=>ctx()})}),log=[],context=ctx(log),chunk={x:32,y:32,w:16,h:16};
  const cover=art.drawGroundChunk(context,map,terrain,chunk,24);assert.equal(typeof cover,"function");
  assert.ok(log.some(a=>a[0]===images.get("venda-ground-d")&&a.slice(1).every((v,i)=>v===plateSlice(chunk,density,24)[i])));
  assert.ok(!log.some(a=>a[0]===images.get("venda-fence-d")));
  const depth=art.depthObjects(context,map,{offsetX:-32*24,offsetY:-32*24,width:16*24,height:16*24,scale:1},24);
  assert.ok(depth.some(d=>d.id==="store"));assert.ok(depth.some(d=>d.id.startsWith("venda-d-")));depth.forEach(d=>d.draw());
  assert.ok(log.some(a=>a[0]===images.get("venda-fence-d")));assert.ok(!log.some(a=>a[0]===images.get("lopes-rural-ground")));
  const out=[];art.drawGroundChunk(ctx(out),map,terrain,{x:16,y:32,w:16,h:16},24);assert.ok(!out.some(a=>a[0]===images.get("venda-ground-d")));
 }
});
