import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js";
import {createPictorialArtH,hDetails} from "../js/art-pictorial-h.js";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {routeChunks} from "../js/terrain-raster.js";
import {graphicAssets} from "../js/graphic-assets.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y),chunk={x:32,y:32,w:16,h:16};
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url)));
function ctx(log=[]){return new Proxy({drawImage(...a){log.push(a);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("atlas H íntegros, dimensões e transparência",()=>{
 for(const [id,name,sha] of [["lopes-materials-h","lopes-materials-h.webp","01b05562b20e83a16085f9cf99551da765985c3dfc0c1f2d6ded9b833ef84bed"],["lopes-verges-h","lopes-verges-h.webp","df38e616125819360ecb7371ed2613329e190273de319eb85263864b5b7c643a"]]){
  const b=readFileSync(new URL("../assets/tilesets/"+name,import.meta.url)),m=graphicAssets[id];assert.equal(createHash("sha256").update(b).digest("hex"),sha);assert.equal(b.toString("ascii",0,4),"RIFF");
  if(id.endsWith("verges-h")){assert.equal(b.toString("ascii",8,16),"WEBPVP8L");const v=b.readUInt32LE(21);assert.deepEqual([(v&16383)+1,((v>>>14)&16383)+1],[m.width,m.height]);assert.ok(v&(1<<28));}
  else{assert.equal(b.toString("ascii",8,16),"WEBPVP8 ");assert.deepEqual([b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383],[m.width,m.height]);}
 }
});
test("detalhes H determinísticos, solo apropriado, longe da entrada",()=>{
 const masks=createBinaryVergeCache(bytes).get(terrain,chunk,store,entry),list=hDetails(masks,terrain,chunk,entry);assert.ok(list.length);assert.deepEqual(list,hDetails(masks,terrain,chunk,entry));
 for(const d of list){const x=Math.floor(d.x),y=Math.floor(d.y);assert.ok(["grass","pasture","path","plaza"].includes(terrain(x,y)));assert.ok(Math.abs(x-entry.x)+Math.abs(y-entry.y)>=2);assert.ok(d.size<1);}
});
test("H usa materiais e sprites novos nas três densidades e não muda mapa",()=>{
 const before=JSON.stringify(map),material={},verge={},cache=createBinaryVergeCache(bytes);
 for(const density of [24,48,64]){const log=[],art=createPictorialArtH(map,{variant:id=>id==="lopes-materials-h"?material:id==="lopes-verges-h"?verge:null},density,{cache,makeCanvas:()=>({getContext:()=>ctx()})});
 assert.ok(art.drawGroundChunk(ctx(log),map,terrain,chunk,24));assert.ok(log.some(a=>a[0]===material));assert.ok(log.some(a=>a[0]===verge));}
 assert.equal(JSON.stringify(map),before);
});
test("cache final preparado reutilizado por cópias equivalentes e invalidado explicitamente; modo normal preservado",()=>{
 const old=globalThis.document,canvas={getContext:()=>ctx()};let allocations=0;globalThis.document={createElement:()=>{allocations++;return {getContext:()=>ctx()};}};
 try{const s=farm.fresh();Object.assign(s,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});s.clock=farm.clockFor(s,600);const before=JSON.stringify(s);
 const art={retainStaticOnStateCopy:true},r=createRenderer({canvas,farm,profileChunks:true,art,graphicTile:64}),chunks=routeChunks(map,[s]);r.prepareChunks(structuredClone(s),chunks);const count=allocations;assert.equal(count,chunks.length);
 r.draw(structuredClone(s),null,0);assert.equal(allocations,count);assert.deepEqual(r.chunkTimings(),[]);
 r.invalidate();r.draw(structuredClone(s),null,16);assert.ok(allocations>count);
 const n=allocations;r.setArt(null);r.draw(s,null,32);assert.ok(allocations>n);assert.throws(()=>r.prepareChunks(s,chunks));assert.equal(JSON.stringify(s),before);
 }finally{globalThis.document=old;}
});
