import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {createMasterArt,masterClearing,masterMasks,masterDetails,MASTER_SCALE} from "../js/art-pictorial-master.js";
import {graphicAssets} from "../js/graphic-assets.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url))),chunk={x:32,y:32,w:16,h:16};
function ctx(log=[]){return new Proxy({drawImage(...a){log.push(a);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("cena-mestra e atlas íntegros; referência não registrada como asset de runtime",()=>{
 for(const [path,w,h,sha] of [["tilesets/lopes-materials-master.webp",1536,512,"98e5411e6183a4fe23311a1b128772a55999b4d8dd4740a6b936b97706f63356"],["concepts/venda-scene-master.webp",1024,704,"f52de9d6604f1e416810f08b237868edc9387fb56780bbc4c149dd5849a09087"]]){
  const b=readFileSync(new URL("../assets/"+path,import.meta.url));assert.equal(createHash("sha256").update(b).digest("hex"),sha);assert.equal(b.toString("ascii",8,16),"WEBPVP8 ");assert.deepEqual([b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383],[w,h]);
 }
 assert.equal(graphicAssets["lopes-materials-master"].width,1536);assert.ok(!Object.values(graphicAssets).some(v=>v.url.includes("venda-scene-master")));assert.equal(MASTER_SCALE.tile,64);
});
test("clareira preserva pesos válidos, estrada fora do acesso e footprint",()=>{
 assert.deepEqual(masterClearing(store.x-20,store.y+20,store,entry,.8,.1),{path:.8,yard:.1});
 assert.deepEqual(masterClearing(store.x+2,store.y+1,store,entry,0,0),{path:0,yard:1});
 for(let y=store.y-5;y<=store.y+9;y+=.13)for(let x=store.x-5;x<=store.x+11;x+=.17){
  const m=masterClearing(x,y,store,entry,.4,.2);assert.ok(m.path>=0&&m.yard>=0&&m.path+m.yard<=1+1e-9);
 }
});
test("máscaras locais preservam halos e não mutam cache binário",()=>{
 const cache=createBinaryVergeCache(bytes),a={x:16,y:32,w:16,h:16},b=chunk,c={x:32,y:16,w:16,h:16};
 const raw=cache.get(terrain,b,store,entry),copy=raw.yard.slice(),v=masterMasks(raw,b,store,entry),u=masterMasks(cache.get(terrain,a,store,entry),a,store,entry),top=masterMasks(cache.get(terrain,c,store,entry),c,store,entry);
 assert.deepEqual(raw.yard,copy);assert.ok(v.yard!==raw.yard);
 for(const k of ["yard","path"]){
  for(let j=0;j<130;j++)for(let i=0;i<2;i++){const q=(j*130+128+i)*4+3,r=(j*130+i)*4+3;assert.equal(u[k][q],v[k][r]);}
  for(let i=0;i<130;i++)for(let j=0;j<2;j++){const q=((128+j)*130+i)*4+3,r=(j*130+i)*4+3;assert.equal(top[k][q],v[k][r]);}
 }
});
test("grupos determinísticos na escala humana, sem obstruir entrada",()=>{
 const cache=createBinaryVergeCache(bytes),m=masterMasks(cache.get(terrain,chunk,store,entry),chunk,store,entry),list=masterDetails(m,terrain,chunk,store,entry);assert.ok(list.length>0);assert.deepEqual(list,masterDetails(m,terrain,chunk,store,entry));
 for(const d of list){const x=Math.floor(d.x),y=Math.floor(d.y);assert.ok(["grass","pasture","path","plaza"].includes(terrain(x,y)));assert.ok(Math.abs(x-entry.x)+Math.abs(y-entry.y)>=2);assert.ok(d.size<=.72);}
});
test("reconstrução modular usa atlas novo em 24/48/64, nunca a imagem completa; preserva terreno e entidades",()=>{
 const before=JSON.stringify(map),cache=createBinaryVergeCache(bytes),material={},objects={},isolated={},actors={};
 for(const density of [24,48,64]){
  const log=[],ids=[],art=createMasterArt(map,{variant:id=>{ids.push(id);return {"lopes-materials-master":material,"lopes-verges":objects,"lopes-verges-h":objects,"lopes-isolated-v3":isolated,"lopes-pictorico":actors}[id]??null;}},density,{cache,makeCanvas:()=>({getContext:()=>ctx()})});
  assert.ok(art.retainStaticOnStateCopy);assert.equal(typeof art.drawGroundChunk(ctx(log),map,terrain,chunk,24),"function");assert.ok(log.some(a=>a[0]===material));assert.ok(log.some(a=>a[0]===objects));
  const entries=art.depthObjects(ctx(log),map,{offsetX:-(store.x-5)*24,offsetY:-(store.y-5)*24,width:384,height:264,scale:1},24);assert.equal(entries.length,3);assert.ok(art.drawActor(ctx(log),map,"player",entry.x*24,(entry.y+1)*24,24));assert.ok(log.some(a=>a[0]===actors));assert.ok(!ids.some(id=>id.includes("scene-master")));
 }
 assert.equal(JSON.stringify(map),before);
});
