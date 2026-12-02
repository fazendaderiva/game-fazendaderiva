import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {prepareVerge,maskSignature} from "../js/landscape-verges.js";
import {binaryLandscape} from "../js/landscape-binary-index.js";
import {binaryRecord,sharpenVerge,createBinaryVergeCache,loadBinaryLandscape} from "../js/landscape-binary.js";
import {createTerrainRasterStore,createRasterArt,terrainRasterKey,routeChunks,loadOfflineRaster} from "../js/terrain-raster.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url))),a={x:32,y:32,w:16,h:16},b={x:48,y:32,w:16,h:16};
test("binário corresponde byte a byte às nove máscaras do mapa real",()=>{
 assert.equal(bytes.length,456300);
 for(const id of Object.keys(binaryLandscape)){const [x,y]=id.split(",").map(Number),chunk={x,y,w:16,h:16};assert.deepEqual(binaryRecord(bytes,chunk,maskSignature(terrain,chunk,store,entry)),prepareVerge(terrain,chunk,store,entry));}
 assert.equal(binaryRecord(bytes,a,"invalid"),null);
});
test("carregamento binário valida HTTP e tamanho",async()=>{
 assert.deepEqual(await loadBinaryLandscape(async()=>({ok:true,arrayBuffer:async()=>bytes.buffer})),bytes);
 await assert.rejects(loadBinaryLandscape(async()=>({ok:false})));await assert.rejects(loadBinaryLandscape(async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(3)})));
});
test("contorno estreito conserva canais de sombra e halo",()=>{
 const p=Uint8Array.of(128,0,126,0,0,128,255,0,130),q=sharpenVerge(p);assert.deepEqual([...q.slice(3)],[0,0,128,255,0,130]);assert.equal(q[2],126);assert.equal(p[0],128);
 const u=sharpenVerge(prepareVerge(terrain,a,store,entry)),v=sharpenVerge(prepareVerge(terrain,b,store,entry));
 for(let y=0;y<130;y++)for(let x=0;x<2;x++)assert.deepEqual(u.slice((y*130+128+x)*3,(y*130+129+x)*3),v.slice((y*130+x)*3,(y*130+x+1)*3));
});
test("cache G usa binário, reutiliza e invalida por terreno sem mutar bytes",()=>{
 const cache=createBinaryVergeCache(bytes,{limit:1}),before=bytes.slice(),v=cache.get(terrain,a,store,entry);
 assert.equal(cache.stats().baked,1);assert.equal(cache.get(terrain,a,store,entry),v);assert.equal(cache.stats().hits,1);
 cache.get(terrain,b,store,entry);assert.equal(cache.stats().size,1);
 const changed=(x,y)=>x===a.x&&y===a.y?"water":terrain(x,y);assert.equal(cache.get(changed,a,store,entry).covers(a.x,a.y),false);assert.equal(cache.stats().computed,1);assert.deepEqual(bytes,before);
});
test("rasters têm orçamento LRU, assinatura e fallback sem modificar estado",()=>{
 const before=JSON.stringify(map),rasters=createTerrainRasterStore({budget:1024*1024}),density=32,im={width:512,height:512};
 const key=terrainRasterKey(terrain,a,store,entry,density);assert.ok(rasters.add(a,key,im,"sessão"));assert.equal(rasters.lookup(terrain,a,store,entry,density).image,im);
 let fallback=0,draw=0;const base={drawGroundChunk(){fallback++;return ()=>false;}},art=createRasterArt(base,map,density,rasters);
 const covered=art.drawGroundChunk({drawImage(){draw++;}},map,terrain,a,24);assert.equal(draw,1);assert.equal(typeof covered,"function");
 art.drawGroundChunk({},map,terrain,b,24);assert.equal(fallback,1);
 rasters.add(b,terrainRasterKey(terrain,b,store,entry,density),im,"offline");assert.equal(rasters.stats().size,1);assert.equal(rasters.stats().offline,1);assert.equal(rasters.lookup(terrain,a,store,entry,density),null);assert.equal(JSON.stringify(map),before);
});
test("preparação raster usa só o hook de solo, não desenha entidades",()=>{
 let ground=0;const ctx={scale(){},translate(){}},rasters=createTerrainRasterStore({makeCanvas:()=>({getContext:()=>ctx})});
 const art={drawGroundChunk(){ground++;return ()=>true;},drawBackdrop(){throw Error("não deve chamar");}};
 assert.ok(rasters.prepare(art,map,terrain,a,64));assert.equal(ground,1);assert.equal(rasters.stats().bytes,4*1024*1024);
 const chunks=routeChunks(map,[{x:entry.x,y:entry.y+1},{x:entry.x,y:entry.y+1}]);assert.ok(chunks.length>0);assert.equal(new Set(chunks.map(c=>c.x+","+c.y)).size,chunks.length);
});
test("manifesto raster inválido não carrega imagens",async()=>{
 const rasters=createTerrainRasterStore();assert.equal(await loadOfflineRaster({"32,32":{key:"invalid",file:"32-32-64.webp"}},rasters,map,terrain,a,64,{makeImage(){throw Error("não chamar");}}),false);
});
