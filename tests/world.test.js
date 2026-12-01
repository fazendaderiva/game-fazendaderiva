import test from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { createFarm } from "../js/farm.js";
import { worldContent } from "../js/world-content.js";
import { createWorld } from "../js/world.js";
import { visibleChunks, createChunkCache, CHUNK_SIZE } from "../js/chunks.js";
import { cameraView } from "../js/camera.js";
import { findPath, planClick } from "../js/navigation.js";
import { mapOverview } from "../js/overview.js";
import { createRenderer } from "../js/renderer.js";
import { exportSave, parseSave } from "../js/persistence.js";
const farm=createFarm();
const clone=x=>JSON.parse(JSON.stringify(x));
const synthetic={id:"synthetic",name:"Mapa de teste",kind:"outdoor",width:256,height:192,base:"grass",spawn:{x:2,y:2},layers:[{type:"path",regions:[{x:0,y:95,w:256,h:1}]}],solids:[{x:127,y:0,w:1,h:95},{x:127,y:96,w:1,h:96}],portals:[]};

test("registro valida conteúdo e dimensões independentes, sem alterar posições",()=>{
 assert.deepEqual(farm.world.ids(),["farm","village","home","store","chapel"]);
 assert.deepEqual(farm.dimensions("farm"),{width:20,height:19});
 assert.deepEqual(farm.dimensions("home"),{width:16,height:15});
 assert.deepEqual(farm.map("home").spawn,{x:10,y:12});
 assert.ok(Object.isFrozen(farm.map("farm").layers[0].regions));
 assert.ok(farm.blocked({...farm.fresh(),area:"home"},16,14));
});
test("malhas antigas: terreno e colisão estática equivalentes tile a tile",()=>{
 const farmBuilding=(x,y)=>(y>=1&&y<=3&&x>=2&&x<=5)||[2,8,14].some(a=>x>=a&&x<a+4&&y>=14&&y<17);
 const villageBlocked=(x,y)=>[[2,1,4,3],[8,1,4,4],[14,1,4,3],[1,14,4,3],[14,14,4,3]].some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)||(x>=9&&x<=10&&y>=9&&y<=10)||(x>=7&&x<=12&&y===13);
 for(let y=0;y<19;y++)for(let x=0;x<20;x++){
   const field=y>=7&&y<=10&&(x>=3&&x<=7||x>=12&&x<=16);
   const path=y===4&&x>=1&&x<=18||[9,10].includes(x)&&y>=4&&y<=13||y===6&&x>=2&&x<=17||[13,17].includes(y)&&x>=1&&x<=18||[6,12].includes(x)&&y>=13&&y<=17;
   const stone=x>=6&&x<=13&&y>=6&&y<=11||[8,5,12,14].includes(y)||[6,13].includes(x)||x===15&&y>=4&&y<=8;
   assert.equal(farm.terrain(x,y),farmBuilding(x,y)?"building":path?"path":field?"field":"grass");
   assert.equal(farm.world.staticBlocked("farm",x,y),farmBuilding(x,y));
   assert.equal(farm.villageTerrain(x,y),!villageBlocked(x,y)&&stone?"stonepath":"grass");
   assert.equal(farm.world.staticBlocked("village",x,y),villageBlocked(x,y));
 }
 for(const id of ["home","store","chapel"])for(let y=0;y<19;y++)for(let x=0;x<20;x++){
   const b=x<=5||x>=14||y<=5||y>=13||farm.map(id).fixtures.some(f=>f.x===x&&f.y===y);
   assert.equal(farm.world.staticBlocked(id,x,y),b);
 }
});
test("validação rejeita mapa duplicado, dimensões, spawn, geometria e portal inválidos",()=>{
 assert.throws(()=>createWorld([...worldContent,worldContent[0]]));
 for(const mutate of [
  a=>a[0].width=0,
  a=>a[0].spawn={x:2,y:1},
  a=>a[0].layers[0].regions[0].w=999,
  a=>a[0].portals[0].destination.x=999,
  a=>a[0].portals[0].id=a[1].portals[0].id,
  a=>a[1].portals.shift(),
  a=>a[0].initialPlots.push({x:0,y:0}),
  a=>a[0].objects.push(a[0].objects[0])
 ]){const a=clone(worldContent);mutate(a);assert.throws(()=>createWorld(a));}
});
test("todos os portais têm retorno e usam o registro do mapa",()=>{
 for(const p of farm.portals){
   const s={...farm.fresh(),area:p.area,x:p.x,y:p.y,face:p.face};
   assert.ok(farm.valid(s));assert.equal(farm.interaction(s).kind,"travel");
   assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,p.destination.area);
   assert.equal(s.x,p.destination.x);assert.equal(s.y,p.destination.y);assert.ok(farm.valid(s));
   const back=farm.portals.find(q=>q.area===s.area&&q.x===s.x&&q.y===s.y&&q.destination.area===p.area);
   s.face=back.face;assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,p.area);
 }
});
test("save v7 mantém plantações, objetos, memórias, animais e posição interior",()=>{
 const s=farm.fresh();Object.assign(s,{day:10,money:987,area:"home",x:10,y:12});s.plots["3,7"]={type:"cafe",age:2,wet:true};delete s.objects["1,6"];s.story.memories.push("letter");s.animals.hen.push({fed:true,cared:false,pending:2});s.friends.ze.points=7;s.stock.queijo=4;
 const old=clone(s);assert.ok(farm.valid(old));assert.deepEqual(farm.migrate(old),s);assert.deepEqual(parseSave(exportSave(s),farm).state,s);
});
test("chunks da câmera, bordas parciais e cache LRU limitado",()=>{
 const map={width:35,height:19},tile=24;
 const view=cameraView({worldWidth:35*tile,worldHeight:19*tile,width:384,height:264,x:34.5*tile,y:18.5*tile});
 const chunks=visibleChunks(map,view,tile);
 assert.ok(chunks.some(c=>c.x===32&&c.y===16&&c.w===3&&c.h===3));
 assert.ok(chunks.every(c=>c.x+c.w<=map.width&&c.y+c.h<=map.height));
 const cache=createChunkCache(2);let builds=0;const get=k=>cache.get(k,()=>++builds);
 assert.equal(get("a"),1);assert.equal(get("b"),2);assert.equal(get("a"),1);get("c");assert.equal(get("b"),4);assert.equal(cache.stats().size,2);cache.clear();assert.equal(cache.stats().size,0);
});
test("região sintética 256x192: colisão, caminho através dos chunks e câmera",t=>{
 const start=performance.now(),f=createFarm([...worldContent,synthetic]),s={...f.fresh(),area:"synthetic",x:2,y:2};
 assert.ok(f.valid(s));assert.equal(f.world.terrain(s.area,127,95),"path");assert.ok(f.blocked(s,127,94));assert.ok(!f.blocked(s,127,95));
 const plan=planClick(f,s,253,189);assert.ok(plan);assert.equal(plan.path.length,438);assert.ok(plan.path.some(p=>p.x===127&&p.y===95));
 for(const p of plan.path){assert.ok(f.move(s,p.face));assert.equal(s.x,p.x);assert.equal(s.y,p.y);}
 assert.ok(f.valid(s));assert.equal(s.x,253);assert.equal(s.y,189);
 const view=cameraView({worldWidth:256*24,worldHeight:192*24,width:384,height:264,x:s.x*24,y:s.y*24});
 assert.ok(visibleChunks(synthetic,view,24).length<=6);
 const m=mapOverview(f,s);assert.ok(m.tiles.length<=96*96);assert.deepEqual([m.width,m.height],[256,192]);
 t.diagnostic("Mapa sintético: 49.152 tiles; rota de "+plan.path.length+" passos; validação, busca, execução e minimapa: "+(performance.now()-start).toFixed(1)+" ms (runner, não FPS).");
});
test("renderer aloca chunks limitados, reutiliza cache e usa panorama compacto (Canvas simulado)",t=>{
 const original=globalThis.document,alloc=[],draws=[];
 function makeCanvas(width=0,height=0){const ctx=new Proxy({},{get:(o,k)=>o[k]??((...args)=>{if(k==="drawImage")draws.push(args);}),set:(o,k,v)=>(o[k]=v,true)});return {width,height,getContext:()=>ctx};}
 globalThis.document={createElement(){const c=makeCanvas();alloc.push(c);return c;}};
 try{
  const f=createFarm([...worldContent,synthetic]),s={...f.fresh(),area:"synthetic",x:16,y:16},r=createRenderer({canvas:makeCanvas(),farm:f,reducedMotion:true});
  const start=performance.now();r.draw(s,null,0);const first=alloc.length;assert.ok(first>0&&first<=6);
  assert.ok(alloc.every(c=>c.width<=CHUNK_SIZE*24&&c.height<=CHUNK_SIZE*24));
  r.draw(s,null,16);assert.equal(alloc.length,first);assert.ok(r.cacheStats().hits>0);
  for(let x=16;x<250;x+=16){s.x=x;r.draw(s,null,32+x);}
  assert.ok(r.cacheStats().size<=48);const previous=alloc.length;r.setMode("overview");r.draw(s,null,500);assert.equal(alloc.length,previous+1);r.draw(s,null,516);assert.equal(alloc.length,previous+1);
  assert.ok(alloc.at(-1).width<=384&&alloc.at(-1).height<=264);
  Object.assign(s,{area:"home",x:10,y:12});r.setMode("follow");r.draw(s,null,600);assert.ok(r.tileAt(0,0)===null||r.tileAt(0,0).x<16);
  t.diagnostic("Canvas simulado: "+first+" chunks iniciais; cache limitado a 48; panorama "+alloc[previous].width+"x"+alloc[previous].height+"; sequência de draws "+(performance.now()-start).toFixed(1)+" ms (sem rasterização real).");
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});
