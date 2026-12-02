import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {materialCell,edgePoints,transitionEdges,treeLayout,createPictorialArtV2} from "../js/art-pictorial-v2.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js";
import {findPath} from "../js/navigation.js";
import {planBenchmarkRoute} from "../js/lab-benchmark-route.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store");
const entry=map.portals.find(p=>p.destination.area==="store");
const makeState=()=>{const s=farm.fresh();Object.assign(s,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});s.clock=farm.clockFor(s,600);return s;};
function recording(log=[]){return new Proxy({drawImage(...args){log.push(["image",...args]);},fillText(t){log.push(["label",t]);}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("materiais e objetos WebP íntegros e com dimensões do catálogo",()=>{
 for(const [id,name,sha] of [["lopes-materials-v2","lopes-materials-v2.webp","47b6ce762b3c0ab06394e511269c4b277bd38ad72e5ff107a78486405b2aaccf"],["lopes-objects-v2","lopes-objects-v2.webp","dac540c8f413193aff6a243f36810967ff6db85754fe56ee4e68a7ab46ccf566"]]){
  const b=readFileSync(new URL("../assets/tilesets/"+name,import.meta.url)),m=graphicAssets[id];assert.equal(createHash("sha256").update(b).digest("hex"),sha);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WEBP");assert.equal(b.readUInt32LE(4),b.length-8);
  const extended=b.toString("ascii",12,16)==="VP8X";assert.deepEqual(extended?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff],[m.width,m.height]);
  if(id==="lopes-objects-v2")assert.ok(extended&&(b[20]&16));
 }
});
test("materiais contínuos em 8x8 e junções de bordas determinísticas",()=>{
 assert.deepEqual(materialCell("grass",-1,9),[7,1]);assert.deepEqual(materialCell("path",8,8),[8,0]);assert.deepEqual(materialCell("building",3,5),[19,5]);assert.equal(materialCell("water",0,0),null);
 for(let side=0;side<4;side++){const a=edgePoints(4,7,side),b=edgePoints(4+(side%2===0?1:0),7+(side%2===1?1:0),side);assert.deepEqual(a.at(-1),b[0]);}
 const terrain=(x,y)=>x===0&&y===-1?"grass":x===1&&y===0?"plaza":"path";assert.deepEqual(transitionEdges(terrain,0,0),[{side:0,type:"grass"},{side:1,type:"plaza"}]);
});
test("troncos ancorados na área já bloqueada da venda, sem geometria nova",()=>{
 for(const t of treeLayout(store)){assert.ok(t.footX>=store.x&&t.footX<store.x+store.w&&t.footY>=store.y&&t.footY<store.y+store.h);assert.ok(farm.world.staticBlocked(map.id,Math.floor(t.footX),Math.floor(t.footY)));}
});
test("arte nova cobre terreno comum além da antiga zona e mantém fallback nas três densidades",()=>{
 const before=JSON.stringify(map),x=store.x-1,y=store.y+4;
 for(const density of [24,48,64]){
  const mat={id:"material"},obj={id:"object"},pic={id:"old"},log=[],ctx=recording(log);
  const art=createPictorialArtV2(map,{variant:id=>({"lopes-materials-v2":mat,"lopes-objects-v2":obj,"lopes-pictorico":pic})[id]??null},density);
  assert.equal(art.drawGround(ctx,map,()=>"grass",0,0,24),true);assert.deepEqual(log[0],["image",mat,0,0,density,density,0,0,24,24]);
  const terrain=(a,b)=>a===x&&b===y?"path":"grass";assert.ok(art.drawGround(ctx,map,terrain,x,y,24));
  assert.ok(art.drawBuilding(ctx,map,store,24));
  art.drawBackdrop(ctx,map,{x:store.x-5,y:store.y-5,w:16,h:16},24);const count=log.length;
  art.drawOverlay(ctx,map,{offsetX:-(store.x-5)*24,offsetY:-(store.y-5)*24,width:384,height:264,scale:1},24);
  assert.ok(log.slice(count).some(l=>l[0]==="image"&&l[1]===obj));
  assert.ok(art.drawActor(ctx,map,"ze",x*24,y*24,24));assert.equal(art.drawActor(ctx,map,"ana",x*24,y*24,24),false);
  assert.equal(art.drawGround(ctx,map,()=>"water",0,0,24),false);
  const fallback=createPictorialArtV2(map,{variant:()=>null},density);assert.equal(fallback.drawActor(ctx,map,"ze",x*24,y*24,24),false);assert.ok(fallback.drawBuilding(ctx,map,store,24));
 }
 assert.equal(JSON.stringify(map),before);
});
test("overlay depois dos atores e antes dos nomes, sem alterar jogo normal",()=>{
 const old=globalThis.document,log=[],screen=recording(log),canvas={getContext:()=>screen};globalThis.document={createElement:()=>({getContext:()=>recording()})};
 try{const s=makeState(),before=JSON.stringify(s),r=createRenderer({canvas,farm,reducedMotion:true,art:{drawActor(ctx,m,id){log.push(["actor",id]);return false;},drawOverlay(){log.push(["overlay"]);}}});
 r.draw(s,null,0);const i=log.findIndex(l=>l[0]==="overlay"),actor=log.findIndex(l=>l[0]==="actor"&&l[1]==="ze"),label=log.findIndex(l=>l[0]==="label"&&l[1]==="Seu Zé");
 assert.ok(actor>=0&&i>actor&&label>i);r.setArt(null);log.length=0;r.draw(s,null,16);assert.ok(!log.some(l=>l[0]==="overlay"));assert.equal(JSON.stringify(s),before);
 }finally{globalThis.document=old;}
});
test("circuito de benchmark usa navegação real e volta ao início sem portais ou save",()=>{
 const s=makeState(),before=JSON.stringify(s),copy=structuredClone(s),zone=createPictorialArtV2(map,{variant:()=>null},64).zone;
 const portal=(x,y)=>map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y),blocked=(x,y)=>farm.blocked(copy,x,y)||portal(x,y);
 const route=planBenchmarkRoute(copy,zone,blocked,findPath);assert.ok(route.length>1);for(const step of route){assert.ok(step.x>=zone.x&&step.x<zone.x+zone.w&&step.y>=zone.y&&step.y<zone.y+zone.h);assert.ok(!blocked(step.x,step.y));assert.ok(farm.move(copy,step.face));assert.deepEqual([copy.area,copy.x,copy.y],[s.area,step.x,step.y]);}
 assert.deepEqual([copy.x,copy.y],[s.x,s.y]);assert.equal(JSON.stringify(s),before);assert.deepEqual(planBenchmarkRoute(copy,zone,()=>true,findPath),[]);
});
