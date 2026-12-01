import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createVendaArt,drawVenda} from "../js/art-venda.js?v=1";
import {findPath} from "../js/navigation.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),art=createVendaArt(map);
function record(){const calls=[];return {calls,fillStyle:"",fillRect(x,y,w,h){calls.push([x,y,w,h,this.fillStyle]);}};}
test("fachada determinística dentro do footprint real",()=>{const a=record(),b=record();assert.equal(drawVenda(a,store),true);drawVenda(b,store);assert.deepEqual(a.calls,b.calls);assert.ok(a.calls.length>100);for(const [x,y,w,h] of a.calls){assert.ok(x>=store.x*24&&y>=store.y*24&&x+w<=(store.x+store.w)*24&&y+h<=(store.y+store.h)*24);}assert.equal(art.drawBuilding(a,map,{...store,id:"school"},24),false);assert.equal(art.drawBuilding(a,map,store,16),false);});
test("arte de terreno é local, determinística e não altera geometria",()=>{const terrain=(x,y)=>farm.world.terrain(map.id,x,y),a=record(),b=record(),entry=map.portals.find(p=>p.destination.area==="store");assert.equal(art.drawGround(a,map,terrain,entry.x,entry.y+1,24),true);art.drawGround(b,map,terrain,entry.x,entry.y+1,24);assert.deepEqual(a.calls,b.calls);assert.equal(art.drawGround(a,map,terrain,0,0,24),false);assert.equal(art.drawGround(a,{...map,id:"farm"},terrain,entry.x,entry.y,24),false);assert.equal(farm.world.staticBlocked(map.id,entry.x,entry.y),false);assert.equal(farm.world.staticBlocked(map.id,store.x,store.y),true);assert.ok(findPath({x:entry.x,y:entry.y+1},(x,y)=>x===entry.x&&y===entry.y,(x,y)=>farm.world.staticBlocked(map.id,x,y)));});
test("renderer oferece estilo opcional, sem dependência de DOM ao configurar",()=>{const canvas={getContext:()=>({})},r=createRenderer({canvas,farm});assert.equal(canvas.width,384);assert.equal(canvas.height,264);assert.doesNotThrow(()=>{r.setArt(art);r.setArt(null);});});
