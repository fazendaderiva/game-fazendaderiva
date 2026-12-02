import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {vergeWeights,bakeVergeRecord,prepareVerge,createVergeCache,packBytes,unpackBytes,expandVerge} from "../js/landscape-verges.js";
import {bakedLandscape} from "../js/landscape-baked.js";
import {createPictorialArtV5} from "../js/art-pictorial-v5.js";
import {graphicAssets} from "../js/graphic-assets.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const a={x:32,y:32,w:16,h:16},b={x:48,y:32,w:16,h:16};
test("atlas isolado de oito sprites tem dimensões e alfa corretos",()=>{
 const f=readFileSync(new URL("../assets/tilesets/lopes-verges-64.webp",import.meta.url)),m=graphicAssets["lopes-verges"];
 assert.equal(createHash("sha256").update(f).digest("hex"),"f9a200acf9e76f6247d1bce191b0aadacf2b29db40e51228defb513b456b6bac");
 assert.equal(f.toString("ascii",8,16),"WEBPVP8L");const bits=f.readUInt32LE(21);assert.deepEqual([(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1],[m.width,m.height]);assert.ok(bits&(1<<28));
});
test("contorno estreito, materiais puros e pesos conservados",()=>{
 for(const grass of [0,.1,.25,.4,.5,.6,.75,.9,1]){
  const p=vergeWeights({grass,path:(1-grass)*.6,yard:(1-grass)*.4,shade:0},1.23,5.67);
  assert.ok(Math.abs(p.grass+p.path+p.yard-1)<1e-9);
  if(grass<=.25)assert.equal(p.grass,0);if(grass>=.75)assert.equal(p.grass,1);
 }
});
test("codificador roundtrip, limites de corrida e rejeição de dados truncados",()=>{
 const raw=Uint8Array.from({length:1000},(_,i)=>i<400?23:i%251);
 assert.deepEqual(unpackBytes(packBytes(raw),raw.length),raw);assert.throws(()=>unpackBytes(Uint8Array.of(255),128));
});
test("dados preparados reproduzem exatamente o mapa real e o campo F",()=>{
 assert.equal(Object.keys(bakedLandscape).length,9);
 for(const [key,record] of Object.entries(bakedLandscape)){
  const [x,y]=key.split(",").map(Number);assert.deepEqual(record,bakeVergeRecord(terrain,{x,y,w:16,h:16},store,entry));
 }
});
test("halos F coincidem e detalhes são estáveis, não bloqueiam o acesso",()=>{
 const u=prepareVerge(terrain,a,store,entry),v=prepareVerge(terrain,b,store,entry),w=130;
 for(let y=0;y<w;y++)for(let x=0;x<2;x++)assert.deepEqual(u.slice((y*w+w-2+x)*3,(y*w+w-1+x)*3),v.slice((y*w+x)*3,(y*w+x+1)*3));
 const m=expandVerge(u,terrain,a,entry);assert.ok(m.verges.length>0);
 assert.deepEqual(m.verges,expandVerge(u,terrain,a,entry).verges);
 for(const d of m.verges){assert.ok(d.id>=0&&d.id<8);assert.ok(Math.abs(Math.floor(d.x)-entry.x)+Math.abs(Math.floor(d.y)-entry.y)>=2);assert.ok(d.size<.5);}
});
test("cache de máscaras é independente de raster, limitado, invalidado por terreno e tolerante a dado ruim",()=>{
 const cache=createVergeCache(bakedLandscape,{limit:1}),m=cache.get(terrain,a,store,entry);
 assert.equal(cache.stats().baked,1);assert.equal(cache.get(terrain,a,store,entry),m);assert.equal(cache.stats().hits,1);
 cache.get(terrain,b,store,entry);assert.equal(cache.stats().size,1);assert.equal(cache.stats().baked,2);
 const changed=(x,y)=>x===a.x&&y===a.y?"water":terrain(x,y);const n=cache.get(changed,a,store,entry);assert.equal(n.covers(a.x,a.y),false);assert.equal(cache.stats().computed,1);
 const bad=createVergeCache({"32,32":{...bakedLandscape["32,32"],data:"!"}});bad.get(terrain,a,store,entry);assert.equal(bad.stats().computed,1);
 cache.clear();assert.equal(cache.stats().bytes,0);
});
function context(log=[]){return new Proxy({drawImage(...args){log.push(args);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("modo F compõe com assets reais nas três densidades, reutiliza máscaras e mantém fallback",()=>{
 const cache=createVergeCache(bakedLandscape),before=JSON.stringify(map),material={},verge={},makeCanvas=()=>({width:0,height:0,getContext:()=>context()});
 for(const density of [24,48,64]){
  const log=[],art=createPictorialArtV5(map,{variant:id=>id==="lopes-materials-v2"?material:id==="lopes-verges"?verge:null},density,{cache,makeCanvas});
  const covered=art.drawGroundChunk(context(log),map,terrain,a,24);assert.ok(covered(store.x,store.y));assert.ok(log.some(c=>c[0]===verge));
  for(const c of log.filter(c=>c[0]===verge)){assert.equal(c[3],density);assert.equal(c[4],density);assert.ok(c[5]>=a.x*24&&c[6]>=a.y*24&&c[5]+c[7]<=(a.x+a.w)*24+1e-9&&c[6]+c[8]<=(a.y+a.h)*24+1e-9);}
 }
 assert.equal(cache.stats().baked,1);assert.equal(cache.stats().hits,2);assert.equal(JSON.stringify(map),before);
 const fallback=createPictorialArtV5(map,{variant:()=>null},64,{cache,makeCanvas});assert.equal(fallback.drawGroundChunk(context(),map,terrain,a,24),null);
});
