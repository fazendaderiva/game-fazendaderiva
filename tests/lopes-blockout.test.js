import test from "node:test";
import assert from "node:assert/strict";
import { lopesContent } from "../js/lopes-content.js";
import { createBlockout, createBlockoutRenderer } from "../js/blockout.js";
import { findPath } from "../js/navigation.js";

test("blockout autoral: dimensões, POIs únicos e saída segura",()=>{
 const model=createBlockout(lopesContent);
 assert.deepEqual([model.map.width,model.map.height],[112,88]);assert.equal(model.points.length,26);
 assert.equal(model.points.filter(p=>p.kind==="bridge").length,3);
 assert.equal(model.points.filter(p=>p.kind==="exit").length,5);
 assert.equal(model.map.portals.length,0);
 assert.ok(!model.blocked(model.state.x,model.state.y));
 const invalid=JSON.parse(JSON.stringify(lopesContent));invalid.points[0].x=-1;assert.throws(()=>createBlockout(invalid));
});
test("todos os destinos têm ida e volta, inclusive pelas estradas",t=>{
 const model=createBlockout(lopesContent),start={...model.state},walkable=new Set(["path","bridge","plaza","sport"]);
 const roadBlocked=(x,y)=>model.blocked(x,y)||!walkable.has(model.world.terrain(model.map.id,x,y));
 let max=0;
 for(const p of model.points){
   model.reset();
   const route=model.pathTo(p.x,p.y);assert.ok(route!==null,p.name);
   assert.ok(findPath(model.state,(x,y)=>x===p.x&&y===p.y,roadBlocked,model.map.width*model.map.height)!==null,p.name+" sem acesso pela estrada");
   for(const step of route){assert.ok(model.move(step.face));assert.deepEqual([model.state.x,model.state.y],[step.x,step.y]);}
   assert.deepEqual([model.state.x,model.state.y],[p.x,p.y]);
   const back=model.pathTo(start.x,start.y);assert.ok(back!==null);
   max=Math.max(max,route.length);
 }
 t.diagnostic("26 destinos alcançáveis; maior rota de "+max+" passos.");
});
test("água bloqueia, pontes liberam e edifícios não podem ser atravessados",()=>{
 const m=createBlockout(lopesContent);let water=0,bridges=0,buildings=0;
 for(let y=0;y<m.map.height;y++)for(let x=0;x<m.map.width;x++){
  const type=m.world.terrain(m.map.id,x,y);
  if(type==="water"){assert.ok(m.blocked(x,y));water++;}
  if(type==="bridge"){assert.ok(!m.blocked(x,y));bridges++;}
  if(type==="building"){assert.ok(m.blocked(x,y));buildings++;}
 }
 assert.ok(water>0&&bridges>0&&buildings>0);assert.equal(m.pathTo(0,17),null);assert.equal(m.pathTo(-1,0),null);
 Object.assign(m.state,{x:33,y:19});assert.ok(m.move("up"));assert.ok(m.move("up"));assert.ok(m.move("up"));
});
test("renderer de prévia usa chunks, reutiliza cache e alterna panorama",()=>{
 const prev=globalThis.document,alloc=[];
 function canvas(){const ctx=new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});return {width:0,height:0,getContext:()=>ctx};}
 globalThis.document={createElement(){const c=canvas();alloc.push(c);return c;}};
 try{
  const m=createBlockout(lopesContent),c=canvas(),r=createBlockoutRenderer(c,m);r.draw();const count=alloc.length;assert.ok(count>0&&count<=9);r.draw();assert.equal(alloc.length,count);assert.ok(r.stats().hits>0);
  r.setMode("overview");r.draw();assert.equal(alloc.length,count+1);r.draw();assert.equal(alloc.length,count+1);
  assert.deepEqual([alloc.at(-1).width,alloc.at(-1).height],[336,264]);assert.ok(r.tileAt(288,198));
  r.setMode("follow");r.draw();assert.ok(r.stats().size<=48);
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
});
