import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {isolatedRegions,isolatedLayout,createPictorialArtV3} from "../js/art-pictorial-v3.js";
import {paintDepth} from "../js/render-depth.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js";
import {graphicAssets} from "../js/graphic-assets.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store");
const makeState=()=>{const s=farm.fresh();Object.assign(s,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});s.clock=farm.clockFor(s,600);return s;};
function recording(log=[]){return new Proxy({drawImage(...args){log.push(["image",...args]);},fillText(t){log.push(["label",t]);}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("atlas isolado lossless, transparente e com regiões dentro do catálogo",()=>{
 const b=readFileSync(new URL("../assets/tilesets/lopes-isolated-v3.webp",import.meta.url)),m=graphicAssets["lopes-isolated-v3"];
 assert.equal(createHash("sha256").update(b).digest("hex"),"ce1f7d4779857e20945d8c08e8a9e1de44d3a40477c541dc604a0de2a73c42d5");assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,16),"WEBPVP8L");assert.equal(b.readUInt32LE(4),b.length-8);
 const bits=b.readUInt32LE(21);assert.deepEqual([(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1],[m.width,m.height]);assert.ok(bits&(1<<28));
 for(const [x,y,w,h] of Object.values(isolatedRegions))assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=m.tilesWide&&y+h<=m.tilesHigh);
});
test("árvores com âncoras no footprint sólido existente",()=>{
 for(const t of isolatedLayout(store)){assert.ok(t.footX>=store.x&&t.footX<store.x+store.w&&t.footY>=store.y&&t.footY<store.y+store.h);assert.ok(farm.world.staticBlocked(map.id,Math.floor(t.footX),Math.floor(t.footY)));}
});
test("ordenação por base com desempate, sem modificar a lista",()=>{
 const log=[],entries=[["front",80,1],["tree",50,0],["back",40,1],["actor",50,1]].map(([id,y,priority])=>({id,y,priority,draw:()=>log.push(id)}));
 paintDepth(entries);assert.deepEqual(log,["back","tree","actor","front"]);assert.equal(entries[0].id,"front");
});
test("fachada e árvores desenhadas uma vez por depth pass; portal, fallback e terreno em 24/48/64",()=>{
 const before=JSON.stringify(map);
 for(const density of [24,48,64]){
  const im={},mat={},log=[],ctx=recording(log),art=createPictorialArtV3(map,{variant:id=>id==="lopes-isolated-v3"?im:id==="lopes-materials-v2"?mat:null},density);
  assert.equal(art.drawBuilding(ctx,map,store,24),true);assert.equal(log.length,0);
  const v={offsetX:-(store.x-5)*24,offsetY:-(store.y-5)*24,width:384,height:264,scale:1},items=art.depthObjects(ctx,map,v,24);
  assert.equal(items.length,3);paintDepth(items);assert.equal(log.filter(x=>x[1]===im).length,3);
  assert.equal(art.drawPortal(ctx,map,entry,24),true);assert.equal(art.drawPortal(ctx,map,{destination:{area:"farm"}},24),false);
  const x=store.x,y=store.y+4;assert.equal(art.drawGround(ctx,map,(a,b)=>a===x&&b===y?"path":"grass",x,y,24),true);assert.equal(art.drawGround(ctx,map,()=>"water",0,0,24),false);
  const fallback=createPictorialArtV3(map,{variant:()=>null},density);assert.equal(fallback.drawPortal(ctx,map,entry,24),false);assert.equal(fallback.depthObjects(ctx,map,v,24).length,0);assert.equal(fallback.drawBuilding(ctx,map,store,24),true);
 }
 assert.equal(JSON.stringify(map),before);
});
test("renderer ordena atores e objetos e mantém labels depois; modo original intacto",()=>{
 const old=globalThis.document,log=[],screen=recording(log),canvas={getContext:()=>screen};globalThis.document={createElement:()=>({getContext:()=>recording()})};
 try{const s=makeState(),before=JSON.stringify(s),r=createRenderer({canvas,farm,reducedMotion:true,art:{depthObjects(){return [{id:"rear",y:0,draw:()=>log.push(["prop","rear"])},{id:"front",y:99999,draw:()=>log.push(["prop","front"])}];},drawActor(ctx,m,id){log.push(["actor",id]);return true;}}});
 r.draw(s,null,0);const rear=log.findIndex(l=>l[0]==="prop"&&l[1]==="rear"),front=log.findIndex(l=>l[0]==="prop"&&l[1]==="front"),actor=log.findIndex(l=>l[0]==="actor"&&l[1]==="ze"),label=log.findIndex(l=>l[0]==="label"&&l[1]==="Seu Zé");
 assert.ok(rear>=0&&actor>rear&&front>actor&&label>front);r.setArt(null);log.length=0;r.draw(s,null,16);assert.ok(!log.some(l=>l[0]==="prop"));assert.equal(JSON.stringify(s),before);
 }finally{globalThis.document=old;}
});
